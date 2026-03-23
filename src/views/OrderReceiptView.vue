<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-md-6">
        <!-- Проверка авторизации -->
        <div v-if="!isAuthenticated" class="text-center py-5">
          <i class="bi bi-shield-lock display-1" style="color: #FC703C;"></i>
          <h3 class="mt-3" style="color: #5D0703;">Требуется авторизация</h3>
          <p class="text-muted">Для просмотра чека необходимо войти в систему</p>
          <router-link to="/login" class="btn mt-3" style="background-color: #FC703C; color: white;">
            <i class="bi bi-box-arrow-in-right"></i> Войти
          </router-link>
        </div>

        <!-- Загрузка -->
        <div v-else-if="loading" class="text-center py-5">
          <div class="spinner-border" style="color: #FC703C;" role="status">
            <span class="visually-hidden">Загрузка...</span>
          </div>
        </div>
        
        <!-- Чек -->
        <div v-else-if="order">
          <div class="mb-3">
            <router-link to="/profile" class="btn btn-sm" style="background-color: #5D0703; color: white;">
              <i class="bi bi-arrow-left"></i> Назад в профиль
            </router-link>
          </div>
          
          <OrderReceipt
            :order-id="order.orderId"
            :order-date="order.orderDate"
            :items="orderItems"
            :subtotal="subtotal"
            :tax="tax"
            :delivery-fee="deliveryFee"
            :total="order.totalAmount || total"
            :payment-method="paymentMethodName"
            :customer-name="order.customerName"
            :customer-phone="order.customerPhone"
          />
        </div>
        
        <!-- Заказ не найден -->
        <div v-else class="text-center py-5">
          <i class="bi bi-exclamation-triangle display-1" style="color: #FC703C;"></i>
          <h3 class="mt-3" style="color: #5D0703;">Заказ не найден</h3>
          <p class="text-muted">Возможно, он был удален или у вас нет доступа</p>
          <router-link to="/profile" class="btn mt-3" style="background-color: #FC703C; color: white;">
            В профиль
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import OrderReceipt from '../components/OrderReceipt.vue';
import { orderService } from '../services/orderService';
import { useCustomerStore } from '../stores/customer';

export default {
  name: 'OrderReceiptView',
  components: { OrderReceipt },
  data() {
    return {
      order: null,
      loading: true
    }
  },
  computed: {
    customerStore() {
      return useCustomerStore();
    },
    isAuthenticated() {
      return this.customerStore.isAuthenticated;
    },
    orderId() {
      return this.$route.params.id;
    },
    orderItems() {
      if (!this.order) return [];
      if (this.order.orderDetails) {
        return this.order.orderDetails.map(detail => ({
          name: detail.itemName || 'Блюдо',
          quantity: detail.quantity || 1,
          price: detail.price || 0
        }));
      }
      return [];
    },
    subtotal() {
      return this.orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    tax() {
      return this.subtotal * 0.1;
    },
    deliveryFee() {
      return this.order?.orderType === 'Доставка' ? 5.99 : 0;
    },
    total() {
      return this.subtotal + this.tax + this.deliveryFee;
    },
    paymentMethodName() {
      if (!this.order) return 'Наличные';
      if (this.order.paymentMethod) return this.order.paymentMethod;
      if (this.order.paymentMethodId === 2) return 'Карта онлайн';
      if (this.order.paymentMethodId === 3) return 'Карта при получении';
      return 'Наличные';
    }
  },
  async created() {
    // Проверяем авторизацию
    if (!this.isAuthenticated) {
      this.loading = false;
      return;
    }
    
    await this.loadOrder();
  },
  methods: {
    async loadOrder() {
      try {
        const orderId = this.orderId;
        if (!orderId) return;
        
        const orderData = await orderService.getOrderById(orderId);
        
        // Проверяем, принадлежит ли заказ текущему пользователю
        if (orderData && orderData.customerId === this.customerStore.currentCustomer?.customerId) {
          this.order = orderData;
        } else {
          console.error('Order does not belong to current user');
          this.order = null;
        }
      } catch (error) {
        console.error('Error loading order:', error);
        this.order = null;
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>