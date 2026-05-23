<script setup lang="ts">
defineOptions({
  name: 'CityFavourite'
})
import { ref } from 'vue'
import emitter from '../../utiles/emitter'
import axios from 'axios'
import { storeToRefs } from 'pinia'
import { useWeatherStore }   from '../../store/weather'
import type { weatherInterface } from '../types/Weather'

const weatherStore = useWeatherStore()
const {cityName} = storeToRefs(weatherStore)
const cityList= ref<string[]>(JSON.parse(localStorage.getItem('localCityList') || '[]'))
const starList = ref<{name:string,weather:weatherInterface}[]>([])
async function getStarList(): Promise<void> {
  const promise = cityList.value.map(async (item:string):Promise<{name:string,weather:weatherInterface} | null> => {
    try {
      const starCityId = await axios({
        url: weatherStore.config.apiCity,
        method: 'get',
        params: {
          key: weatherStore.config.key,
          location: item,
          range: 'cn'
        }
      })
      const starRes = await axios({
        url: weatherStore.config.apiWeather,
        method: 'get',
        params: {
          key: weatherStore.config.key,
          location: starCityId.data.location[0].id
        }
      })
      return {
        name: item,
        weather: starRes.data.now
      }
    } catch (err:unknown) {
      console.log(`${item}城市请求错误`, err)
      return null
    }
  })
   starList.value = (await Promise.all(promise)).filter(item => item !== null)
  }
getStarList()
emitter.on('sendCityList', (value:string[]) => {
  cityList.value = value
  getStarList()
})
// 点击收藏卡片快速切换城市
function jumpCity(name:string) {
  cityName.value = name
}
</script>
 
<template>
  <div class="favourite">
    <h4>我的收藏</h4>
    <div class="favourite-list">
      <div class="city-item" v-for="item in starList" @click="jumpCity(item.name)">
        <p class="city-name">{{item.name}}</p>
        <i :class="`qi-${item.weather.icon}`"></i>
        <p class="city-temp">{{item.weather.temp}}°</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.favourite  h4 {
  font-size: 14px;
  color: var(--color-white);
  margin:20px 0;
}
.favourite-list {
  overflow: auto;
  padding: 20px;
  width: 250px;
  max-height: 290px;
  background: var(--bg-color);
  border-radius: 20px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 20px;
  min-height: 290px;
  scrollbar-width: none;
}
.favourite-list .city-item {
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  background: #22252d;
  border-radius: 15px;
  transition: all 0.3s ease-in-out;
}
.favourite-list .city-item:hover {
  transform: translate(5px, -5px);
}
.favourite-list .city-item i {
  font-size: 30px;
}
</style>
