import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAiShowStore = defineStore('aiShow', () => {
  const isShow = ref(false)
  return { isShow }
})
