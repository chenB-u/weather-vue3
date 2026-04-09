<script setup lang="ts">
defineOptions({
  name: 'TodayWeather'
})
import Air from './Air.vue'
import Sun from './Sun.vue'
import Metric from './Metric.vue'
</script>

<template>
  <div class="today-weather">
    <h2>Today Highlights</h2>
    <div class="air-sun">
     <Air />
     <Sun /> 
    </div>
    <Metric />
  </div>
</template>

<style scoped>
.today-weather {
  background: var(--bg-color);
  padding: 20px;
  border-radius: 20px;
  max-width: 1090px;
}
.today-weather :deep(.info-item) {
  padding: 20px;
  background: #22252d;
  border-radius: 15px;
}
.today-weather :deep(.info-item h3) {
  font-size: 14px;
  color: var(--color-gray-medium);
}
.today-weather h2 {
  font-size: 14px;
  color: var(--color-gray-light);
}
.air-sun {
  display: flex;
  gap: 20px;
  margin-top: 20px;
}
.air-sun>div {
  flex: 1;
}
@media screen and (max-width: 768px) {
  .air-sun {
    flex-direction: column;
  }
}
</style>