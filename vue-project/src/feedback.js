import { ref } from 'vue'

export function useFeedback() {
  const busy = ref(false)
  const message = ref('')
  const error = ref('')
  async function run(action) {
    if (busy.value) return
    busy.value = true
    message.value = ''
    error.value = ''
    try { message.value = await action() || '' }
    catch (err) { error.value = err.message }
    finally { busy.value = false }
  }
  return { busy, message, error, run }
}
