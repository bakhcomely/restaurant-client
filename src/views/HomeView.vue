<template>
  <div>
    <!-- Hero Section -->
    <section class="hero-section text-white text-center py-5" :style="{ background: 'linear-gradient(rgba(93, 7, 3, 0.8), rgba(252, 112, 60, 0.8)), url(https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80)' }">
      <div class="container py-5">
        <h1 class="display-3 fw-bold mb-4">Добро пожаловать в наш ресторан BEXINR</h1>
        <p class="lead mb-4">Изысканная кухня, уютная атмосфера и отличный сервис</p>
        <router-link to="/menu" class="btn btn-lg me-2" style="background-color: #FC703C; color: white; border: none;">
          <i class="bi bi-menu-button-wide"></i> Посмотреть меню
        </router-link>
        <router-link to="/reservations" class="btn btn-lg" style="background-color: #FFA175; color: #5D0703; border: none;">
          <i class="bi bi-calendar-check"></i> Забронировать стол
        </router-link>
      </div>
    </section>

    <!-- Features -->
    <section class="py-5" style="background-color: #F4F3E6;">
      <div class="container">
        <h2 class="text-center mb-5" style="color: #5D0703;">Почему выбирают нас</h2>
        <div class="row g-4">
          <div class="col-md-4" v-for="feature in features" :key="feature.title">
            <div class="card h-100 border-0 text-center">
              <div class="card-body">
                <i :class="feature.icon" class="display-1 mb-3" :style="{ color: '#FC703C' }"></i>
                <h5 class="card-title" style="color: #5D0703;">{{ feature.title }}</h5>
                <p class="card-text" style="color: #666666;">{{ feature.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Popular Dishes -->
    <section class="py-5" style="background-color: white;">
      <div class="container">
        <h2 class="text-center mb-5" style="color: #5D0703;">Популярные блюда</h2>
        <div class="row g-4">
          <div v-if="loading" class="text-center">
            <div class="spinner-border" style="color: #FC703C;" role="status">
              <span class="visually-hidden">Загрузка...</span>
            </div>
          </div>
          <div v-else v-for="dish in popularDishes" :key="dish.itemId" class="col-md-4">
            <div class="card h-100">
              <div class="card-body">
                <h5 class="card-title" style="color: #5D0703;">{{ dish.name }}</h5>
                <p class="card-text text-muted">{{ dish.description || 'Нет описания' }}</p>
                <div class="d-flex justify-content-between align-items-center">
                  <span class="h5" style="color: #FC703C;">{{ formatPrice(dish.price) }} ₽</span>
                  <button class="btn" style="background-color: #FC703C; color: white;" @click="addToCart(dish)">
                    <i class="bi bi-cart-plus"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { menuService } from '../services/menuService';
import { useCartStore } from '../stores/cart';

export default {
  name: 'HomeView',
  data() {
    return {
      features: [
        {
          icon: 'bi bi-cup-hot-fill',
          title: 'Изысканная кухня',
          description: 'Блюда от шеф-повара из свежих продуктов'
        },
        {
          icon: 'bi bi-truck',
          title: 'Бесплатная доставка',
          description: 'При заказе от 1500 ₽'
        },
        {
          icon: 'bi bi-star-fill',
          title: 'Особые предложения',
          description: 'Скидки и акции для постоянных клиентов'
        }
      ],
      popularDishes: [],
      loading: true
    }
  },
  async created() {
    try {
      const items = await menuService.getAllMenuItems();
      this.popularDishes = items.slice(0, 3);
    } catch (error) {
      console.error('Error loading popular dishes:', error);
    } finally {
      this.loading = false;
    }
  },
  methods: {
    formatPrice(price) {
      return price?.toFixed(2) || '0.00';
    },
    addToCart(dish) {
      const cartStore = useCartStore();
      cartStore.addToCart({
        itemId: dish.itemId,
        name: dish.name,
        price: dish.price
      });
      alert(`Добавлено в корзину: ${dish.name}`);
    }
  }
}
</script>