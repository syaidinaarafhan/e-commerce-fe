<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axiosInstance from '../lib/axios'

const router = useRouter()
const route = useRoute()

const form = ref({
  nama: '',
  email: '',
  alamat: '',
  nomorHp: ''
})

const selectedItems = ref([])
const cartItems = ref([])
const isLoading = ref(false)

onMounted(async () => {
  // Load Snap.js
  const script = document.createElement('script')
  script.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
  script.setAttribute('data-client-key', import.meta.env.MIDTRANS_CLIENT_KEY)
  document.head.appendChild(script)
  
  // Existing code
  const itemsParam = route.query.items
  if (!itemsParam) {
    router.push('/cart')
    return
  }
  
  selectedItems.value = itemsParam.split(',')
  await loadCartItems()
})

const loadCartItems = async () => {
  try {
    const response = await axiosInstance.get('/api/product/cart')
    cartItems.value = response.data.filter(item => 
      selectedItems.value.includes(item.cartId)
    )
  } catch (error) {
    console.error('Failed to load cart:', error)
  }
}

const totalAmount = computed(() => {
  return cartItems.value.reduce((sum, item) => 
    sum + (item.products?.harga || 0) * item.qty, 0
  )
})

const handleCheckout = async () => {
  if (!form.value.nama || !form.value.email || !form.value.alamat || !form.value.nomorHp) {
    alert('Please fill all fields')
    return
  }
  
  isLoading.value = true
  
  try {
    // 1. Create Order
    const orderResponse = await axiosInstance.post('/api/order/checkout', {
      nama: form.value.nama,
      email: form.value.email,
      alamat: form.value.alamat,
      nomorHp: form.value.nomorHp
    })
    
    const orderId = orderResponse.data.orderId
    
    // 2. Get Snap Token
    const tokenResponse = await axiosInstance.post('/api/payment/token', {
      orderId: orderId
    })
    
    const snapToken = tokenResponse.data.token
    
    window.snap.pay(snapToken, {
      onSuccess: function() {
        router.push('/')
      },
      onPending: function() {
        router.push('/')
      },
      onError: function() {
        isLoading.value = false
        router.push('/')
      },
      onClose: function() {
        isLoading.value = false
      }
    })
    
  } catch (error) {
    isLoading.value = false
  }
}

function goBack() {
  router.push("/cart");
}
</script>

<template>
  <div class="checkout-container">
    <header class="header">
      <div class="header-content">
        <button @click="goBack" class="btn-back">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Kembali
        </button>
        <h1 class="page-title">Checkout</h1>
      </div>
    </header>

    <div class="checkout-content">
      <div class="checkout-grid">
        <!-- Form Section -->
        <div class="form-section">
          <div class="card">
            <h2>Masukkan Informasi Anda</h2>
            
            <div class="form-group">
              <label>Nama Lengkap *</label>
              <input v-model="form.nama" type="text" placeholder="Masukkan nama anda" required :disabled="isLoading" />
            </div>
            
            <div class="form-group">
              <label>Email *</label>
              <input v-model="form.email" type="email" placeholder="name@email.com" required :disabled="isLoading" />
            </div>
            
            <div class="form-group">
              <label>Alamat *</label>
              <textarea v-model="form.alamat" rows="3" placeholder="Masukkan Alamat Anda" required :disabled="isLoading"></textarea>
            </div>
            
            <div class="form-group">
              <label>Nomor Hp *</label>
              <input v-model="form.nomorHp" type="tel" placeholder="08xxxxxxxxxx" required :disabled="isLoading" />
            </div>
          </div>
        </div>

        <!-- Rincian Pembayaran Section -->
        <div class="summary-section">
          <div class="card">
            <h2>Rincian Pembayaran</h2>
            
            <div class="order-items">
              <div v-for="item in cartItems" :key="item.cartId" class="order-item">
                <div class="item-info">
                  <span class="item-name">{{ item.products?.nama }}</span>
                  <span class="item-qty">x{{ item.qty }}</span>
                </div>
                <span class="item-price">Rp {{ ((item.products?.harga || 0) * item.qty).toLocaleString('id-ID') }}</span>
              </div>
            </div>
            
            <div class="total-section">
              <div class="total-row">
                <span>Total</span>
                <span class="total-amount">Rp {{ totalAmount.toLocaleString('id-ID') }}</span>
              </div>
            </div>
            
            <button @click="handleCheckout" class="btn-pay" :disabled="isLoading">
              <span v-if="!isLoading">Bayar Sekarang - Rp {{ totalAmount.toLocaleString('id-ID') }}</span>
              <span v-else>Prosess...</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.checkout-container {
  min-height: 100vh;
  background: #f5f5f5;
}

/* Header */
.header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.btn-back {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-back:hover {
  background: #059669;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.checkout-content {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 20px;
}

.checkout-grid {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 30px;
}

@media (max-width: 968px) {
  .checkout-grid {
    grid-template-columns: 1fr;
  }
}

.card {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.card h2 {
  margin: 0 0 25px 0;
  color: #2c3e50;
  font-size: 1.5rem;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #2c3e50;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 2px solid #ecf0f1;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #42b883;
}

.form-group input:disabled,
.form-group textarea:disabled {
  background: #f8f9fa;
  cursor: not-allowed;
}

.order-items {
  margin-bottom: 20px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  padding: 15px 0;
  border-bottom: 1px solid #ecf0f1;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.item-name {
  font-weight: 600;
  color: #2c3e50;
}

.item-qty {
  font-size: 0.9rem;
  color: #7f8c8d;
}

.item-price {
  font-weight: 600;
  color: #42b883;
}

.total-section {
  padding-top: 20px;
  border-top: 2px solid #ecf0f1;
}

.total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.total-row span:first-child {
  font-size: 1.2rem;
  font-weight: 600;
  color: #2c3e50;
}

.total-amount {
  font-size: 1.5rem;
  font-weight: bold;
  color: #42b883;
}

.btn-pay {
  width: 100%;
  padding: 15px;
  background: #42b883;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-pay:hover:not(:disabled) {
  background: #35a372;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(66, 184, 131, 0.3);
}

.btn-pay:disabled {
  background: #95a5a6;
  cursor: not-allowed;
  transform: none;
}
</style>