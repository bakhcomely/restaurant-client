<template>
  <div class="container py-5">
    <h1 class="text-center mb-5" style="color: #5D0703;">Бронирование стола</h1>
    
    <div class="row justify-content-center">
      <div class="col-md-8">
        <div class="card shadow">
          <div class="card-body p-4">
            <!-- Если пользователь не авторизован -->
            <div v-if="!isAuthenticated" class="text-center py-4">
              <i class="bi bi-person-lock display-1" style="color: #FC703C;"></i>
              <h4 class="mt-3" style="color: #5D0703;">Необходима авторизация</h4>
              <p class="text-muted">Чтобы забронировать стол, пожалуйста, войдите в систему</p>
              <router-link to="/login" class="btn btn-lg" style="background-color: #FC703C; color: white;">
                <i class="bi bi-box-arrow-in-right"></i> Войти
              </router-link>
            </div>

            <!-- Форма бронирования для авторизованных пользователей -->
            <div v-else>
              <form @submit.prevent="checkAvailability">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label" style="color: #5D0703;">Дата</label>
                    <input 
                      type="date" 
                      class="form-control" 
                      v-model="reservation.date"
                      :min="minDate"
                      required
                      style="border-color: #FC703C;"
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label" style="color: #5D0703;">Время</label>
                    <input 
                      type="time" 
                      class="form-control" 
                      v-model="reservation.time"
                      required
                      style="border-color: #FC703C;"
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label" style="color: #5D0703;">Количество гостей</label>
                    <input 
                      type="number" 
                      class="form-control" 
                      v-model="reservation.guests"
                      min="1"
                      max="20"
                      required
                      style="border-color: #FC703C;"
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label" style="color: #5D0703;">Ваше имя</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="userName"
                      disabled
                      style="background-color: #F4F3E6;"
                    >
                  </div>
                </div>
                
                <button 
                  type="submit" 
                  class="btn w-100 mt-4" 
                  :disabled="loading"
                  style="background-color: #FC703C; color: white;"
                >
                  <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                  <span v-else><i class="bi bi-search"></i> Проверить доступные столы</span>
                </button>
              </form>
              
              <!-- Доступные столы -->
              <div v-if="availableTables.length > 0" class="mt-4">
                <h5 style="color: #5D0703;">Доступные столы:</h5>
                <div class="row g-3 mt-2">
                  <div 
                    v-for="table in availableTables" 
                    :key="table.tableId"
                    class="col-md-4"
                  >
                    <div 
                      class="card table-card"
                      :class="{ 'selected': selectedTable === table.tableId }"
                      @click="selectedTable = table.tableId"
                      :style="selectedTable === table.tableId ? { borderColor: '#FC703C', borderWidth: '2px' } : {}"
                    >
                      <div class="card-body text-center">
                        <i class="bi bi-table display-4" style="color: #5D0703;"></i>
                        <h6 class="card-title mt-2" style="color: #5D0703;">Стол №{{ table.tableNumber }}</h6>
                        <p class="card-text">
                          <i class="bi bi-people" style="color: #FC703C;"></i> {{ table.capacity }} чел.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <button 
                  v-if="selectedTable"
                  class="btn w-100 mt-4"
                  @click="bookTable"
                  :disabled="booking"
                  style="background-color: #5D0703; color: white;"
                >
                  <span v-if="booking" class="spinner-border spinner-border-sm me-2"></span>
                  <span v-else><i class="bi bi-calendar-check"></i> Забронировать стол</span>
                </button>
              </div>
              
              <!-- Нет доступных столов -->
              <div v-else-if="searched && !loading" class="alert mt-4" style="background-color: #FFA175; color: #5D0703; border: none;">
                <i class="bi bi-exclamation-triangle"></i>
                На выбранное время нет свободных столов. Пожалуйста, выберите другое время.
              </div>

              <!-- Сообщение об ошибке -->
              <div v-if="errorMessage" class="alert mt-4" style="background-color: #ffe6e6; color: #5D0703; border: none;">
                <i class="bi bi-x-circle"></i> {{ errorMessage }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { tableService } from '../services/tableService';
import { reservationService } from '../services/reservationService';
import { useCustomerStore } from '../stores/customer';

export default {
  name: 'ReservationsView',
  data() {
    return {
      reservation: {
        date: new Date().toISOString().split('T')[0],
        time: '19:00',
        guests: 2
      },
      loading: false,
      booking: false,
      searched: false,
      availableTables: [],
      selectedTable: null,
      errorMessage: ''
    }
  },
  computed: {
    minDate() {
      const today = new Date();
      return today.toISOString().split('T')[0];
    },
    isAuthenticated() {
      const customerStore = useCustomerStore();
      return customerStore.isAuthenticated;
    },
    userName() {
      const customerStore = useCustomerStore();
      return customerStore.currentCustomer?.fullName || '';
    }
  },
  methods: {
    async checkAvailability() {
      this.loading = true;
      this.searched = true;
      this.selectedTable = null;
      this.errorMessage = '';
      
      try {
        this.availableTables = await tableService.getAvailableTables(
          this.reservation.date,
          this.reservation.time,
          this.reservation.guests
        );
        
        if (this.availableTables.length === 0) {
          this.errorMessage = 'На выбранное время нет свободных столов';
        }
      } catch (error) {
        console.error('Error checking availability:', error);
        this.errorMessage = 'Ошибка при проверке доступности столов';
      } finally {
        this.loading = false;
      }
    },
    
    async bookTable() {
      if (!this.selectedTable) return;
      
      this.booking = true;
      this.errorMessage = '';
      
      try {
        const customerStore = useCustomerStore();
        
        const reservationData = {
          customerId: customerStore.currentCustomer.customerId,
          tableId: this.selectedTable,
          reservationDate: this.reservation.date,
          reservationTime: this.reservation.time + ':00',
          numberOfPeople: this.reservation.guests
        };
        
        console.log('Booking table with data:', reservationData);
        const result = await reservationService.createReservation(reservationData);
        
        alert(`✅ Стол успешно забронирован! Номер брони: ${result.reservationId}`);
        
        // Сброс формы
        this.selectedTable = null;
        this.availableTables = [];
        this.searched = false;
        
      } catch (error) {
        console.error('Error booking table:', error);
        this.errorMessage = 'Ошибка при бронировании стола. Пожалуйста, попробуйте позже.';
      } finally {
        this.booking = false;
      }
    }
  }
}
</script>

<style scoped>
.table-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  border: 1px solid #F4F3E6;
}

.table-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(252, 112, 60, 0.2);
}

.table-card.selected {
  background-color: #FFF1E6;
}

.form-control:focus {
  border-color: #FC703C;
  box-shadow: 0 0 0 0.2rem rgba(252, 112, 60, 0.25);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>