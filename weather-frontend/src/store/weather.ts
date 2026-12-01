import { defineStore } from 'pinia'
import axios from 'axios'
import { ref, computed } from 'vue'
import type { CityInfoInterface } from './CityInfo'

export const useWeatherStore = defineStore('weather', () => {
  const _cityName = ref('北京市')
  const _cityId = ref('101010100')
  let _cityInfo = ref<CityInfoInterface>({} as CityInfoInterface)
  const config = ref({
    key: import.meta.env.VITE_WEATHER_KEY,
    apiCity: import.meta.env.VITE_WEATHER_API_BASE + "/geo/v2/city/lookup",
    apiWeather: import.meta.env.VITE_WEATHER_API_BASE + "/v7/weather/now",
    apiFuture: import.meta.env.VITE_WEATHER_API_BASE + "/v7/weather/7d",
    apiSun: import.meta.env.VITE_WEATHER_API_BASE + "/v7/astronomy/sun"
  })
  // 城市接口请求取消控制器
  let abortController: AbortController | null = null
  async function fetchCityInfo(location: string): Promise<CityInfoInterface | null> {
    //当前一个请求未返回时，取消当前请求，防止竞态条件导致错误
    if (abortController) {
      abortController.abort()
    }
    // 新建请求控制器
    abortController = new AbortController()
    try {
      const cityRes = await axios({
        url: config.value.apiCity,
        method: 'get',
        params: {
          key: config.value.key,
          location,
          range: 'cn'
        },
        //传递signal参数，放便请求监听signal,取消请求
        signal: abortController.signal
      })
      _cityInfo.value = cityRes.data.location[0]
      _cityId.value = _cityInfo.value.id
      return cityRes.data.location
    } catch (err: any) {
      //当请求被取消时，返回null
      if (axios.isCancel(err)) {
        abortController = null
        return null
      }
      console.error("城市接口失败", err)
      alert("城市信息获取失败")
      return null
    }
  }
  const cityName = computed({
    get: () => _cityName.value,
    set: (newVal) => {
      _cityName.value = newVal
      fetchCityInfo(newVal)
    }
  })
  const cityId = computed({
    get: () => _cityId.value,
    set: (newVal) => {
      _cityId.value = newVal
    }
  })
  const cityInfo = computed({
    get: () => _cityInfo.value,
    set: (newVal) => {
      _cityInfo.value = newVal
    }
  })
  return { cityName, cityId, cityInfo, config, fetchCityInfo }
})
