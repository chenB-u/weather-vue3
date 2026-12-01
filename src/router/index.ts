import { createRouter, createWebHistory } from 'vue-router'
import Ai from '../components/header/views/Ai.vue'
import AiChatPanel from '../components/header/views/AiChatPanel.vue'
import ChatList from '../components/header/views/ChatList.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: {}
    },
    {
      path: '/ai',
      component: Ai,
      children: [
        {
          path: '',
          component: ChatList
        },
        {
          path: 'chat/:sessionId?/:title?',
          component: AiChatPanel
        }
      ]
    },
  ]
})
export default router
