const path = require('node:path')
const fs = require('node:fs')
const express = require('express')
const { MongoClient } = require('mongodb')
require('dotenv').config({ path: path.join(__dirname, '../.env') })

const app = express()
app.use(express.json({ limit: '32kb' }))

function fail(status, message) {
  throw Object.assign(new Error(message), { status })
}

function fields(body, names) {
  const result = {}
  for (const name of names) {
    if (typeof body?.[name] !== 'string' || !body[name].trim()) {
      fail(400, 'Complete every required field.')
    }
    result[name] = body[name].trim()
  }
  return result
}

// The local app has one Express process. Order writes so a deletion cannot
// race an enrollment between checking its parents and inserting the record.
let lastWrite = Promise.resolve()
function write(handler) {
  return (req, res) => {
    const next = lastWrite.then(() => handler(req, res))
    lastWrite = next.catch(() => {})
    return next
  }
}

async function start() {
  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  await client.connect()
  const db = client.db()
  const students = db.collection('students')
  const courses = db.collection('courses')
  const enrollments = db.collection('enrollments')
  await Promise.all([
    students.createIndex({ id: 1 }, { unique: true }),
    courses.createIndex({ id: 1 }, { unique: true }),
    enrollments.createIndex({ studentId: 1, courseId: 1 }, { unique: true })
  ])
  const projection = { _id: 0 }
  for (const [resource, collection, names, foreignKey] of [
    ['students', students, ['id', 'name', 'phone', 'zip'], 'studentId'],
    ['courses', courses, ['id', 'name'], 'courseId']
  ]) {
    const base = '/api/' + resource
    app.get(base, async (req, res) => {
      const filter = {}
      if (resource === 'students' && req.query.name !== undefined) {
        filter.name = fields(req.query, ['name']).name
      }
      const records = await collection.find(filter, { projection })
        .collation({ locale: 'en', strength: 2 }).sort({ name: 1, id: 1 }).toArray()
      res.json(records)
    })
    app.post(base, write(async (req, res) => {
      const record = fields(req.body, names)
      await collection.insertOne({ ...record })
      res.status(201).json(record)
    }))
    app.delete(base + '/:id', write(async (req, res) => {
      await enrollments.deleteMany({ [foreignKey]: req.params.id })
      const result = await collection.deleteOne({ id: req.params.id })
      if (!result.deletedCount) fail(404, 'That record no longer exists.')
      res.json({ message: 'Record deleted.' })
    }))
  }

  app.post('/api/enrollments', write(async (req, res) => {
    const record = fields(req.body, ['studentId', 'courseId'])
    const [student, course] = await Promise.all([
      students.findOne({ id: record.studentId }), courses.findOne({ id: record.courseId })
    ])
    if (!student || !course) fail(404, 'Choose an existing student and course.')
    await enrollments.insertOne({ ...record })
    res.status(201).json(record)
  }))
  app.get('/api/courses/:id/students', async (req, res) => {
    const courseId = req.params.id
    if (!await courses.findOne({ id: courseId })) fail(404, 'Course not found.')
    const ids = await enrollments.distinct('studentId', { courseId })
    res.json(await students.find({ id: { $in: ids } }, { projection }).sort({ name: 1 }).toArray())
  })

  app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found.' }))
  const dist = path.join(__dirname, '../vue-project/dist')
  app.use(express.static(dist))
  app.get(['/', '/courses', '/enrollments'], (req, res) => {
    if (!fs.existsSync(path.join(dist, 'index.html'))) return res.status(503).send('Run npm run build first.')
    res.sendFile(path.join(dist, 'index.html'))
  })
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    if (err.code === 11000) return res.status(409).json({ error: 'That ID or enrollment already exists.' })
    if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message })
    console.error(err.message)
    res.status(500).json({ error: 'Database request failed. Check the MongoDB service.' })
  })
  const port = Number(process.env.PORT || 3000)
  app.listen(port, '127.0.0.1', () => console.log('Open http://localhost:' + port))
}
start().catch(err => {
  console.error('Startup failed. Check the root .env and local MongoDB service.', err.message)
  process.exit(1)
})
