import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useCustomerStore } from '../stores/customer'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue')
    },
    {
      path: '/menu',
      name: 'menu',
      component: () => import('../views/MenuView.vue')
    },
    {
      path: '/cart',
      name: 'cart',
      component: () => import('../views/CartView.vue')
    },
    {
      path: '/tables',
      name: 'tables',
      component: () => import('../views/TablesView.vue')
    },
    {
      path: '/reservations',
      name: 'reservations',
      component: () => import('../views/ReservationsView.vue')
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue')
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/ProfileView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/orders',
      name: 'orders',
      component: () => import('../views/ProfileView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/order-confirmation/:id',
      name: 'order-confirmation',
      component: () => import('../views/OrderConfirmationView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/order-receipt/:id',
      name: 'order-receipt',
      component: () => import('../views/OrderReceiptView.vue'),
      meta: { requiresAuth: true }  // ✅ Добавляем требование авторизации
    },
    {
      path: '/api-test',
      name: 'api-test',
      component: () => import('../components/ApiTest.vue')
    }
  ]
})

// Guard для проверки авторизации
router.beforeEach(async (to, from, next) => {
  const customerStore = useCustomerStore();
  
  // Загружаем данные клиента при первом переходе
  if (!customerStore.currentCustomer && localStorage.getItem('customerId')) {
    await customerStore.loadCustomerFromStorage();
  }
  
  // Проверяем требует ли маршрут авторизации
  if (to.meta.requiresAuth && !customerStore.isAuthenticated) {
    next({ path: '/login', query: { redirect: to.fullPath } });
  } else {
    next();
  }
});

export default router