<script setup>
import { ref, computed, onMounted } from 'vue'
import { api, useRecords } from '../stores/records'
import { useFeedback } from '../feedback'
import Feedback from '../components/Feedback.vue'
import StudentTable from '../components/StudentTable.vue'

const records = useRecords()
const studentId = ref('')
const courseId = ref('')
const rosterId = ref('')
const roster = ref(null)
const ready = computed(() => records.students.length > 0 && records.courses.length > 0)
const { busy, message, error, run } = useFeedback()
onMounted(() => run(async () => { await Promise.all([records.loadStudents(), records.loadCourses()]) }))

async function loadRoster() {
  roster.value = null
  roster.value = await api('courses/' + encodeURIComponent(rosterId.value) + '/students')
}
async function enroll() {
  await api('enrollments', 'POST', { studentId: studentId.value, courseId: courseId.value })
  rosterId.value = courseId.value
  await loadRoster()
  return 'Student enrolled.'
}
</script>
<template>
  <h2>Enrollments</h2>
  <Feedback :busy="busy" :message="message" :error="error" />
  <section><h3>Enroll a student</h3>
    <p v-if="!ready && !busy && !error">Add at least one student and one course to enroll a student.</p>
    <form @submit.prevent="run(enroll)">
      <label>Student<select v-model="studentId" :disabled="busy" required>
        <option disabled value="">Select a student</option>
        <option v-for="s in records.students" :key="s.id" :value="s.id">{{ s.name }} ({{ s.id }})</option>
      </select></label>
      <label>Course<select v-model="courseId" :disabled="busy" required>
        <option disabled value="">Select a course</option>
        <option v-for="c in records.courses" :key="c.id" :value="c.id">{{ c.id }} — {{ c.name }}</option>
      </select></label>
      <button :disabled="busy || !ready">Enroll student</button>
    </form>
  </section>
  <section><h3>Course roster</h3>
    <form @submit.prevent="run(loadRoster)">
      <label>Roster course<select v-model="rosterId" :disabled="busy" required @change="roster = null">
        <option disabled value="">Select a course</option>
        <option v-for="c in records.courses" :key="c.id" :value="c.id">{{ c.id }} — {{ c.name }}</option>
      </select></label>
      <button :disabled="busy || !records.courses.length">View roster</button>
    </form>
    <StudentTable v-if="roster?.length" :students="roster" />
    <p v-else-if="roster">No students enrolled in this course.</p>
  </section>
</template>
