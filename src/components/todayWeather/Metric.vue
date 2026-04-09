<script setup lang="ts">
defineOptions({
  name: 'Metric'
})
import {useWeatherStore} from '../../store/weather'
import { storeToRefs } from 'pinia'
import axios from 'axios'
import { ref, watch } from 'vue'
import emitter from '../../utiles/emitter'
const weatherStore = useWeatherStore()
let { cityId } = storeToRefs(weatherStore)
let weatherInfo:any = ref({})
async function getWeatherInfo() {
  try{
    const weatherRes = await axios({
      url: weatherStore.config.apiWeather,
      method: 'get',
      params: {
        key: weatherStore.config.key,
        location: cityId.value
      }
    })
   weatherInfo.value = weatherRes.data.now
   emitter.emit('sendWeatherInfo',weatherInfo.value)
  } catch (err) {
    console.error("天气接口失败", err)
    alert("天气信息获取失败失败")
  }
}

getWeatherInfo()
  //这里太难了，执行顺序有很大问题，我预期应该是改变城市触发pinia里面的set改变id值，然后执行组件里的getWeatherInfo。
  // 但是太讨厌了，为什么getWeatherInfo执行的那么块啊，企图用await控制它等一等未果，虽然现在看起来很简单，为什么我没有一开始想到监视它啊！！！我的一下午！！！
  //当然这里的watch要写在外面
watch(cityId,async () => {
  await getWeatherInfo()
})
</script> 


<template>
  <div class="metric">
    <div class="humidity info-item">
      <h3>相对湿度</h3>
      <div>
        <i class="iconfont icon-shuidi" style="color:	#64B5F6"></i>
        <p>{{ weatherInfo.humidity || '-' }}%</p>
      </div>
    </div>
    <div class="pressure info-item">
      <h3>气压</h3>
      <div>
        <i class="iconfont icon-qiya2" style="color:#90A4AE"></i>
        <p>{{ weatherInfo.pressure || '-' }}<span>hPa</span></p>
      </div>
    </div>
    <div class="visibility info-item">
      <h3>能见度</h3>
      <div>
        <i class="iconfont icon-yanjing" style="color:		#81D4FA"></i>
        <p>{{ weatherInfo.vis || '-' }}<span>km</span></p>        
      </div>
    </div>
    <div class="feels-like info-item">
      <h3>体感温度</h3>
      <div>
        <i class="iconfont icon-wendujileng" style="color:	#FF8A65"></i>
        <p>{{ weatherInfo.feelsLike || '-' }}°<span>C</span></p>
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