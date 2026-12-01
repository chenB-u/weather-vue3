<script setup lang="ts">
  defineOptions({
    name: 'AppHeader'
  })
import {useWeatherStore} from '../../store/weather'
import { storeToRefs } from 'pinia'
import { ref,watch } from 'vue'
import axios from 'axios'
import type { CityInfoInterface } from '../../store/CityInfo'
import { useAiShowStore } from './store/aiShow'
import router from '../../router'


const weatherStore = useWeatherStore()
const {cityName} = storeToRefs(weatherStore)
const inputValue = ref<string>('') //输入框value
const cityList = ref<CityInfoInterface[]>([]) //下拉列表城市
let abortController: AbortController | null = null //竞态标记
async function searchCity(location:string):Promise<void> {
  if(abortController) {
    abortController.abort() //如果存在正在进行的请求，就取消它
  }
  abortController = new AbortController() //创建新的请求
   try {
      const cityRes = await axios({
        url: weatherStore.config.apiCity,
        method: 'get',
        params: {
          key: weatherStore.config.key,
          location,
          range: 'cn'
        },
        signal: abortController.signal  //添加识别信号
      })
      cityList.value = cityRes.data.location
    } catch (err: any) {
      if (axios.isCancel(err)) {
        abortController = null //如果请求被取消，就将竞态标记设为null
        return
      }
      console.error("城市接口失败", err)
      alert("城市信息获取失败")
    }
   
}

  //防抖
function debounce(fn:any,delay:number) {
  let timer:any = null
  return function (location:string) {
    if(timer) {
      clearTimeout(timer)
      timer = null
    }
    timer = setTimeout(() => {
      fn(location)
    }, delay)
  }
}
const debounceSearch = debounce(searchCity,500)
// 监听输入框变化
watch(inputValue,(newValue) => {
  //只允许输入汉字发请求
  const chinesePattern = /^[\u4e00-\u9fa5]+$/
  if(!chinesePattern.test(newValue)) {
    cityList.value = []
    return
  }
  if(!newValue.trim()) {
    cityList.value = [] //如果输入框为空，就清空下拉列表，不能直接返回，万一用户先输入了内容，再清空了输入框
    return
  } 
  debounceSearch(newValue)
}),{immediate:false}
//选择城市
function selectCity(city:CityInfoInterface | string) {
  //如果传入的参数是字符串，用户直接输入城市名然后搜索
if(typeof city === 'string') {
  cityName.value = city
  console.log('提交啦')
}else {
  //如果传入的参数是对象，用户点击了下拉列表中的城市
  cityName.value = city.name
}
//清空输入框和下拉列表
inputValue.value = ''
cityList.value = []
}

const aiShowStore = useAiShowStore()
const {isShow} = storeToRefs(aiShowStore)

function showAi() {
  isShow.value = true
  router.push('/ai')
}
</script>

<template>
  <div class="header">
    <div class="logo">
      <i class="iconfont icon-a-Cloudyunduowugan"></i>
        <span>Weather</span>
    </div>
    <div class="search-refresh">
      <form @submit.prevent="selectCity(inputValue)"  class="search">
       <button class="iconfont icon-sousuo"></button>
       <input type="text"  placeholder="搜索城市…" id="search" name="search" v-model="inputValue" autocomplete="off"/>
       <ul v-if="cityList.length > 0" class="city-item">
        <li v-for="item in cityList" :key="item.id" @click="selectCity(item)">
          <span :data-name="item.name">{{item.adm1}} {{ item.adm2 }} {{item.name}}</span>
        </li>
       </ul>
      </form>
    </div>
    <div class="Ai-help">
      <span @click="showAi">AI 小祝</span>
    </div>
  </div>
</template>

<style scoped>
.header {
  padding: 10px 10px;
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-items: center;
}
.header .logo {
  margin-right: 20px;
}
.header .logo i {
  font-size: 30px;
  margin-right: 5px;
}

.header .logo span {
  font-size: 20px;
}
.header .search-refresh {
  width: 80%;
  display: flex;
  justify-content:center;
  align-items: center;
}
.header .search {
  position: relative;
  width: 80%;
  padding: 10px;
  border-radius: 20px;
  background: var(--bg-color);
}
.header .search button {
  position: absolute;
  z-index: 100;
  left: 10px;
  top: 15px;
}
.header .search input {
  width: 80%;
  left: 40px;
  top: 15px;
  margin-left: 20px;
  outline: none;
  z-index: 100;
}
.header .search .city-item {
  overflow-x: auto;
  position: absolute;
  top: 43px;
  left: 0;
  width: 100%;
  padding-top: 10px; 
  background: rgba(40, 40, 40, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: all 0.3s ease;
  border-radius: 10px;
  box-shadow: 4px 4px 15px rgba(0, 0, 0, 0.3);
}
.header .search .city-item li {
  padding: 10px;
  cursor: pointer;
  border-radius: 10px;
}
.header .search .city-item li:hover {
  background:#1a1d25;
}
.header .Ai-help {
  min-width: 80px;
  padding: 10px;
  border-radius: 20px;
  background:#62C8D0;
  font-size: 16px;
  font-weight: 530;
}
.header .Ai-help span {
  color: #2d3139;
  cursor: pointer;
}
@media screen and (max-width: 768px) {
  .header {
    flex-direction: column;
  }
}
</style>
