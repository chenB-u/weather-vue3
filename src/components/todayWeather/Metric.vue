<script setup lang="ts">
defineOptions({
  name: 'Metric'
})
import {useWeatherStore} from '../../store/weather'
import { storeToRefs } from 'pinia'
import axios from 'axios'
import { ref, watch } from 'vue'
import emitter from '../../utiles/emitter'
import type { weatherInterface } from '../types/Weather'

const weatherStore = useWeatherStore()
let { cityId } = storeToRefs(weatherStore)
let weatherInfo = ref<weatherInterface | null>(null)
async function getWeatherInfo(): Promise<void> {
  try{
    const weatherRes = await axios({
      url: weatherStore.config.apiWeather,
      method: 'get',
      params: {
        key: weatherStore.config.key,
        location: cityId.value
      },
    })
   weatherInfo.value = weatherRes.data.now
   emitter.emit('sendWeatherInfo',weatherInfo.value as weatherInterface)
  } catch (err:any) {
    if(err.name === 'AbortError') {
    }
    console.error("天气接口失败", err)
    alert("天气信息获取失败失败")
  }
}
// 监听城市Id变化，获取天气信息
watch(cityId,async () => {
  await getWeatherInfo()
},{immediate: true})
</script> 


<template>
  <div class="metric">
    <div class="humidity info-item">
      <h3>相对湿度</h3>
      <div>
        <i class="iconfont icon-shuidi" style="color:	#64B5F6"></i>
        <p>{{ weatherInfo?.humidity || '-' }}%</p>
      </div>
    </div>
    <div class="pressure info-item">
      <h3>气压</h3>
      <div>
        <i class="iconfont icon-qiya2" style="color:#90A4AE"></i>
        <p>{{ weatherInfo?.pressure || '-' }}<span>hPa</span></p>
      </div>
    </div>
    <div class="visibility info-item">
      <h3>能见度</h3>
      <div>
        <i class="iconfont icon-yanjing" style="color:		#81D4FA"></i>
        <p>{{ weatherInfo?.vis || '-' }}<span>km</span></p>        
      </div>
    </div>
    <div class="feels-like info-item">
      <h3>体感温度</h3>
      <div>
        <i class="iconfont icon-wendujileng" style="color:	#FF8A65"></i>
        <p>{{ weatherInfo?.feelsLike || '-' }}°<span>C</span></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.metric {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(1, 1fr);
  gap: 20px;
  flex-wrap: nowrap;
}
.metric .info-item {
  flex: 1;
}
.metric .info-item>div {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.metric .info-item>div i {
  font-size: clamp(24px, 6vw, 40px);
}

.metric .info-item>div p {
  font-size: clamp(24px, 6vw, 40px);
}

.metric .info-item>div p span {
  font-size: 20px;
}
@media screen and (max-width: 768px) {
  .metric {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media screen and (max-width: 374px) {
 .metric .info-item>div {
  flex-direction: column;
  align-items: center;
 }
}
</style>