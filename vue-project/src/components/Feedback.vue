<script setup>
defineProps({ busy: Boolean, message: String, error: String })
</script>
<template>
  <p role="status" class="status">{{ busy ? 'Working…' : message }}</p>
  <p v-if="error" role="alert" class="error">{{ error }}</p>
</template>
