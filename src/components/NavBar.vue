<template>
  <nav class="navbar navbar-expand-lg navbar-dark fixed-top" style="background-color: #5D0703;">
    <div class="container">
      <router-link class="navbar-brand" to="/">
        <i class="bi bi-cup-hot-fill" style="color: #FC703C;"></i> Ресторан
      </router-link>
      
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
        <span class="navbar-toggler-icon"></span>
      </button>
      
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav me-auto">
          <li class="nav-item">
            <router-link class="nav-link" to="/">Главная</router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/menu">Меню</router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/tables">Столы</router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/reservations">Бронирование</router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/about">О нас</router-link>
          </li>
        </ul>
        
        <div class="d-flex align-items-center">
          <router-link to="/cart" class="btn me-2 position-relative" style="background-color: #FC703C; color: white;">
            <i class="bi bi-cart"></i> Корзина
            <span v-if="cartTotalItems > 0" class="position-absolute top-0 start-100 translate-middle badge rounded-pill" style="background-color: #5D0703;">
              {{ cartTotalItems }}
            </span>
          </router-link>
          
          <div v-if="customerStore.isAuthenticated" class="dropdown">
            <button class="btn dropdown-toggle" style="background-color: #FFA175; color: #5D0703;" type="button" data-bs-toggle="dropdown">
              <i class="bi bi-person-circle"></i> {{ customerStore.currentCustomer?.fullName || 'Профиль' }}
            </button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li><router-link class="dropdown-item" to="/profile"><i class="bi bi-person"></i> Личный кабинет</router-link></li>
              <li><router-link class="dropdown-item" to="/orders"><i class="bi bi-box"></i> Мои заказы</router-link></li>
              <li><hr class="dropdown-divider"></li>
              <li><a class="dropdown-item" href="#" @click.prevent="logout"><i class="bi bi-box-arrow-right"></i> Выйти</a></li>
            </ul>
          </div>
          
          <router-link v-else to="/login" class="btn" style="background-color: #FFA175; color: #5D0703;">
            <i class="bi bi-box-arrow-in-right"></i> Войти
          </router-link>
        </div>
      </div>
    </div>
    
    <!-- УДАЛИТЕ ЭТО, ЕСЛИ ЕСТЬ -->
    <!-- <OrderReceipt />  ЭТО НУЖНО УДАЛИТЬ -->
  </nav>
</template>

<script>
import { computed } from 'vue';
import { useCustomerStore } from '../stores/customer';
import { useCartStore } from '../stores/cart';
// import OrderReceipt from './OrderReceipt.vue';  // ЭТО НУЖНО УДАЛИТЬ

export default {
  name: 'NavBar',
  // components: { OrderReceipt },  // ЭТО НУЖНО УДАЛИТЬ
  setup() {
    const customerStore = useCustomerStore();
    const cartStore = useCartStore();
    
    const cartTotalItems = computed(() => cartStore.totalItems);
    
    const logout = () => {
      customerStore.logout();
      window.location.href = '/';
    };
    
    return {
      customerStore,
      cartTotalItems,
      logout
    };
  }
}
</script>

<style scoped>
.navbar {
  padding: 1rem 0;
  box-shadow: 0 2px 4px rgba(93, 7, 3, 0.3);
}

.navbar-brand {
  font-size: 1.5rem;
  font-weight: bold;
}

.nav-link {
  transition: color 0.3s ease;
}

.nav-link:hover {
  color: #FC703C !important;
}

.router-link-active {
  color: #FC703C !important;
  font-weight: 500;
}

.badge {
  font-size: 0.7rem;
  padding: 0.25rem 0.5rem;
}
</style>