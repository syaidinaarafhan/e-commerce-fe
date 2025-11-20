<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axiosInstance from '../lib/axios'

const router = useRouter()
const cartItems = ref([])
const selectedIds = ref([])
const selectAll = ref(false)

onMounted(async () => {
  await loadCart()
})

const loadCart = async () => {
  try {
    const response = await axiosInstance.get('/api/product/cart')
    cartItems.value = response.data
  } catch (error) {
    console.error('Failed to load cart:', error)
  }
}

const toggleSelectAll = () => {
  if (selectAll.value) {
    selectedIds.value = cartItems.value.map(item => item.cartId)
  } else {
    selectedIds.value = []
  }
}

const updateSelectAll = () => {
  selectAll.value = selectedIds.value.length === cartItems.value.length && cartItems.value.length > 0
}

const grandTotal = computed(() => {
  const total = cartItems.value
    .filter(item => selectedIds.value.includes(item.cartId))
    .reduce((sum, item) => sum + (item.products?.harga || 0) * item.qty, 0)
  return total
})

const isCheckoutDisabled = computed(() => selectedIds.value.length === 0)

const checkout = () => {
  if (selectedIds.value.length === 0) {
    alert('Please select at least one item to checkout')
    return
  }
  // Navigate ke checkout page dengan selected items
  router.push({ name: 'Checkout', query: { items: selectedIds.value.join(',') } })
}

const continueShopping = () => {
  router.push('/')
}
</script>

<template>
  <div class="cart-container">
    <header class="cart-header">
      <h1>Keranjang Saya</h1>
    </header>

    <div class="cart-content">
      <div v-if="cartItems.length === 0" class="empty-cart">
        <p>Keranjang kamu kosong</p>
        <button @click="continueShopping" class="btn-primary">
          Silahkan Belanja
        </button>
      </div>

      <div v-else>
        <table class="cart-table">
          <thead>
            <tr>
              <th width="50px">
                <input 
                  type="checkbox" 
                  v-model="selectAll" 
                  @change="toggleSelectAll"
                />
              </th>
              <th>Produk</th>
              <th>Harga</th>
              <th>Jumal</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in cartItems" :key="item.cartId">
              <td>
                <input 
                  type="checkbox" 
                  :value="item.cartId" 
                  v-model="selectedIds"
                  @change="updateSelectAll"
                />
              </td>
              <td>{{ item.products?.nama }}</td>
              <td>Rp {{ item.products?.harga?.toLocaleString('id-ID') }}</td>
              <td>{{ item.qty }}</td>
              <td>Rp {{ ((item.products?.harga || 0) * item.qty).toLocaleString('id-ID') }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="text-end"><strong>Semua:</strong></td>
              <td><strong>Rp {{ grandTotal.toLocaleString('id-ID') }}</strong></td>
            </tr>
          </tfoot>
        </table>

        <div class="cart-actions">
          <button 
            @click="checkout" 
            class="btn-checkout"
            :disabled="isCheckoutDisabled"
            :class="{ disabled: isCheckoutDisabled }"
          >
            Checkout
          </button>
          
          <button @click="continueShopping" class="btn-secondary">
            ← Lanjut Belanja
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cart-container {
  min-height: 100vh;
  background: #f5f5f5;
}

.cart-header {
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  padding: 20px;
  text-align: center;
}

.cart-header h1 {
  margin: 0;
  color: #2c3e50;
  font-size: 2rem;
}

.cart-content {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 20px;
}

.empty-cart {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.empty-cart p {
  font-size: 1.3rem;
  color: #7f8c8d;
  margin-bottom: 30px;
}

.cart-table {
  width: 100%;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  border-collapse: collapse;
}

.cart-table thead {
  background: #42b883;
  color: white;
}

.cart-table th,
.cart-table td {
  padding: 15px;
  text-align: left;
  border-bottom: 1px solid #ecf0f1;
}

.cart-table th {
  font-weight: 600;
}

.cart-table tbody tr:hover {
  background: #f8f9fa;
}

.cart-table tfoot {
  background: #ecf0f1;
  font-weight: bold;
}

.text-end {
  text-align: right;
}

.cart-actions {
  margin-top: 30px;
  display: flex;
  gap: 15px;
}

.btn-checkout,
.btn-secondary,
.btn-primary {
  padding: 15px 30px;
  font-size: 1.1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
}

.btn-checkout {
  background: #42b883;
  color: white;
  flex: 1;
}

.btn-checkout:hover:not(.disabled) {
  background: #35a372;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(66, 184, 131, 0.3);
}

.btn-checkout.disabled {
  background: #bdc3c7;
  cursor: not-allowed;
  opacity: 0.6;
}

.btn-secondary {
  background: #ecf0f1;
  color: #2c3e50;
}

.btn-secondary:hover {
  background: #bdc3c7;
}

.btn-primary {
  background: #42b883;
  color: white;
}

.btn-primary:hover {
  background: #35a372;
}

input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}
</style>