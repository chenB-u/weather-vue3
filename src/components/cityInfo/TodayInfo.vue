<script setup lang="ts">
 defineOptions({
  name: 'TodayInfo'
})
import {useWeatherStore} from '../../store/weather'
import {storeToRefs} from 'pinia'
import emitter from '../../utiles/emitter'
import { onUnmounted, ref, watch} from 'vue'
import type { weatherInterface } from '../types/Weather'

const weatherStore = useWeatherStore()
const { cityName } = storeToRefs(weatherStore)
const wetherInfo = ref<weatherInterface | null>(null)
const monthDay = ref<string>('')
const weekDay = ref<string>('')
// 处理日期，用于渲染页面
const handle = async function (value:weatherInterface):Promise<void> {
   wetherInfo.value = value
   monthDay.value = new Date(value.obsTime).toLocaleDateString('zh-CN', {
      month: '2-digit', // 两位数月份
      day: '2-digit'    // 两位数日期
    })
   weekDay.value = new Date(value.obsTime).toLocaleDateString('zh-CN', {
      weekday: 'short' // 完整星期缩写
    })
}
//拿到天气信息
emitter.on('sendWeatherInfo', handle)
// 从本地存储中获取收藏城市列表
const cityList= ref<string[]>(JSON.parse(localStorage.getItem('localCityList') || '[]'))
//根据本地存储是否收藏当前城市，判断星星的状态
const isFavourite = ref<boolean>(cityList.value.includes(cityName.value))
// 监听城市名称变化，更新星星的状态
watch(cityName, () => {
  isFavourite.value = cityList.value.includes(cityName.value)
})
function clickStar():void{
  //点击改变星星的状态
  isFavourite.value = !isFavourite.value
  if(isFavourite.value) {
    //点击后星星状态被改变，如果是收藏状态，就添加到收藏列表中
    cityList.value.push(cityName.value)
  }else{
    //点击后星星状态被改变，如果不是收藏状态，就从收藏列表中删除
    cityList.value.splice(cityList.value.indexOf(cityName.value), 1)
  }
  //更新本地存储中的收藏城市列表
  localStorage.setItem('localCityList', JSON.stringify(cityList.value))
  //触发事件发送数据给CityFavourite组件
  emitter.emit('sendCityList', cityList.value)
}
onUnmounted(() => {
  emitter.off('sendWeatherInfo', handle)
})
</script>

<template>
  <div class="today-info">
    <h2>Now</h2>
    <div class="weather-info">
      <p class="temp">{{wetherInfo?.temp}}°<span>C</span></p>
      <i :class="`qi-${wetherInfo?.icon}`"></i>
    </div>
    <p class="statu">{{wetherInfo?.text}}</p>
    <div class="city-info">
      <p class="data"><i class="iconfont icon-rili"></i>{{weekDay}} {{monthDay}}</p>
      <p class="star" @click="clickStar"><i :class="['iconfont', isFavourite ? 'icon-jiaxingshoucangtianchong' : 'icon-jiaxingshoucang']"></i></p>
      <p class="address"><i class="iconfont icon-31dingwei"></i>{{cityName}}</p>
    </div>
  </div>
</template>

<style scoped>
.today-info {
  width: 250px;
  height: 250px;
  font-size: 14px;
  color: var(--color-gray-light);
  background: var(--bg-color);
  padding: 20px;
  border-radius: 20px;
}
.today-info .weather-info {
  display: flex;
  gap: 45px;
  align-items: center;
  margin-bottom: 10px;
  color: var(--color-white);
}
.today-info .weather-info .temp {
  font-size: 50px;
}
.today-info .weather-info .temp span {
  font-size: 40px;
}
.today-info .weather-info i {
  font-size: 65px;
}
.today-info .statu {
  font-size: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--color-gray-dark);
}
.today-info .city-info {
  display: grid;
  gap: 10px;
  align-items: center;
  grid-template-columns: auto 1fr;
  grid-template-rows: 1fr 1fr;
  padding-top: 10px;
  font-size: 14px;
  vertical-align: middle;
}

.today-info .city-info p i {
  color: var(--color-white);
  margin-right: 5px;
}
.today-info .city-info .star {
  grid-column: 2/4;
  grid-row: 1 / 3;
  justify-self: center;
  cursor: pointer;
  transition: all 0.3s ease-in-out;
}
.today-info .city-info .star:hover {
  color: #FFE066;
  transform: translate(3px, 3px);
}
.today-info .city-info .star i {
  font-size: 35px;
  color: #FFE066;
}
</style>