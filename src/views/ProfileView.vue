<template>
  <div class="container py-5">
    <h1 class="text-center mb-5" style="color: #5D0703;">Личный кабинет</h1>
    
    <div v-if="!customerStore.isAuthenticated" class="text-center py-5">
      <i class="bi bi-person-lock display-1" style="color: #FC703C;"></i>
      <h3 class="mt-3" style="color: #5D0703;">Необходима авторизация</h3>
      <p class="text-muted">Пожалуйста, войдите в систему для доступа к личному кабинету</p>
      <router-link to="/login" class="btn btn-lg mt-3" style="background-color: #FC703C; color: white;">
        <i class="bi bi-box-arrow-in-right"></i> Войти
      </router-link>
    </div>
    
    <div v-else class="row">
      <!-- Левая колонка - Информация о пользователе -->
      <div class="col-md-4">
        <div class="card mb-4">
          <div class="card-body text-center">
            <div class="profile-avatar mb-3">
              <i class="bi bi-person-circle display-1" style="color: #FC703C;"></i>
            </div>
            <h4 style="color: #5D0703;">{{ customerStore.currentCustomer?.fullName }}</h4>
            
            <div class="text-start mt-4">
              <p>
                <i class="bi bi-telephone" style="color: #FC703C; width: 25px;"></i>
                <strong style="color: #5D0703;">Телефон:</strong>
                <span class="float-end">{{ formatPhone(customerStore.currentCustomer?.phone) }}</span>
              </p>
              <p>
                <i class="bi bi-geo-alt" style="color: #FC703C; width: 25px;"></i>
                <strong style="color: #5D0703;">Адрес:</strong>
                <span class="float-end">{{ customerStore.currentCustomer?.address || 'Не указан' }}</span>
              </p>
              <p>
                <i class="bi bi-calendar" style="color: #FC703C; width: 25px;"></i>
                <strong style="color: #5D0703;">Клиент с:</strong>
                <span class="float-end">{{ formatDate(customerStore.currentCustomer?.registrationDate) }}</span>
              </p>
            </div>
            
            <hr>
            
            <div class="d-grid gap-2">
              <button class="btn w-100" style="background-color: #FFA175; color: #5D0703;" @click="showEditProfile = true">
                <i class="bi bi-pencil"></i> Редактировать профиль
              </button>
              <button class="btn w-100" style="background-color: #5D0703; color: white;" @click="logout">
                <i class="bi bi-box-arrow-right"></i> Выйти
              </button>
            </div>
          </div>
        </div>
        
        <!-- Статистика -->
        <div class="card">
          <div class="card-body">
            <h5 style="color: #5D0703;">Статистика</h5>
            <div class="row text-center mt-3">
              <div class="col-6">
                <h3 style="color: #FC703C;">{{ orders.length }}</h3>
                <p style="color: #5D0703;">Заказов</p>
              </div>
              <div class="col-6">
                <h3 style="color: #FC703C;">{{ reservations.length }}</h3>
                <p style="color: #5D0703;">Броней</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Правая колонка - Вкладки -->
      <div class="col-md-8">
        <!-- Навигация по вкладкам -->
        <ul class="nav nav-tabs mb-4">
          <li class="nav-item">
            <a 
              class="nav-link" 
              :class="{ active: activeTab === 'orders' }" 
              href="#" 
              @click.prevent="activeTab = 'orders'"
              :style="activeTab === 'orders' ? { backgroundColor: '#FC703C', color: 'white' } : { color: '#5D0703' }"
            >
              <i class="bi bi-box"></i> Мои заказы
            </a>
          </li>
          <li class="nav-item">
            <a 
              class="nav-link" 
              :class="{ active: activeTab === 'reservations' }" 
              href="#" 
              @click.prevent="activeTab = 'reservations'"
              :style="activeTab === 'reservations' ? { backgroundColor: '#FC703C', color: 'white' } : { color: '#5D0703' }"
            >
              <i class="bi bi-calendar-check"></i> Мои брони
            </a>
          </li>
          <li class="nav-item">
            <a 
              class="nav-link" 
              :class="{ active: activeTab === 'security' }" 
              href="#" 
              @click.prevent="activeTab = 'security'"
              :style="activeTab === 'security' ? { backgroundColor: '#FC703C', color: 'white' } : { color: '#5D0703' }"
            >
              <i class="bi bi-shield-lock"></i> Безопасность
            </a>
          </li>
        </ul>
        
        <!-- Вкладка ЗАКАЗЫ -->
        <div v-if="activeTab === 'orders'">
          <div v-if="ordersLoading" class="text-center py-4">
            <div class="spinner-border" style="color: #FC703C;" role="status">
              <span class="visually-hidden">Загрузка...</span>
            </div>
          </div>
          
          <div v-else-if="orders.length === 0" class="text-center py-5">
            <i class="bi bi-box display-1" style="color: #FC703C;"></i>
            <h5 class="mt-3" style="color: #5D0703;">У вас пока нет заказов</h5>
            <p class="text-muted">Закажите что-нибудь из нашего меню</p>
            <router-link to="/menu" class="btn mt-3" style="background-color: #FC703C; color: white;">
              <i class="bi bi-menu-button-wide"></i> Перейти в меню
            </router-link>
          </div>
          
          <div v-else class="row g-4">
            <div v-for="order in orders" :key="order.orderId" class="col-12">
              <div class="card">
                <div class="card-header d-flex justify-content-between align-items-center" style="background-color: #F4F3E6;">
                  <div>
                    <strong style="color: #5D0703;">Заказ #{{ order.orderId }}</strong>
                    <span class="ms-3 text-muted">{{ formatDateTime(order.orderDate) }}</span>
                  </div>
                  <span class="badge" :style="getOrderStatusStyle(order.orderStatus)">
                    {{ order.orderStatus || 'Новый' }}
                  </span>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="col-md-8">
                      <h6 style="color: #5D0703;">Состав заказа:</h6>
                      <ul class="list-unstyled">
                        <li v-for="item in order.orderDetails" :key="item.detailId" class="mb-2">
                          {{ item.itemName }} x {{ item.quantity }} - 
                          <span style="color: #FC703C;">{{ formatPrice(item.price * item.quantity) }} ₽</span>
                        </li>
                      </ul>
                    </div>
                    <div class="col-md-4 text-end">
                      <h5 style="color: #5D0703;">Итого: {{ formatPrice(order.totalAmount) }} ₽</h5>
                      <p class="mb-1">
                        <small>Оплата: {{ order.paymentMethod || 'Наличными' }}</small>
                      </p>
                      <p v-if="order.delivery" class="mb-1">
                        <small>Доставка: {{ order.delivery.status || 'Ожидает' }}</small>
                      </p>
                      <button 
                        v-if="order.orderStatus === 'Новый'"
                        class="btn btn-sm mt-2"
                        style="background-color: #5D0703; color: white;"
                        @click="cancelOrder(order.orderId)"
                      >
                        <i class="bi bi-x-circle"></i> Отменить заказ
                      </button>
                      
                      <button 
                        v-else-if="order.orderStatus === 'Доставлен'"
                        class="btn btn-sm mt-2"
                        style="background-color: #28a745; color: white;"
                        @click="repeatOrder(order)"
                      >
                      
                        <i class="bi bi-arrow-repeat"></i> Повторить заказ
                      </button>
