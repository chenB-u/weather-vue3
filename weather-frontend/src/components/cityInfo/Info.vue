<script setup lang="ts">
defineOptions({
  name: 'Info'
})
import TodayInfo from './TodayInfo.vue'
import CityFavourite from './CityFavourite.vue'
</script>

<template>
  <div class="info">
    <TodayInfo />
    <CityFavourite />
  </div>
</template>

<style scoped>
.info {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}
@media screen and (max-width: 768px) {
  .info {
    flex-direction: row;
    align-items: flex-end;
  }
}
@media screen and (max-width: 480px) {
  .info {
    flex-direction: column;
    align-items: center;
  }
}
</style>
