<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axiosInstance from '../lib/axios'

// State
const email = ref("");
const results = ref([]);
const loading = ref(false);
const error = ref(null);
const searched = ref(false);

// Router
const router = useRouter();

// Fungsi pencarian
async function search() {
  if (!email.value) return;

  loading.value = true;
  error.value = null;
  searched.value = true;

  try {
    const res = await axiosInstance.get(
      `/api/order/history?email=${encodeURIComponent(email.value)}`
    );

    results.value = res.data;
  } catch (e) {
    error.value = e.response?.data?.message || e.message || "Terjadi kesalahan";
  } finally {
    loading.value = false;
  }
}

// Helper untuk format
function formatNumber(n) {
  return new Intl.NumberFormat("id-ID").format(n);
}

function formatDate(d) {
  return new Date(d).toLocaleString("id-ID");
}

function getStatusText(status) {
  const statuses = {
    0: 'Pending',
    1: 'Settlement',
    2: 'Success',
    3: 'Expire',
    4: 'Cancel',
    5: 'Deny'
  };
  return statuses[status] || 'Unknown';
}

function getStatusColor(status) {
  const colors = {
    0: '#f59e0b',  // orange - pending
    1: '#3b82f6',  // blue - settlement
    2: '#10b981',  // green - success
    3: '#6b7280',  // gray - expire
    4: '#ef4444',  // red - cancel
    5: '#dc2626'   // dark red - deny
  };
  return colors[status] || '#6b7280';
}

// Fungsi back
function goBack() {
  router.push("/home");
}
</script>

<template>
  <div class="page-container">
    <!-- Header -->
    <header class="header">
      <div class="header-content">
        <button @click="goBack" class="btn-back">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Kembali
        </button>
        <h1 class="page-title">History Transaksi</h1>
      </div>
    </header>

    <main class="main-content">
      <!-- Search Box -->
      <div class="search-container">
        <div class="search-box">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input 
            v-model="email"
            @keyup.enter="search"
            type="email" 
            placeholder="Masukkan Email anda..."
            class="search-input"
          />
          <button @click="search" class="btn-search" :disabled="loading">
            {{ loading ? 'Searching...' : 'Search' }}
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Searching for your transactions...</p>
      </div>

      <!-- Error State -->
      <div v-if="error && !loading" class="error-state">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <p>{{ error }}</p>
      </div>

      <!-- Results -->
      <div v-if="results.length > 0 && !loading" class="results-container">
        <div class="results-header">
          <h2>Search Results</h2>
          <span class="results-count">{{ results.length }} transaction(s) found</span>
        </div>

        <div class="history-list">
          <div v-for="item in results" :key="item.orderId" class="history-card">
            <div class="card-header">
              <div class="order-id">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
                <span class="order-id-text">{{ item.orderId }}</span>
              </div>
              <div class="status-badge" :style="{ background: getStatusColor(item.status) }">
                {{ getStatusText(item.status) }}
              </div>
            </div>

            <div class="card-body">
              <div class="info-row">
                <div class="info-item">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  <div>
                    <span class="info-label">Customer Name</span>
                    <span class="info-value">{{ item.nama }}</span>
                  </div>
                </div>

                <div class="info-item">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                    <line x1="1" y1="10" x2="23" y2="10"></line>
                  </svg>
                  <div>
                    <span class="info-label">Total Amount</span>
                    <span class="info-value price">Rp {{ formatNumber(item.total) }}</span>
                  </div>
                </div>
              </div>

              <div class="info-item">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <div>
                  <span class="info-label">Transaction Date</span>
                  <span class="info-value">{{ formatDate(item.createdAt) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="results.length === 0 && searched && !loading && !error" class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <h3>No Transactions Found</h3>
        <p>We couldn't find any transactions for this email address.</p>
      </div>

      <!-- Initial State -->
      <div v-if="!searched && !loading" class="initial-state">
        <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="11" cy="11" r="8"></circle>
          <path d="m21 21-4.35-4.35"></path>
        </svg>
        <h3>Search Your Transaction History</h3>
        <p>Enter your email address to view your past orders</p>
      </div>
    </main>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.page-container {
  min-height: 100vh;
  background: #f3f4f6;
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

.page-title {
  font-size: 1.8rem;
  color: #1f2937;
  font-weight: 700;
}

/* Main Content */
.main-content {
  max-width: 1000px;
  margin: 0 auto;
  padding: 40px 20px;
}

/* Search Container */
.search-container {
  margin-bottom: 40px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 12px;
  background: white;
  padding: 12px 20px;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.search-icon {
  color: #6b7280;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 1.05rem;
  padding: 8px 0;
  color: #1f2937;
}

.search-input::placeholder {
  color: #9ca3af;
}

.btn-search {
  padding: 12px 28px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  font-size: 1rem;
}

.btn-search:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

.btn-search:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* States */
.loading-state, .error-state, .empty-state, .initial-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.loading-state p, .error-state p, .empty-state p, .initial-state p {
  margin-top: 15px;
  color: #6b7280;
  font-size: 1.1rem;
}

.empty-state h3, .initial-state h3 {
  margin-top: 20px;
  color: #1f2937;
  font-size: 1.5rem;
}

.error-state {
  background: #fee2e2;
  color: #991b1b;
}

.error-state svg {
  color: #dc2626;
}

/* Spinner */
.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f4f6;
  border-top-color: #10b981;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Results */
.results-container {
  background: white;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f3f4f6;
}

.results-header h2 {
  font-size: 1.6rem;
  color: #1f2937;
  font-weight: 700;
}

.results-count {
  background: #10b981;
  color: white;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
}

/* History Cards */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.history-card {
  border: 2px solid #f3f4f6;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.history-card:hover {
  border-color: #10b981;
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.2);
  transform: translateY(-2px);
}

.card-header {
  background: #f9fafb;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.order-id {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6b7280;
  font-size: 0.9rem;
}

.order-id-text {
  font-family: monospace;
  font-weight: 500;
}

.status-badge {
  padding: 6px 16px;
  border-radius: 20px;
  color: white;
  font-weight: 600;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.card-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.info-item svg {
  color: #10b981;
  flex-shrink: 0;
  margin-top: 2px;
}

.info-item > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 0.85rem;
  color: #6b7280;
  font-weight: 500;
}

.info-value {
  font-size: 1.05rem;
  color: #1f2937;
  font-weight: 600;
}

.info-value.price {
  color: #10b981;
  font-size: 1.2rem;
}

@media (max-width: 768px) {
  .search-box {
    flex-wrap: wrap;
  }
  
  .search-input {
    width: 100%;
  }
  
  .btn-search {
    width: 100%;
  }
  
  .results-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .info-row {
    grid-template-columns: 1fr;
  }
}
</style>