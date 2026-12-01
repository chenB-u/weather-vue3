<script setup lang="ts">
defineOptions({
  name: 'AiChatPanel'
})
import { ref, onUnmounted,onMounted} from 'vue'
import { fetchEventSource } from '@microsoft/fetch-event-source'
import { useAiShowStore } from '../store/aiShow'
import { storeToRefs } from 'pinia'
import {useRoute} from 'vue-router'
import axios from 'axios'

const aiShowStore = useAiShowStore()
const {isShow} = storeToRefs(aiShowStore)
// 当前会话ID
let currentSessionId = ''
const route = useRoute()


//存储聊天消息
const messages = ref<ChatMessage[]>([
  { role: 'assistant', content: '你好！我是 AI 天气助手，有什么可以帮你的？' }
])
const title = ref<string>('新对话')

async function getChatHistory(sessionId:string) {
  try {
    const res = await axios({
    url: 'http://localhost:8080/api/sessions/messages',
    method: 'get',
    params: {
      sessionId
    }
   })
   res.data.data.forEach((item:any) => {
    messages.value.push({ role: item.role, content: item.content })
   })
  } catch(err: any) {
    console.error("聊天历史接口失败", err)
    alert("聊天历史获取失败")
  }
}
onMounted(() => {
  if(route.params.sessionId) {
    currentSessionId = route.params.sessionId as string
    getChatHistory(currentSessionId)
    if(route.params.title) {
      title.value = route.params.title as string
    }
  }
})
// 取消请求控制器
let abortController: AbortController | null = null


interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}


// 输入框内容
const message = ref('')


//发送消息
async function sendMassage() {
  if (!message.value) {
    console.log('请输入问题')
    return
  }
  //存储用户问题，清空输入框
  const userMessage = message.value
  message.value = ''
  //存储ai回复，初始为空字符串
  let aiContent = ''
  //添加用户问题和ai回复到消息列表
  messages.value.push({ role: 'user', content: userMessage })
  messages.value.push({ role: 'assistant', content: '__loading__' })
  const lastMsg = messages.value[messages.value.length - 1]

  if(abortController) {
    abortController.abort()
  }
  abortController = new AbortController()
  try {
    await fetchEventSource( 'http://localhost:8080/api/ai/chat',{
      method:"post",
      headers:{
        'Content-type':'application/json'
      },
      body:JSON.stringify({
        message:userMessage,
        sessionId: currentSessionId
      }),
      signal:abortController.signal,
      // 当聊天面板隐藏时，继续接收事件
      openWhenHidden:true,
      //流式事件
      onmessage:(event) => {
       if(event.data === '[DONE]') return
       try {
        //解析后端数据，存储当前会话ID
         const parsed = JSON.parse(event.data)
         if (parsed.type === 'session') {
           currentSessionId = parsed.sessionId
           console.log('第一次创建会话ID',currentSessionId)
           return
         }
       } catch {
       }
       //如果最后一条消息是ai回复，更新内容
       if (lastMsg && lastMsg.role === 'assistant') {
        aiContent += event.data
         lastMsg.content = aiContent
       }
      },
      //当流式传输意外中断时，抛出异常
      onerror:(error) => {
        console.error('抱歉，发送失败失败',error)
        throw error
      }
    })
  } catch (error: any) {
    //如果用户取消了请求，不处理异常
    if (error.name === 'AbortError') {
      console.log('用户取消了请求')
      return
    }
    console.error('请求失败:', error)
    if (lastMsg && lastMsg.role === 'assistant') {
      lastMsg.content = '抱歉，出了点问题，请稍后再试~'
    }
  } finally {
    abortController = null
  }
}

onUnmounted(() => {
  //取消请求
  if(abortController) {
    abortController.abort()
  }
  abortController = null
})


</script>

<template>
  <div class="Ai-chat-panel">
    <div class="chat-header">
      <span class="back" @click="$router.back()">返回</span>
      <span class="chat-title">{{ title }}</span>
      <button class="close-btn" @click="isShow = false">X</button>
    </div>
    <div class="chat-messages">
      <div
        v-for="(msg, index) in messages"
        :key="index"
        :class="['message-item', msg.role === 'assistant' ? 'ai-message' : 'user-message']"
      >
        <div class="bubble">
        <span v-if="msg.content === '__loading__'" key="loading">
            思考中<span class="loading-dot">.</span><span class="loading-dot">.</span><span class="loading-dot">.</span>
          </span>
        <span v-else>{{ msg.content }}</span>
      </div>
      </div>
    </div>
    <form class="chat-input-area" @submit.prevent="sendMassage">
      <input type="text" placeholder="输入你的问题..." v-model="message" />
      <button type="submit" class="send-btn">发送</button>
    </form>
  </div>
</template>

<style scoped>
.Ai-chat-panel {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.Ai-chat-panel .chat-header {
  height: 50px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.3);
  padding: 10px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.Ai-chat-panel .chat-header .back {
  font-size: 16px;
  margin-right: 10px;
  cursor: pointer;
}
.Ai-chat-panel .chat-header .chat-title {
  font-size: 16px;
  margin: 0 auto;
}
.close-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 5px;
}
.Ai-chat-panel .chat-messages {
  padding: 10px 10px;
  font-size: 14px;
  flex: 1;
  overflow: auto;
  scrollbar-width: none;
}
.chat-messages .message-item {
  display: flex;
  width: 100%;
  padding: 10px 0;
}
.chat-messages .ai-message {
  justify-content: flex-start;
}
.chat-messages  .user-message {
  justify-content: flex-end;
}
.ai-message .bubble {
  background-color: #e6f7ff;
}
.user-message .bubble {
  background-color: #2c6ca1;
  color: #fff;
}
.message-item .bubble {
  padding: 10px 20px;
  border-radius: 10px;
}

.loading-dot {
  display: inline-block;
  animation: dot-blink 1.4s infinite;
  font-weight: bold;
}

.loading-dot:nth-child(1) { animation-delay: 0s; }
.loading-dot:nth-child(2) { animation-delay: 0.2s; }
.loading-dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes dot-blink {
  0%, 20% { opacity: 0; }
  50% { opacity: 1; }
  100% { opacity: 0; }
}
.chat-input-area {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 0 0 10px 10px;
}

.chat-input-area input {
  flex: 1;
  padding: 10px 15px;
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 20px;
  outline: none;
  font-size: 14px;
  background-color: #fff;
  color: #2d3139;
  transition: border-color 0.2s;
}

.chat-input-area input:focus {
  border-color: #2c6ca1;
}

.chat-input-area input::placeholder {
  color: #999;
}

.chat-input-area .send-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 20px;
  background-color: #2c6ca1;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
  white-space: nowrap;
}

.chat-input-area .send-btn:hover {
  background-color: #1e4d78;
}

.chat-input-area .send-btn:active {
  background-color: #163a5c;
}
</style>
