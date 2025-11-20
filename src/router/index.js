import { createRouter, createWebHistory } from 'vue-router'
import MainPage from '../Product/Mainpage.vue'
import CartPage from '../Product/CartPage.vue'
import CheckoutPage from '../Product/CheckoutPage.vue'
import HistoryOrder from '../History/TransactionHistory.vue'

const routes = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: MainPage
  },
  {
    path: '/cart',
    name: 'Cart',
    component: CartPage
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: CheckoutPage
  },
  {
    path: '/historyOrder',
    name: 'History',
    component: HistoryOrder
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router