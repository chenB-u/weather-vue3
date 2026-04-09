import { createApp } from 'vue'
import './assets/reset.css'
import './assets/icons/iconfont.css'
import 'qweather-icons/font/qweather-icons.css'
import App from './App.vue'
import { createPinia } from 'pinia'
createApp(App).use(createPinia()).mount('#app')
