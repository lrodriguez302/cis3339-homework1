import { createRouter, createWebHistory } from 'vue-router'
import StudentView from '../Views/StudentView.vue'
import CourseView from '../Views/CourseView.vue'
import EnrollmentView from '../Views/EnrollmentView.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: StudentView },
    { path: '/courses', component: CourseView },
    { path: '/enrollments', component: EnrollmentView }
  ]
})
