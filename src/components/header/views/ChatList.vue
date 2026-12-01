<script setup lang="ts">
defineOptions({
  name: 'ChatList'
})
import router from '../../../router'
import { useAiShowStore } from '../store/aiShow'
import { storeToRefs } from 'pinia'
import { onMounted, ref } from 'vue'
import axios from 'axios'

interface Session {
  createdAt: string
  title: string
  sessionId: string
  updatedAt: string
  lastMessage: string
}
const sessionList = ref<Session[]>([])
// 获取会话列表
async function getList(){
const res = await axios.get('http://localhost:8080/api/sessions')
sessionList.value = res.data.data
}
onMounted(() => {
  getList()
})
const aiShowStore = useAiShowStore()
const {isShow} = storeToRefs(aiShowStore)

//增加会话
function createSession(){
  router.push('/ai/chat')
}

// 删除会话
async function deleteSession(item: Session){
  const res = await axios({
    url: `http://localhost:8080/api/sessions/`,
    method: 'delete',
    params: {
      id: item.sessionId
    }
  })
  getList()
 }

// 切换会话
async function switchSession(item: Session){
  router.push(`/ai/chat/${item.sessionId}/${item.title}`)
}
</script>

<template>
  <div class="chat-list">
    <div class="chat-header">
      <span class="create" @click="createSession">+</span>
      <span class="chat-title">AI 小祝</span>
      <button class="close-btn" @click="isShow = false">X</button>
    </div>
    <div class="list">
      <div v-for="item in sessionList" :key="item.sessionId" class="session-item" @click="switchSession(item)">
        <p class="title">{{ item.title }}<span class="delete" @click.stop="deleteSession(item)">X</span></p>
        <p class="last-message">{{ item.lastMessage }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-list {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.chat-list .chat-header {
  width: 100%;
  height: 50px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.3);
  padding: 10px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.chat-list .chat-header .create {
  font-size: 16px;
  margin-right: 10px;
  cursor: pointer;
}
.chat-list .chat-header .chat-title {
  font-size: 16px;
  margin: 0 auto;
}
.close-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 5px;
}

.list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  scrollbar-width: none;

}

.session-item {
  width: 100%;
  padding: 12px 16px;
  margin-bottom: 8px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.2s;
}

.session-item:hover {
  background-color: rgba(255, 255, 255, 0.8);
}
.session-item .title {
  position: relative;
  width: 100%;
  font-size: 15px;
  font-weight: 550;
}
.session-item .last-message {
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
  color: #999;
}
.session-item .delete {
  font-size: 14px;
  font-weight: 400;
  position: absolute;
  top: 0;
  right: 0;
  font-size: 14px;
  cursor: pointer;
}
</style>
