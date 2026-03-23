<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-md-8">
        <div class="card shadow text-center">
          <div class="card-body p-5">
            <div class="mb-4">
              <i class="bi bi-check-circle-fill display-1" style="color: #FC703C;"></i>
            </div>
            
            <h2 class="mb-3" style="color: #5D0703;">Заказ успешно оформлен!</h2>
            <p class="lead mb-4">Номер вашего заказа: <strong style="color: #FC703C;">#{{ order?.orderId || orderId }}</strong></p>
            
            <div v-if="loading" class="text-center">
              <div class="spinner-border" style="color: #FC703C;" role="status">
                <span class="visually-hidden">Загрузка...</span>
              </div>
            </div>
            
            <div v-else class="text-start mb-4">
              <!-- Краткая информация о заказе -->
              <h5 style="color: #5D0703;">Детали заказа:</h5>
              <p>Дата: {{ formatDateTime(order.orderDate) }}</p>
              <p>Сумма: <span style="color: #FC703C;">{{ formatPrice(order.totalAmount) }} ₽</span></p>
              
              <!-- Кнопка для просмотра полного чека -->
              <div class="text-center mt-4">
                <router-link :to="`/order-receipt/${order.orderId}`" class="btn btn-lg me-2" style="background-color: #5D0703; color: white;">
                  <i class="bi bi-receipt"></i> Посмотреть чек
                </router-link>
                <button class="btn btn-lg" style="background-color: #FC703C; color: white;" @click="printReceipt">
                  <i class="bi bi-printer"></i> Распечатать чек
                </button>
              </div>
            </div>
            
            <div class="d-grid gap-2 d-md-flex justify-content-md-center mt-4">
              <router-link to="/menu" class="btn btn-lg" style="background-color: #FC703C; color: white;">
                <i class="bi bi-menu-button-wide"></i> Продолжить покупки
              </router-link>
              <router-link to="/profile" class="btn btn-lg" style="background-color: #5D0703; color: white;">
                <i class="bi bi-person"></i> Мои заказы
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { orderService } from '../services/orderService';

export default {
  name: 'OrderConfirmationView',
  data() {
    return {
      order: null,
      loading: true
    }
  },
  computed: {
    orderId() {
      return this.$route.params.id;
    }
  },
  async created() {
    try {
      this.order = await orderService.getOrderById(this.orderId);
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      this.loading = false;
    }
  },
  methods: {
    formatDateTime(date) {
      if (!date) return '';
      return new Date(date).toLocaleString('ru-RU');
    },
    formatPrice(price) {
      return price?.toFixed(2) || '0.00';
    },
    printReceipt() {
      // Открываем страницу чека в новом окне для печати
      const receiptUrl = `/order-receipt/${this.orderId}`;
      window.open(receiptUrl, '_blank');
    }
  }
}
</script>