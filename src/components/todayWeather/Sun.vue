<script setup lang="ts">
defineOptions({
  name: 'Sun'
})
import { ref, onUnmounted } from 'vue'
import emitter from '../../utiles/emitter'
import axios from 'axios'
import {useWeatherStore} from '../../store/weather'
import { storeToRefs } from 'pinia'
import type { weatherInterface } from '../types/Weather'

const weatherStore = useWeatherStore()
let { cityId } = storeToRefs(weatherStore)
//封装函数，把今日日期格式化为YYYYMMDD格式
function formatDate(data:string): string {
  const date = new Date(data)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const time = `${year}${month}${day}`
  return time
}
//拿到来自Metric组件的今日日期，格式化并获取日出日落时间
const handler =  async (value:weatherInterface) => {
   data.value = formatDate(value.obsTime)
   await getSun()
}
let data = ref<string>('')
emitter.on('sendWeatherInfo', handler)
let sunriseTime = ref<string>('')
let sunsetTime = ref<string>('')
//封装函数，把日出日落时间格式化为HH:mm格式
function formatTime(data:Date): string {
  const hour = data.getHours()
  const minute = data.getMinutes()
  const time = `${hour}:${minute}`
  return time
}
//封装函数，发请求获取日出日落时间并格式化为HH:mm格式
async function getSun(): Promise<void> {
      try {
        const sunRes = await axios({
          url: weatherStore.config.apiSun,
          method: 'get',
          params: {
            key: weatherStore.config.key,
            location: cityId.value,
            date: data.value
          }
        })
        const sunrise = new Date(sunRes.data.sunrise)
        const sunset = new Date(sunRes.data.sunset)
        sunriseTime.value = formatTime(sunrise)
        sunsetTime.value = formatTime(sunset)
      } catch (err:unknown) {
        console.error("日出日落接口失败", err)
        alert("日出日落信息获取失败失败")
      }
    }
onUnmounted(() => {
  emitter.off('sendWeatherInfo', handler)
})
</script>

<template>
<div class="sunrise-sunset info-item">
  <h3>日出&日落</h3>
  <div class="sun">
    <div class="sunrise sun-item">
      <i class="qi-sunny-fill"></i>
      <div class="time">
        <h4>日出</h4>
        <p>{{ sunriseTime }} AM</p>
      </div>
    </div>
    <div class="sunset sun-item">
      <i class="qi-clear-night-fill"></i>
      <div class="time">
        <h4>日落</h4>
        <p>{{ sunsetTime }} PM</p>
      </div>
    </div>
  </div>
</div>
</template>

<style scoped>
.sunrise-sunset .sun {
  margin-top: 20px;
  display: flex;
  gap: 20px;
  justify-content: space-between;
  align-items: center;
}
.sun .sun-item {
  display: flex;
  align-items: center;
  gap: 20px;
}
 .sun-item i {
  color: #FFB74D;
  font-size:clamp(16px, 4vmax, 40px);
}
.sun-item .qi-clear-night-fill {
  color: #90CAF9;
}
.sun-item .time h4 {
  font-size: 14px;
  font-weight: 400;
  color: var(--color-gray-medium);
}
.sun-item .time p {
  font-size: clamp(16px,4vw, 40px);
}
@media (min-width: 768px) and (max-width: 1366px) {
  .sun-item .time p {
    font-size: 20px;
  }
}
</style>