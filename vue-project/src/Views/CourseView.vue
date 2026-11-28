<script setup>
import { ref, onMounted } from 'vue'
import { api, useRecords } from '../stores/records'
import { useFeedback } from '../feedback'
import Feedback from '../components/Feedback.vue'
const records = useRecords()
const id = ref('')
const name = ref('')
const { busy, message, error, run } = useFeedback()
onMounted(() => run(records.loadCourses))

async function add() {
  await api('courses', 'POST', { id: id.value, name: name.value })
  id.value = ''
  name.value = ''
  await records.loadCourses()
  return 'Course added.'
}
async function remove(course) {
  if (!window.confirm('Delete ' + course.id + ' and its enrollments?')) return
  await api('courses/' + encodeURIComponent(course.id), 'DELETE')
  await records.loadCourses()
  return 'Course deleted.'
}
</script>
<template>
  <h2>Courses</h2>
  <Feedback :busy="busy" :message="message" :error="error" />
  <section><h3>Add a course</h3>
    <form @submit.prevent="run(add)">
      <label>Course ID<input v-model.trim="id" required></label>
      <label>Course name<input v-model.trim="name" required></label>
      <button :disabled="busy">Add course</button>
    </form>
  </section>
  <section><h3>All courses</h3>
    <div v-if="records.courses.length" class="scroll"><table>
      <thead><tr><th>Course ID</th><th>Name</th><th>Action</th></tr></thead>
      <tbody><tr v-for="course in records.courses" :key="course.id">
        <td>{{ course.id }}</td><td>{{ course.name }}</td>
        <td><button class="delete" :disabled="busy" @click="run(() => remove(course))">Delete</button></td>
      </tr></tbody>
    </table></div>
    <p v-else-if="!busy && !error">No courses yet.</p>
  </section>
</template>
