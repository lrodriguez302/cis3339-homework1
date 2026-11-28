import { ref } from 'vue'
import { defineStore } from 'pinia'

export async function api(path, method = 'GET', body) {
  const response = await fetch('/api/' + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'Request failed.')
  return data
}

export const useRecords = defineStore('records', () => {
  const students = ref([])
  const courses = ref([])
  async function loadStudents() { students.value = await api('students') }
  async function loadCourses() { courses.value = await api('courses') }
  return { students, courses, loadStudents, loadCourses }
})
