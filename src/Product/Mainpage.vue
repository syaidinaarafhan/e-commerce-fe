<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axiosInstance from '../lib/axios.js'
import { useToast } from 'vue-toastification'

const props = defineProps({
  isLoggedIn: {
    type: Boolean,
    default: false
  }
})

const toast = useToast()
const router = useRouter()
const loggedIn = ref(props.isLoggedIn)
const sessionId = ref('')
const products = ref([])
const showQtyModal = ref(false)
const selectedProduct = ref(null)
const qty = ref(1)
const cartCount = ref(0)

const loginAsGuest = async () => {
  try {
    const response = await axiosInstance.post('/api/guest/login')
    sessionId.value = response.data.sessionId
    loggedIn.value = true
    await loadProducts()
    await loadCartCount()
  } catch (error) {
    console.error('Login gagal:', error)
  }
}

const loadProducts = async () => {
  try {
    const response = await axiosInstance.get('/api/product')
    products.value = response.data
  } catch (error) {
    console.error('gagal fetch products:', error)
  }
}

const loadCartCount = async () => {
  try {
    const response = await axiosInstance.get('/api/product/cart')
    cartCount.value = response.data.length
  } catch (error) {
    console.error('gagal fetch cart:', error)
  }
}

onMounted(async () => {
  if (loggedIn.value) {
    await loadProducts()
    await loadCartCount()
  }
})

const openJumlahModal = (product) => {
  selectedProduct.value = product
  qty.value = 1
  showQtyModal.value = true
}

const closeModal = () => {
  showQtyModal.value = false
  selectedProduct.value = null
  qty.value = 1
}

const addToCart = async () => {
  try {
    await axiosInstance.post('/api/product/addtocart', {
      productId: selectedProduct.value.productsId,
      qty: qty.value
    })
    await loadCartCount()
    closeModal()
    toast.success('Produk berhasil ditambahkan ke keranjang!', {
      timeout: 3000,
      position: 'top-right'
    })
  } catch (error) {
    console.error('Failed to add to cart:', error)
    toast.error('Produk Gagal ditambahkan ke keranjang!', {
      timeout: 3000,
      position: 'top-right'
    })
  }
}

const goToCart = () => {
  router.push('/cart')
}

const goToHistory = () => {
  router.push('/historyOrder')
}

</script>

<template>
  <div class="app-container">
    <!-- Header -->
    <header class="header">
      <div class="header-content">
        <div class="logo-section">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
            <circle cx="9" cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          <h1>E-Commerce</h1>
        </div>

        <div class="header-actions" v-if="isLoggedIn">
          <button @click="goToHistory" class="btn-history">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="2" x2="12" y2="6"></line>
              <line x1="12" y1="18" x2="12" y2="22"></line>
              <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
              <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
              <line x1="2" y1="12" x2="6" y2="12"></line>
              <line x1="18" y1="12" x2="22" y2="12"></line>
              <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
              <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
            </svg>
            History Order
          </button>

          <div class="cart-icon" @click="goToCart">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <span v-if="cartCount > 0" class="cart-badge">{{ cartCount }}</span>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main>
      <!-- Login Section -->
      <div v-if="!isLoggedIn" class="login-section">
        <div class="login-card">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
            <circle cx="9" cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          <h2>Welcome to E-Commerce!</h2>
          <p>Please login to start shopping</p>
          <button @click="loginAsGuest" class="btn-guest">
            Login as Guest
          </button>
        </div>
      </div>

      <!-- Products Section -->
      <div v-else class="products-section">
        <h2>Our Products</h2>
        <div class="products-grid">
          <div v-for="product in products" :key="product.productsId" class="product-card">
            <div class="product-image">
              <img src="https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400&h=400&fit=crop"/>
            </div>
            <div class="product-info">
              <h3>{{ product.nama }}</h3>
              <p class="price">Rp {{ product.harga?.toLocaleString('id-ID') }}</p>
              <button @click="openJumlahModal(product)" class="btn-add-cart">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="9" cy="21" r="1"/>
                  <circle cx="20" cy="21" r="1"/>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                </svg>
                Tambahkan Ke Keranjang
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Quantity Modal -->
    <div v-if="showQtyModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <h3>Tambahkan Ke Keranjang</h3>
        <p class="product-name">{{ selectedProduct?.nama }}</p>
        <p class="product-price">Rp {{ selectedProduct?.harga?.toLocaleString('id-ID') }}</p>
        
        <div class="qty-control">
          <label>Jumlah:</label>
          <div class="qty-buttons">
            <button @click="qty = Math.max(1, qty - 1)" class="btn-qty">-</button>
            <input v-model.number="qty" type="number" min="1" class="qty-input" />
            <button @click="qty++" class="btn-qty">+</button>
          </div>
        </div>

        <div class="modal-actions">
          <button @click="closeModal" class="btn-cancel">Cancel</button>
          <button @click="addToCart" class="btn-confirm">Add to Cart</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.app-container {
  min-height: 100vh;
  background: white;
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
  justify-content: space-between;
  align-items: center;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-section h1 {
  margin: 0;
  color: #1f2937;
  font-size: 1.8rem;
  font-weight: 700;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.btn-history {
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
  font-size: 0.95rem;
}

.btn-history:hover {
  background: #059669;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.cart-icon {
  position: relative;
  cursor: pointer;
  padding: 10px;
  transition: transform 0.2s;
  color: #10b981;
}

.cart-icon:hover {
  transform: scale(1.1);
}

.cart-badge {
  position: absolute;
  top: 5px;
  right: 5px;
  background: #ef4444;
  color: white;
  border-radius: 50%;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

/* Main */
main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

/* Login Section */
.login-section {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 70vh;
}

.login-card {
  text-align: center;
  padding: 60px 40px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-width: 500px;
  width: 100%;
}

.login-card h2 {
  font-size: 2rem;
  margin: 20px 0 10px 0;
  color: #1f2937;
}

.login-card p {
  font-size: 1.1rem;
  color: #6b7280;
  margin-bottom: 30px;
}

.btn-guest {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  padding: 15px 50px;
  font-size: 1.1rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 600;
  box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);
}

.btn-guest:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.5);
}

