<template>
  <div class="container py-5">
    <h1 class="text-center mb-5" style="color: #5D0703;">Корзина</h1>
    
    <div v-if="cart.items.length === 0" class="text-center py-5">
      <i class="bi bi-cart-x display-1" style="color: #FC703C;"></i>
      <h3 class="mt-3" style="color: #5D0703;">Корзина пуста</h3>
      <p class="text-muted">Добавьте блюда из меню</p>
      <router-link to="/menu" class="btn btn-lg mt-3" style="background-color: #FC703C; color: white;">
        <i class="bi bi-arrow-left"></i> Перейти в меню
      </router-link>
    </div>
    
    <div v-else class="row">
      <div class="col-lg-8">
        <!-- Список товаров -->
        <div class="card mb-4">
          <div class="card-header" style="background-color: #5D0703; color: white;">
            <h5 class="mb-0">Ваш заказ</h5>
          </div>
          <div class="card-body">
            <div v-for="item in cart.items" :key="item.itemId" class="row align-items-center mb-3 pb-3 border-bottom">
              <div class="col-md-5">
                <h6 style="color: #5D0703;">{{ item.name }}</h6>
              </div>
              <div class="col-md-2">
                <span style="color: #FC703C;">{{ formatPrice(item.price) }} ₽</span>
              </div>
              <div class="col-md-3">
                <div class="input-group">
                  <button 
                    class="btn btn-sm" 
                    style="background-color: #FFA175; color: #5D0703;" 
                    @click="updateQuantity(item.itemId, item.quantity - 1)"
                  >
                    <i class="bi bi-dash"></i>
                  </button>
                  <input 
                    type="number" 
                    class="form-control form-control-sm text-center" 
                    :value="item.quantity"
                    @input="updateQuantity(item.itemId, parseInt($event.target.value))"
                    min="1"
                    style="border-color: #FC703C;"
                  >
                  <button 
                    class="btn btn-sm" 
                    style="background-color: #FC703C; color: white;" 
                    @click="updateQuantity(item.itemId, item.quantity + 1)"
                  >
                    <i class="bi bi-plus"></i>
                  </button>
                </div>
              </div>
              <div class="col-md-2 text-end">
                <span style="color: #5D0703; font-weight: bold;">{{ formatPrice(item.price * item.quantity) }} ₽</span>
                <button 
                  class="btn btn-link btn-sm text-danger ms-2" 
                  @click="removeItem(item.itemId)"
                  title="Удалить"
                >
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Детали заказа -->
        <div class="card mt-4">
          <div class="card-header" style="background-color: #5D0703; color: white;">
            <h5 class="mb-0">Детали заказа</h5>
          </div>
          <div class="card-body">
            <!-- Тип заказа -->
            <div class="mb-3">
              <label class="form-label" style="color: #5D0703;">Тип заказа</label>
              <div class="d-flex gap-3">
                <div class="form-check">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    name="orderType" 
                    id="orderInHall" 
                    value="inHall"
                    v-model="orderType"
                    checked
                  >
                  <label class="form-check-label" for="orderInHall">
                    <i class="bi bi-building"></i> В зале
                  </label>
                </div>
                <div class="form-check">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    name="orderType" 
                    id="orderDelivery" 
                    value="delivery"
                    v-model="orderType"
                  >
                  <label class="form-check-label" for="orderDelivery">
                    <i class="bi bi-truck"></i> Доставка
                  </label>
                </div>
              </div>
            </div>
            
            <!-- Адрес доставки (показывается только для доставки) -->
            <div v-if="orderType === 'delivery'" class="mb-3">
              <label class="form-label" style="color: #5D0703;">Адрес доставки</label>
              <div class="input-group">
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="deliveryAddress"
                  :placeholder="customerAddress || 'Введите адрес доставки'"
                  required
                  style="border-color: #FC703C;"
                >
                <button 
                  v-if="customerAddress"
                  class="btn btn-outline-secondary" 
                  type="button"
                  @click="deliveryAddress = customerAddress"
                  title="Использовать адрес из профиля"
                  style="border-color: #FC703C;"
                >
                  <i class="bi bi-person"></i>
                </button>
              </div>
              <small class="text-muted">Если адрес не указан в профиле, вы можете ввести его вручную</small>
            </div>
            
            <!-- Способ оплаты -->
            <div class="mb-3">
              <label class="form-label" style="color: #5D0703;">Способ оплаты</label>
              <div class="payment-methods">
                <div class="form-check mb-2">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    name="paymentMethod" 
                    id="paymentCash" 
                    value="Наличные"
                    v-model="paymentMethod"
                    checked
                  >
                  <label class="form-check-label" for="paymentCash">
                    <i class="bi bi-cash"></i> Наличные (при получении)
                  </label>
                </div>
                <div class="form-check mb-2">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    name="paymentMethod" 
                    id="paymentCard" 
                    value="Карта онлайн"
                    v-model="paymentMethod"
                  >
                  <label class="form-check-label" for="paymentCard">
                    <i class="bi bi-credit-card"></i> Банковская карта (онлайн)
                  </label>
                </div>
                <div class="form-check mb-2">
                  <input 
                    class="form-check-input" 
                    type="radio" 
                    name="paymentMethod" 
                    id="paymentCardOnDelivery" 
                    value="Карта при получении"
                    v-model="paymentMethod"
                  >
                  <label class="form-check-label" for="paymentCardOnDelivery">
                    <i class="bi bi-credit-card-2-front"></i> Карта при получении
                  </label>
                </div>
              </div>
            </div>
            
            <!-- Краткая информация о заказе (таблица) -->
            <table class="table table-sm">
              <tbody>
                <tr>
                  <td><strong>Тип заказа:</strong></td>
                  <td>{{ orderType === 'delivery' ? '🚚 Доставка' : '🏠 В зале' }}</td>
                </tr>
                <tr v-if="orderType === 'delivery'">
                  <td><strong>Адрес доставки:</strong></td>
                  <td>{{ deliveryAddress || 'Не указан' }}</td>
                </tr>
                <tr>
                  <td><strong>Способ оплаты:</strong></td>
                  <td>
                    <span v-if="paymentMethod === 'Наличные'">💵 Наличные</span>
                    <span v-else-if="paymentMethod === 'Карта онлайн'">💳 Карта онлайн</span>
                    <span v-else-if="paymentMethod === 'Карта при получении'">💳 Карта при получении</span>
                  </td>
                </tr>
                <tr>
                  <td><strong>Количество позиций:</strong></td>
                  <td>{{ cart.totalItems }}</td>
                </tr>
              </tbody>
            </table>
            
            <!-- Комментарий к заказу -->
            <div class="mt-3">
              <label class="form-label" style="color: #5D0703;">Комментарий к заказу</label>
              <textarea 
                class="form-control" 
                rows="2"
                v-model="cart.specialInstructions"
                placeholder="Например: без лука, острее, позвонить за 10 минут"
                style="border-color: #FC703C;"
              ></textarea>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Правая колонка - Итог -->
      <div class="col-lg-4">
        <div class="card sticky-top" style="top: 100px;">
          <div class="card-header" style="background-color: #5D0703; color: white;">
            <h5 class="mb-0">Сумма заказа</h5>
          </div>
          <div class="card-body">
            <div class="d-flex justify-content-between mb-2">
              <span>Подытог:</span>
              <span style="color: #FC703C;">{{ formatPrice(cart.subtotal) }} ₽</span>
            </div>
            <div class="d-flex justify-content-between mb-2">
              <span>НДС (10%):</span>
              <span style="color: #FC703C;">{{ formatPrice(cart.tax) }} ₽</span>
            </div>
            <div class="d-flex justify-content-between mb-2" v-if="orderType === 'delivery'">
              <span>Доставка:</span>
              <span style="color: #FC703C;">{{ formatPrice(cart.deliveryFee) }} ₽</span>
            </div>
            <hr>
            <div class="d-flex justify-content-between mb-3">
              <strong>ИТОГО:</strong>
              <strong class="h4" style="color: #5D0703;">{{ formatPrice(cart.total) }} ₽</strong>
            </div>
            
            <button 
              class="btn w-100 btn-lg mb-2" 
              style="background-color: #FC703C; color: white;" 
              @click="checkout" 
              :disabled="checkoutLoading || !isValidOrder"
            >
              <span v-if="checkoutLoading" class="spinner-border spinner-border-sm me-2"></span>
              <span v-else><i class="bi bi-check2-circle"></i> Оформить заказ</span>
            </button>
            <button 
              class="btn w-100" 
              style="background-color: #F4F3E6; color: #5D0703;" 
              @click="clearCart"
            >
              <i class="bi bi-trash"></i> Очистить корзину
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useCartStore } from '../stores/cart';
import { useCustomerStore } from '../stores/customer';
import { orderService } from '../services/orderService';