<button 
  class="btn btn-sm me-2"
  style="background-color: #FC703C; color: white;"
  @click="viewReceipt(order.orderId)"
>
  <i class="bi bi-receipt"></i> Чек
</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Вкладка БРОНИ -->
        <div v-if="activeTab === 'reservations'">
          <div v-if="reservationsLoading" class="text-center py-4">
            <div class="spinner-border" style="color: #FC703C;" role="status">
              <span class="visually-hidden">Загрузка...</span>
            </div>
          </div>
          
          <div v-else-if="reservations.length === 0" class="text-center py-5">
            <i class="bi bi-calendar-x display-1" style="color: #FC703C;"></i>
            <h5 class="mt-3" style="color: #5D0703;">У вас пока нет броней</h5>
            <p class="text-muted">Забронируйте столик в нашем ресторане</p>
            <router-link to="/tables" class="btn mt-3" style="background-color: #FC703C; color: white;">
              <i class="bi bi-table"></i> Выбрать стол
            </router-link>
          </div>
          
          <div v-else class="row g-4">
            <div v-for="reservation in reservations" :key="reservation.reservationId" class="col-12">
              <div class="card">
                <div class="card-body">
                  <div class="row align-items-center">
                    <div class="col-md-2">
                      <h5 class="mb-0" style="color: #5D0703;">{{ reservation.reservationDate }}</h5>
                      <small class="text-muted">{{ reservation.reservationTime }}</small>
                    </div>
                    <div class="col-md-2">
                      <span class="badge" style="background-color: #FFA175; color: #5D0703;">
                        Стол №{{ reservation.tableNumber || '—' }}
                      </span>
                    </div>
                    <div class="col-md-2">
                      <i class="bi bi-people" style="color: #FC703C;"></i>
                      {{ reservation.numberOfPeople || 2 }} чел.
                    </div>
                    <div class="col-md-3">
                      <span class="badge" :style="getReservationStatusStyle(reservation.status)">
                        {{ reservation.status || 'Подтвержден' }}
                      </span>
                    </div>
                    <div class="col-md-3 text-end">
                      <button 
                        v-if="reservation.status !== 'Отменен'"
                        class="btn btn-sm"
                        style="background-color: #5D0703; color: white;"
                        @click="cancelReservation(reservation.reservationId)"
                      >
                        <i class="bi bi-x-circle"></i> Отменить
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Вкладка БЕЗОПАСНОСТЬ -->
        <div v-if="activeTab === 'security'" class="card">
          <div class="card-header" style="background-color: #5D0703; color: white;">
            <h5 class="mb-0">Смена пароля</h5>
          </div>
          <div class="card-body">
            <form @submit.prevent="changePassword">
              <div class="mb-3">
                <label class="form-label" style="color: #5D0703;">Текущий пароль</label>
                <div class="input-group">
                  <input 
                    :type="showCurrentPassword ? 'text' : 'password'" 
                    class="form-control" 
                    v-model="passwordForm.currentPassword"
                    required
                    style="border-color: #FC703C;"
                  >
                  <button 
                    class="btn btn-outline-secondary" 
                    type="button"
                    @click="showCurrentPassword = !showCurrentPassword"
                    style="border-color: #FC703C;"
                  >
                    <i :class="showCurrentPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>
              
              <div class="mb-3">
                <label class="form-label" style="color: #5D0703;">Новый пароль</label>
                <div class="input-group">
                  <input 
                    :type="showNewPassword ? 'text' : 'password'" 
                    class="form-control" 
                    v-model="passwordForm.newPassword"
                    required
                    minlength="6"
                    style="border-color: #FC703C;"
                  >
                  <button 
                    class="btn btn-outline-secondary" 
                    type="button"
                    @click="showNewPassword = !showNewPassword"
                    style="border-color: #FC703C;"
                  >
                    <i :class="showNewPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
                <small class="text-muted">Минимум 6 символов</small>
              </div>
              
              <div class="mb-3">
                <label class="form-label" style="color: #5D0703;">Подтверждение пароля</label>
                <div class="input-group">
                  <input 
                    :type="showConfirmPassword ? 'text' : 'password'" 
                    class="form-control" 
                    v-model="passwordForm.confirmPassword"
                    required
                    style="border-color: #FC703C;"
                  >
                  <button 
                    class="btn btn-outline-secondary" 
                    type="button"
                    @click="showConfirmPassword = !showConfirmPassword"
                    style="border-color: #FC703C;"
                  >
                    <i :class="showConfirmPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>
              
              <div v-if="passwordMessage" class="alert" :class="passwordMessageType" role="alert">
                <i :class="passwordMessageIcon"></i> {{ passwordMessage }}
              </div>
              
              <button 
                type="submit" 
                class="btn w-100" 
                style="background-color: #FC703C; color: white;"
                :disabled="passwordLoading"
              >
                <span v-if="passwordLoading" class="spinner-border spinner-border-sm me-2"></span>
                <span v-else><i class="bi bi-shield-lock"></i> Сменить пароль</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Модальное окно редактирования профиля -->
    <div v-if="showEditProfile" class="modal show d-block" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header" style="background-color: #5D0703; color: white;">
            <h5 class="modal-title">Редактирование профиля</h5>
            <button type="button" class="btn-close btn-close-white" @click="showEditProfile = false"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="updateProfile">
              <div class="mb-3">
                <label class="form-label" style="color: #5D0703;">Имя</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="editForm.fullName" 
                  required
                  style="border-color: #FC703C;"
                >
              </div>
              
              <div class="mb-3">
                <label class="form-label" style="color: #5D0703;">Телефон</label>
                <input 
                  type="tel" 
                  class="form-control" 
                  v-model="editForm.phone" 
                  required
                  style="border-color: #FC703C;"
                  @input="onPhoneInput"
                >
                <small class="text-muted">Формат: +7 (XXX) XXX-XX-XX</small>
              </div>
              
              <div class="mb-3">
                <label class="form-label" style="color: #5D0703;">Адрес</label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="editForm.address" 
                  required
                  style="border-color: #FC703C;"
                >
              </div>
              
              <div v-if="profileMessage" class="alert" :class="profileMessageType" role="alert">
                <i :class="profileMessageIcon"></i> {{ profileMessage }}
              </div>
              
              <button type="submit" class="btn w-100" :disabled="profileLoading" style="background-color: #FC703C; color: white;">
                <span v-if="profileLoading" class="spinner-border spinner-border-sm me-2"></span>
                <span v-else><i class="bi bi-save"></i> Сохранить изменения</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showEditProfile" class="modal-backdrop fade show"></div>
  </div>
