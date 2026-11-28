<script setup>
defineProps({ students: { type: Array, required: true }, removable: Boolean, busy: Boolean })
defineEmits(['remove'])
</script>
<template>
  <div class="scroll"><table>
    <thead><tr><th>Name</th><th>Student ID</th><th>Phone</th><th>ZIP</th><th v-if="removable">Action</th></tr></thead>
    <tbody><tr v-for="student in students" :key="student.id">
      <td>{{ student.name }}</td><td>{{ student.id }}</td><td>{{ student.phone }}</td><td>{{ student.zip }}</td>
      <td v-if="removable"><button class="delete" :disabled="busy" @click="$emit('remove', student)">Delete</button></td>
    </tr></tbody>
  </table></div>
</template>
