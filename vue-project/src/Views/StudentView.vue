<script setup>
import { ref } from 'vue'
import { api } from '../stores/records'
import { useFeedback } from '../feedback'
import Feedback from '../components/Feedback.vue'
import StudentTable from '../components/StudentTable.vue'

const query = ref('')
const matches = ref([])
const searched = ref(false)
const blank = () => ({ name: '', id: '', phone: '', zip: '' })
const draft = ref(blank())
const { busy, message, error, run } = useFeedback()

async function search() {
  searched.value = false
  if (!query.value) throw new Error('Enter a student name.')
  matches.value = await api('students?name=' + encodeURIComponent(query.value))
  searched.value = true
}
async function add() {
  const student = await api('students', 'POST', draft.value)
  draft.value = blank()
  query.value = student.name
  await search()
  return 'Student added.'
}
async function remove(student) {
  if (!window.confirm('Delete ' + student.name + ' and their enrollments?')) return
  await api('students/' + encodeURIComponent(student.id), 'DELETE')
  matches.value = matches.value.filter(row => row.id !== student.id)
  return 'Student deleted.'
}
</script>
<template>
  <h2>Students</h2>
  <Feedback :busy="busy" :message="message" :error="error" />
  <section><h3>Search for a student</h3>
    <form @submit.prevent="run(search)">
      <label>Student name<input v-model.trim="query" required></label>
      <button :disabled="busy">Search</button>
    </form>
    <template v-if="searched">
      <StudentTable v-if="matches.length" :students="matches" removable :busy="busy" @remove="student => run(() => remove(student))" />
      <p v-else>No matching students.</p>
    </template>
  </section>
  <section><h3>Add a student</h3>
    <form @submit.prevent="run(add)">
      <label>Name<input v-model.trim="draft.name" required></label>
      <label>Student ID<input v-model.trim="draft.id" required></label>
      <label>Phone<input v-model.trim="draft.phone" type="tel" required></label>
      <label>ZIP code<input v-model.trim="draft.zip" required></label>
      <button :disabled="busy">Add student</button>
    </form>
  </section>
</template>
