
<script setup lang="ts">
  defineOptions({
    name: 'AppHeader'
  })
  import {useWeatherStore} from '../../store/weather'
  import { storeToRefs } from 'pinia'
  import { ref } from 'vue'
  const weatherStore = useWeatherStore()
  const {cityName} = storeToRefs(weatherStore)
  const inputValue = ref<string>('')
  function chanceCity():void {
    cityName.value = inputValue.value
    inputValue.value = ''
  }
</script>

<template>
  <div class="header">
    <div class="logo">
      <i class="iconfont icon-a-Cloudyunduowugan"></i>
        <span>Weather</span>
    </div>
    <div class="search-refresh">
      <div class="search">
       <i class="iconfont icon-sousuo" @click="chanceCity"></i>
       <input type="text" placeholder="搜索城市…" id="search" name="search" v-model.lazy="inputValue" @keyup.enter="chanceCity" autocomplete="off" />
    </div>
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
  width: 60%;
  padding: 10px;
  border-radius: 20px;
  background: var(--bg-color);
}
.header .search i {
  position: absolute;
  left: 10px;
  top: 15px;
}
.header .search input {
  margin-left: 20px;
  outline: none;
}

.header .refresh {
  opacity: 1;
  background: #64B5F6;
  padding: 10px;
  border-radius: 20px;
  cursor: pointer;
}
@media screen and (max-width: 768px) {
  .header {
    flex-direction: column;
  }
}
</style>