</template>

<script>
import { useCustomerStore } from '../stores/customer';
import { orderService } from '../services/orderService';
import { reservationService } from '../services/reservationService';
import { customerService } from '../services/customerService';

export default {
  name: 'ProfileView',
  data() {
    return {
      customerStore: useCustomerStore(),
      activeTab: 'orders',
      
      // Заказы и брони
      orders: [],
      reservations: [],
      ordersLoading: true,
      reservationsLoading: true,
      
      // Редактирование профиля
      showEditProfile: false,
      profileLoading: false,
      profileMessage: '',
      profileMessageType: '',
      profileMessageIcon: '',
      editForm: {
        fullName: '',
        phone: '',
        address: ''
      },
      
      // Смена пароля
      passwordForm: {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      passwordLoading: false,
      passwordMessage: '',
      passwordMessageType: '',
      passwordMessageIcon: '',
      showCurrentPassword: false,
      showNewPassword: false,
      showConfirmPassword: false
    }
  },
  
  async created() {
    if (this.customerStore.isAuthenticated) {
      await this.loadData();
      this.initEditForm();
    }
  },
  
  methods: {
    // Инициализация формы редактирования
    initEditForm() {
      if (this.customerStore.currentCustomer) {
        this.editForm = {
          fullName: this.customerStore.currentCustomer.fullName || '',
          phone: this.formatPhoneForDisplay(this.customerStore.currentCustomer.phone || ''),
          address: this.customerStore.currentCustomer.address || ''
        };
      }
    },
    viewReceipt(orderId) {
  console.log('Navigating to receipt for order:', orderId);
  this.$router.push(`/order-receipt/${orderId}`);
},
    // Загрузка данных
    async loadData() {
      if (this.customerStore.currentCustomer) {
        const customerId = this.customerStore.currentCustomer.customerId;
        
        // Загружаем заказы
        try {
          this.orders = await orderService.getOrdersByCustomer(customerId);
        } catch (error) {
          console.error('Error loading orders:', error);
          this.orders = [];
        } finally {
          this.ordersLoading = false;
        }
        
        // Загружаем брони
        try {
          this.reservations = await reservationService.getReservationsByCustomer(customerId);
        } catch (error) {
          console.error('Error loading reservations:', error);
          this.reservations = [];
        } finally {
          this.reservationsLoading = false;
        }
      }
    },
    
    // Форматирование телефона для отображения
    formatPhone(phone) {
      if (!phone) return '—';
      return customerService.formatPhoneForDisplay(phone);
    },
    
    formatPhoneForDisplay(phone) {
      return customerService.formatPhoneForDisplay(phone);
    },
    
    onPhoneInput(event) {
      let value = event.target.value.replace(/\D/g, '');
      if (value.length > 0) {
        if (value.startsWith('8')) {
          value = '7' + value.substring(1);
        }
        if (value.startsWith('7')) {
          if (value.length > 1) {
            value = '+7 (' + value.substring(1, 4);
          }
          if (value.length >= 8) {
            value += ') ' + value.substring(4, 7);
          }
          if (value.length >= 12) {
            value += '-' + value.substring(7, 9);
          }
          if (value.length >= 15) {
            value += '-' + value.substring(9, 11);
          }
        }
      }
      this.editForm.phone = value;
    },
    
    formatDate(date) {
      if (!date) return '—';
      return new Date(date).toLocaleDateString('ru-RU');
    },
    
    formatDateTime(date) {
      if (!date) return '—';
      return new Date(date).toLocaleString('ru-RU');
    },
    
    formatPrice(price) {
      return price?.toFixed(2) || '0.00';
    },
    
    // Стили для статусов
    getOrderStatusStyle(status) {
      const styles = {
        'Новый': { backgroundColor: '#FC703C', color: 'white' },
        'Готовится': { backgroundColor: '#FFA175', color: '#5D0703' },
        'Доставляется': { backgroundColor: '#FFA175', color: '#5D0703' },
        'Доставлен': { backgroundColor: '#28a745', color: 'white' },
        'Отменен': { backgroundColor: '#dc3545', color: 'white' }
      };
      return styles[status] || { backgroundColor: '#F4F3E6', color: '#666' };
    },
    
    getReservationStatusStyle(status) {
      const styles = {
        'Новый': { backgroundColor: '#FC703C', color: 'white' },
        'Подтвержден': { backgroundColor: '#28a745', color: 'white' },
        'Отменен': { backgroundColor: '#dc3545', color: 'white' }
      };
      return styles[status] || { backgroundColor: '#FFA175', color: '#5D0703' };
    },
    
    // Действия с заказами
    async cancelOrder(orderId) {
      if (confirm('Вы уверены, что хотите отменить заказ?')) {
        try {
          await orderService.cancelOrder(orderId);
          alert('✅ Заказ отменен');
          await this.loadData();
        } catch (error) {
          console.error('Error cancelling order:', error);
          alert('❌ Ошибка при отмене заказа');
        }
      }
    },
    
    repeatOrder(order) {
      // Очищаем текущую корзину
      localStorage.removeItem('cart');
      
      // Добавляем товары из заказа в корзину
      if (order.orderDetails) {
        order.orderDetails.forEach(item => {
          const cartStore = useCustomerStore();
          for (let i = 0; i < item.quantity; i++) {
            cartStore.addToCart({
              itemId: item.itemId,
              name: item.itemName,
              price: item.price
            });
          }
        });
      }
      
      alert('✅ Товары добавлены в корзину');
      this.$router.push('/cart');
    },
    
    // Действия с бронями
    async cancelReservation(reservationId) {
      if (confirm('Вы уверены, что хотите отменить бронь?')) {
        try {
          await reservationService.cancelReservation(reservationId);
          alert('✅ Бронь отменена');
          await this.loadData();
        } catch (error) {
          console.error('Error cancelling reservation:', error);
          alert('❌ Ошибка при отмене брони');
        }
      }
    },
    
    // ✅ Обновление профиля (исправлено)
    async updateProfile() {
      this.profileLoading = true;
      this.profileMessage = '';
      
      try {
        // Валидация
        if (!this.editForm.fullName?.trim()) {
          this.showProfileMessage('Введите имя', 'alert-danger', 'bi bi-exclamation-triangle');
          return;
        }
        
        if (!this.editForm.phone) {
          this.showProfileMessage('Введите телефон', 'alert-danger', 'bi bi-exclamation-triangle');
          return;
        }
        
        if (!this.editForm.address?.trim()) {
          this.showProfileMessage('Введите адрес', 'alert-danger', 'bi bi-exclamation-triangle');
          return;
        }
        
        const result = await this.customerStore.updateProfile({
          fullName: this.editForm.fullName.trim(),
          phone: this.editForm.phone,
          address: this.editForm.address.trim()
        });
        
        if (result.success) {
          this.showProfileMessage('Профиль успешно обновлен', 'alert-success', 'bi bi-check-circle');
          setTimeout(() => {
            this.showEditProfile = false;
          }, 1500);
        } else {
          this.showProfileMessage(result.message, 'alert-danger', 'bi bi-exclamation-triangle');
        }
      } catch (error) {
        console.error('Error updating profile:', error);
        this.showProfileMessage('Ошибка при обновлении профиля', 'alert-danger', 'bi bi-exclamation-triangle');
      } finally {
        this.profileLoading = false;
      }
    },
    
    // ✅ Смена пароля
    async changePassword() {
      this.passwordLoading = true;
      this.passwordMessage = '';
      
      try {
        // Валидация
        if (!this.passwordForm.currentPassword) {
          this.showPasswordMessage('Введите текущий пароль', 'alert-danger', 'bi bi-exclamation-triangle');
          return;
        }
        
        if (!this.passwordForm.newPassword) {
          this.showPasswordMessage('Введите новый пароль', 'alert-danger', 'bi bi-exclamation-triangle');
          return;
        }
        
        if (this.passwordForm.newPassword.length < 6) {
          this.showPasswordMessage('Пароль должен быть минимум 6 символов', 'alert-danger', 'bi bi-exclamation-triangle');
          return;
        }
        
        if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
          this.showPasswordMessage('Пароли не совпадают', 'alert-danger', 'bi bi-exclamation-triangle');
          return;
        }
        
        const result = await this.customerStore.changePassword(
          this.passwordForm.currentPassword,
          this.passwordForm.newPassword
        );
        
        if (result.success) {
          this.showPasswordMessage('Пароль успешно изменен', 'alert-success', 'bi bi-check-circle');
          this.passwordForm = {
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          };
        } else {
          this.showPasswordMessage(result.message, 'alert-danger', 'bi bi-exclamation-triangle');
        }
      } catch (error) {
        console.error('Error changing password:', error);
        this.showPasswordMessage('Ошибка при смене пароля', 'alert-danger', 'bi bi-exclamation-triangle');
      } finally {
        this.passwordLoading = false;
      }
    },
    
    showProfileMessage(text, type, icon) {
      this.profileMessage = text;
      this.profileMessageType = type;
      this.profileMessageIcon = icon;
    },
    
    showPasswordMessage(text, type, icon) {
      this.passwordMessage = text;
      this.passwordMessageType = type;
      this.passwordMessageIcon = icon;
    },
    
    // Выход
    logout() {
      this.customerStore.logout();
      this.$router.push('/');
    }
  }
}
</script>

