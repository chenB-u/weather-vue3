<script setup lang="ts">
defineOptions({
  name: 'Ai'
})
import { useAiShowStore } from '../store/aiShow'
import { storeToRefs } from 'pinia'

const aiShowStore = useAiShowStore()
const {isShow} = storeToRefs(aiShowStore)
</script>

<template>
  <Transition name="chat-panel">
    <div class="Ai" v-show="isShow">
      <router-view></router-view>
    </div>
  </Transition>
</template>

<style scoped>
.Ai{
  position: fixed;
  right: 10px;
  top: 10px;
  width: 30%;
  min-width: 300px;
  height: 90%;
  min-height: 400px;
  background-color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
  color: #2d3139;
  border-radius: 10px;
}
/* 盒子进入和离开动画效果 */
.chat-panel-enter-active,
.chat-panel-leave-active {
  transition: all 0.3s ease-in-out;
}
/* 盒子进入前的状态 */
.chat-panel-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.chat-panel-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>