export default {
  name: 'CartView',
  data() {
    return {
      orderType: 'inHall',
      paymentMethod: 'Наличные',
      deliveryAddress: '',
      checkoutLoading: false
    }
  },
  computed: {
    cart() {
      return useCartStore();
    },
    customerStore() {
      return useCustomerStore();
    },
    customerAddress() {
      return this.customerStore.currentCustomer?.address || '';
    },
    isValidOrder() {
      if (this.cart.items.length === 0) return false;
      if (this.orderType === 'delivery' && !this.deliveryAddress) return false;
      return true;
    }
  },
  created() {
    // Загружаем корзину из localStorage
    this.cart.loadCart();
    
    // Загружаем адрес из профиля если есть
    if (this.customerAddress) {
      this.deliveryAddress = this.customerAddress;
    }
  },
  methods: {
    formatPrice(price) {
      return price?.toFixed(2) || '0.00';
    },
    
    updateQuantity(itemId, quantity) {
      if (quantity > 0) {
        this.cart.updateQuantity(itemId, quantity);
      }
    },
    
    removeItem(itemId) {
      this.cart.removeFromCart(itemId);
    },
    
    clearCart() {
      if (confirm('Очистить корзину?')) {
        this.cart.clearCart();
      }
    },
    
    async checkout() {
      if (!this.customerStore.isAuthenticated) {
        this.$router.push('/login?redirect=cart');
        return;
      }
      
      // Проверяем адрес для доставки
      if (this.orderType === 'delivery' && !this.deliveryAddress) {
        alert('Пожалуйста, укажите адрес доставки');
        return;
      }
      
      this.checkoutLoading = true;
      
      try {
        // Определяем тип заказа (1 - в зале, 2 - доставка)
        const orderTypeId = this.orderType === 'delivery' ? 2 : 1;
        
        // Определяем ID метода оплаты
        let paymentMethodId = 1; // Наличные
        if (this.paymentMethod === 'Карта онлайн') paymentMethodId = 2;
        if (this.paymentMethod === 'Карта при получении') paymentMethodId = 3;
        
        const orderData = {
          customerId: this.customerStore.currentCustomer.customerId,
          orderTypeId: orderTypeId,
          paymentMethodId: paymentMethodId,
          comment: this.cart.specialInstructions,
          orderDetails: this.cart.items.map(item => ({
            itemId: item.itemId,
            quantity: item.quantity
          }))
        };
        
        // Добавляем данные для доставки
        if (this.orderType === 'delivery') {
          orderData.delivery = {
            deliveryAddress: this.deliveryAddress,
            expectedDeliveryTime: new Date(Date.now() + 60 * 60 * 1000).toISOString()
          };
        }
        
        console.log('Sending order:', orderData);
        
        const order = await orderService.createOrder(orderData);
        this.cart.clearCart();
        this.$router.push(`/order-confirmation/${order.orderId}`);
      } catch (error) {
        console.error('Checkout error:', error);
        alert('Ошибка при оформлении заказа. Попробуйте позже.');
      } finally {
        this.checkoutLoading = false;
      }
    }
  }
}
</script>

<style scoped>
.payment-methods {
  background-color: #F9F9F9;
  padding: 15px;
  border-radius: 8px;
  border: 1px solid #FC703C;
}

.form-check-input:checked {
  background-color: #FC703C;
  border-color: #FC703C;
}

.form-check-input:focus {
  border-color: #FC703C;
  box-shadow: 0 0 0 0.2rem rgba(252, 112, 60, 0.25);
}

.card {
  border: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.card-header {
  border-bottom: none;
}

.btn {
  transition: all 0.3s ease;
}

.btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(252, 112, 60, 0.3);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.input-group .btn {
  border: 2px solid #F4F3E6;
  background-color: white;
}

.input-group .btn:hover {
  background-color: #FC703C;
  color: white !important;
  transform: none;
}

.sticky-top {
  position: sticky;
  top: 100px;
  z-index: 100;
}

.table td {
  padding: 8px 0;
  border: none;
}

.border-bottom {
  border-bottom: 1px solid #F4F3E6 !important;
}

@media (max-width: 768px) {
  .sticky-top {
    position: static;
  }
}
</style>