<style scoped>
.profile-avatar {
  width: 120px;
  height: 120px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #F4F3E6;
  border-radius: 50%;
  border: 3px solid #FC703C;
}

.nav-tabs {
  border-bottom: 2px solid #FC703C;
}

.nav-tabs .nav-link {
  border: none;
  padding: 12px 20px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.nav-tabs .nav-link:hover {
  background-color: #FFA175;
  color: #5D0703 !important;
}

.nav-tabs .nav-link.active {
  border: none;
}

.card {
  border: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
}

.card:hover {
  box-shadow: 0 8px 20px rgba(252, 112, 60, 0.15);
}

.btn {
  transition: all 0.3s ease;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(252, 112, 60, 0.3);
}

.modal {
  background-color: rgba(93, 7, 3, 0.5);
  backdrop-filter: blur(5px);
}

.modal-content {
  border: none;
  border-radius: 15px;
  overflow: hidden;
}

.badge {
  font-size: 0.85rem;
  padding: 5px 12px;
  border-radius: 20px;
}

.alert {
  border-radius: 8px;
  padding: 12px;
  border: none;
  animation: slideIn 0.3s ease;
}

.alert-success {
  background-color: #FFA175;
  color: #5D0703;
}

.alert-danger {
  background-color: #ffe6e6;
  color: #5D0703;
}

@keyframes slideIn {
  from {
    transform: translateY(-10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .nav-tabs .nav-link {
    padding: 8px 10px;
    font-size: 0.9rem;
  }
}
</style>