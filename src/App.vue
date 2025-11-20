<script setup>
import { ref, onMounted } from 'vue'
import axiosInstance from './lib/axios'

const isLoggedIn = ref(false)
const loading = ref(true)

onMounted(async () => {
  try {
    await axiosInstance.get('/api/product/cart')
    isLoggedIn.value = true
  } catch {
    isLoggedIn.value = false
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div v-if="loading" class="loading">Loading...</div>
  <router-view v-else :isLoggedIn="isLoggedIn" />
</template>

<style>
.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  font-size: 1.5rem;
  color: #42b883;
}
</style>