/* Products Section */
.products-section h2 {
  font-size: 2.5rem;
  margin-bottom: 40px;
  color: rgb(0, 0, 0);
  text-align: center;
  font-weight: 700;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 30px;
}

.product-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.product-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
}

.product-image {
  width: 100%;
  height: 280px;
  overflow: hidden;
  background: #f3f4f6;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image img {
  transform: scale(1.1);
}

.product-info {
  padding: 24px;
}

.product-info h3 {
  margin: 0 0 12px 0;
  font-size: 1.3rem;
  color: #1f2937;
  font-weight: 600;
}

.price {
  font-size: 1.6rem;
  font-weight: 700;
  color: #10b981;
  margin: 12px 0 20px 0;
}

.btn-add-cart {
  width: 100%;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  padding: 14px;
  font-size: 1rem;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-add-cart:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 35px;
  border-radius: 16px;
  max-width: 450px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
}

.modal-content h3 {
  margin: 0 0 20px 0;
  color: #1f2937;
  font-size: 1.6rem;
  font-weight: 700;
}

.product-name {
  font-size: 1.2rem;
  font-weight: 600;
  color: #1f2937;
  margin: 10px 0;
}

.product-price {
  font-size: 1.4rem;
  color: #10b981;
  font-weight: 700;
  margin-bottom: 25px;
}

.qty-control {
  margin-bottom: 30px;
}

.qty-control label {
  display: block;
  margin-bottom: 12px;
  font-weight: 600;
  color: #1f2937;
  font-size: 1.05rem;
}

.qty-buttons {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-qty {
  width: 45px;
  height: 45px;
  border: 2px solid #10b981;
  background: white;
  color: #10b981;
  font-size: 1.5rem;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 700;
}

.btn-qty:hover {
  background: #10b981;
  color: white;
}

.qty-input {
  flex: 1;
  height: 45px;
  text-align: center;
  font-size: 1.2rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  padding: 0 10px;
  font-weight: 600;
}

.modal-actions {
  display: flex;
  gap: 12px;
}

.btn-cancel, .btn-confirm {
  flex: 1;
  padding: 14px;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-cancel {
  background: #f3f4f6;
  color: #6b7280;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-confirm {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.btn-confirm:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

@media (max-width: 768px) {
  .products-grid {
    grid-template-columns: 1fr;
  }
  
  .header-content {
    flex-direction: column;
    gap: 15px;
  }
}
</style>