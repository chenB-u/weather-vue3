<script setup lang="ts">
defineOptions({
  name: 'Air'
})
import {useWeatherStore} from '../../store/weather'
import { storeToRefs } from 'pinia'
import { watch, onMounted, ref } from 'vue'
import axios from 'axios'
const weatherStore = useWeatherStore()
const { cityName } = storeToRefs(weatherStore)
let cityInfo:any = ref<any>({})
let apiAir = ''
const airData:any = ref<any>({})
  //处理城市信息拿到经纬度，发请求获取空气质量数据
async function getApiAir(Info:any) {
  try{
  const cityLat = Number(Info.lat).toFixed(2)// 纬度   接口最多只支持两位小数
  const cityLon = Number(Info.lon).toFixed(2)// 经度 
  apiAir = `https://n45rk6tebf.re.qweatherapi.com/airquality/v1/current/${cityLat}/${cityLon}`
  const airResf = await axios({
      url: apiAir,
      params: {
        key: weatherStore.config.key,
      }
    })
    return airResf.data
  }catch(err) {
    console.error("空气质量接口失败", err)
    alert("空气质量信息获取失败失败")
  }
}
const airToggle = ref<any>({})
// 组件挂载时获取城市信息,等待fetchCityInfo完成
onMounted(async () => {
   cityInfo.value = await weatherStore.fetchCityInfo(cityName.value)
   airData.value = await getApiAir(cityInfo.value)
   airToggle.value = airData.value.indexes[0]
})
// 监听城市名称变化，获取新的空气质量数据
watch(cityName,async (newVal) => {
  cityInfo.value = await weatherStore.fetchCityInfo(newVal)
  airData.value = await getApiAir(cityInfo.value)
  airToggle.value = airData.value.indexes[0]
})
</script>

<template>
    <div class="air info-item">
      <div class="air-header">
        <h3>空气质量</h3>
        <p :style="{ backgroundColor: airToggle.color ? `rgba(${airToggle.color.red},${airToggle.color.green},${airToggle.color.blue},${airToggle.color.alpha})` : '' }">{{ airToggle.category}}</p>
      </div>
      <ul class="air-content">
        <i class="iconfont icon-feng"></i>
        <li>
          <h5>PM2.5</h5>
          <p>{{airData.pollutants ? airData.pollutants[0].concentration.value : '' }}</p>
        </li>
        <li>
          <h5>SO2</h5>
          <p>{{airData.pollutants ? airData.pollutants[4].concentration.value : '' }}</p>
        </li>
        <li>
          <h5>No2</h5>
          <p>{{airData.pollutants ? airData.pollutants[2].concentration.value : '' }}</p>
        </li>
        <li>
          <h5>O3</h5>
          <p>{{airData.pollutants ? airData.pollutants[3].concentration.value : '' }}</p>
        </li>
      </ul>
    </div>
</template>

<style scoped>
.air-header {
  margin-top: 0;
  display: flex;
  justify-content: space-between;
}
.air-header p {
  font-size: 14px;
  color: #000;
  padding: 5px 10px;
  border-radius: 10px;
}
.air-content {
  margin-top: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.air-content i {
  font-size: clamp(16px, 4vmax, 40px);
}
.air-content li h5 {
  font-size: 12px;
  font-weight: 400;
  color: var(--color-gray-medium);
  text-align: center;
}
 .air-content li p {
  font-size: clamp(16px, 4vw, 40px);
}
@media (min-width: 768px) and (max-width: 1366px) {
  .air-content li p {
    font-size: 20px;
  }
}
</style>