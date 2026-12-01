<script setup lang="ts">
import AppHeader from './components/header/AppHeader.vue'
import CityInfo from './components/cityInfo/Info.vue'
import TodayWeather from './components/todayWeather/TodayWeather.vue'
import Future from './components/funtureWeather/Future.vue'
</script>

<template>
  <div class="app">
    <AppHeader />
    <div class="container">
      <CityInfo />
      <div class="weather-min">
       <TodayWeather />
       <Future /> 
      </div>
    </div>
    <router-view />
  </div>
</template>

<style scoped>
.container {
  margin-top: 20px;
  display: flex;
  gap: 20px;
}
.weather-min {
  flex: 1;
}
@media screen and (max-width: 768px) {
  .container {
    flex-direction: column;
  }
}
</style>
