<script setup lang="ts">
defineOptions({
  name: 'Future'
})
import {useWeatherStore} from '../../store/weather'
import { storeToRefs } from 'pinia'
import axios from 'axios'
import { ref, watch } from 'vue'
const weatherStore = useWeatherStore()
const { cityId } = storeToRefs(weatherStore)
const futureList = ref<any>([])
  //获取未来7天天气数据
async function getFutureWeather() {
  try{
  const futureRes = await axios({
    url:weatherStore.config.apiFuture,
    params: {
      key: weatherStore.config.key,
      location: cityId.value,
    }
  })
  return futureRes.data.daily
  }catch(err) {
    console.error("未来7天天气接口失败", err)
    alert("未来7天天气信息获取失败失败")
  }
}
//把拿到的数据日期格式化
function formatDate(data:any) {
  const date = new Date(data)
  return date.toLocaleDateString('zh-CN', { weekday: 'long' })
}
async function formatFutureList() {
  const futureData = await getFutureWeather()
  futureList.value = futureData.map((item:any) => {
    //日期格式化并返回整个item
    item.fxDate = formatDate(item.fxDate)
    return item
  })
}
formatFutureList()
// 监听城市ID变化，更新未来7天天气数据
watch(cityId,() => {
   formatFutureList()
})

</script>

<template>
  <div class="future">
    <h4>未来7天天气</h4>
    <ul class="future-weather">
      <li class="future-item" v-for="item in futureList" :key="item.fxDate">
        <p>{{item.fxDate}}</p>
        <i :class="`qi-${item.iconDay}-fill`"></i>
        <p>{{item.tempMax}}°</p>
      </li>
    </ul>
  </div>
</template>
<style scoped>
.future h4 {
  font-size: 16px;
  color: var(--color-white);
  margin: 20px 0;
}
.future-weather {
  display: flex;
  flex-wrap: nowrap;
  gap: 20px;
}
.future-weather .future-item {
  flex: 1 1 120px;
  min-width: 120px;
  background: #22252d;
  border-radius: 15px;
  text-align: center;
  transition: all 0.3s ease-in-out;
}
.future-weather .future-item:hover {
  transform: translate(5px, -5px);
}
.future-weather .future-item p {
  font-size: 14px;
  color: var(--color-gray-light);
  margin: 10px 0;
}
.future-weather .future-item i {
  font-size: 45px;
}
@media screen and (max-width: 768px) {
  .future-weather {
    flex-wrap: wrap;
  }
}
</style>
