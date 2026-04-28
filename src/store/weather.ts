import { defineStore } from 'pinia'
import axios from 'axios'
import { ref, computed } from 'vue'
import type { CityInfoInterface } from './CityInfo'

export const useWeatherStore = defineStore('weather', () => {
  const _cityName = ref('北京市')
  const _cityId = ref('101010100')
  let cityInfo: CityInfoInterface = {
    id: '',
    name: ''
  }
  const config = ref({
    key: import.meta.env.VITE_WEATHER_KEY,
    apiCity: import.meta.env.VITE_WEATHER_API_BASE + "/geo/v2/city/lookup",
    apiWeather: import.meta.env.VITE_WEATHER_API_BASE + "/v7/weather/now",
    apiFuture: import.meta.env.VITE_WEATHER_API_BASE + "/v7/weather/7d",
    apiSun: import.meta.env.VITE_WEATHER_API_BASE + "/v7/astronomy/sun"
  })
  async function fetchCityInfo(location: string): Promise<CityInfoInterface | null> {
    try {
      const cityRes = await axios({
        url: config.value.apiCity,
        method: 'get',
        params: {
          key: config.value.key,
          location,
          range: 'cn'
        }
      })
      cityInfo = cityRes.data.location[0]
      _cityId.value = cityInfo.id
      return cityInfo
    } catch (err) {
      console.error("城市接口失败", err)
      alert("天气信息获取失败失败")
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
  return { cityName, cityId, config, fetchCityInfo }
})
