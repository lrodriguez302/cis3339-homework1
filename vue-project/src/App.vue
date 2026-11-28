<template>
  <header><div class="wrap"><h1>Student Management System</h1>
    <nav aria-label="Main navigation">
      <RouterLink to="/">Students</RouterLink>
      <RouterLink to="/courses">Courses</RouterLink>
      <RouterLink to="/enrollments">Enrollments</RouterLink>
    </nav>
  </div></header>
  <main class="wrap"><RouterView /></main>
</template>
