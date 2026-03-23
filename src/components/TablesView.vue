<template>
  <div class="container py-5">
    <h1 class="text-center mb-5" style="color: #5D0703;">Наши столы</h1>
    
    <!-- Статистика -->
    <div class="row mb-4">
      <div class="col-md-3" v-for="stat in stats" :key="stat.label">
        <div class="card text-center">
          <div class="card-body">
            <h3 style="color: #FC703C;">{{ stat.value }}</h3>
            <p style="color: #5D0703;">{{ stat.label }}</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Фильтры -->
    <div class="row mb-4">
      <div class="col-md-4">
        <select class="form-select" v-model="filterStatus" style="border-color: #FC703C;">
          <option value="all">Все столы</option>
          <option value="Свободен">Свободные</option>
          <option value="Занят">Занятые</option>
          <option value="Забронирован">Забронированные</option>
        </select>
      </div>
      <div class="col-md-4">
        <select class="form-select" v-model="filterCapacity" style="border-color: #FC703C;">
          <option value="all">Любая вместимость</option>
          <option value="2">2 человека</option>
          <option value="4">4 человека</option>
          <option value="6">6 человек</option>
          <option value="8">8 человек</option>
          <option value="10">10+ человек</option>
        </select>
      </div>
      <div class="col-md-4">
        <button class="btn w-100" style="background-color: #FC703C; color: white;" @click="resetFilters">
          <i class="bi bi-arrow-repeat"></i> Сбросить фильтры
        </button>
      </div>
    </div>
    
    <!-- Таблица столов -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border" style="color: #FC703C;" role="status">
        <span class="visually-hidden">Загрузка...</span>
      </div>
    </div>
    
    <div v-else class="row g-4">
      <div v-for="table in filteredTables" :key="table.tableId" class="col-md-3">
        <div class="card h-100" :class="{ 'vip-table': table.isVip }">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <h5 class="card-title" style="color: #5D0703;">
                Стол №{{ table.tableNumber }}
                <span v-if="table.isVip" class="badge ms-2" style="background-color: #FFA175; color: #5D0703;">VIP</span>
              </h5>
              <span class="badge" :style="getStatusStyle(table.status)">
                {{ table.status }}
              </span>
            </div>
            
            <p class="card-text">
              <i class="bi bi-people" style="color: #FC703C;"></i>
              Вместимость: {{ table.capacity }} чел.
            </p>
            
            <div class="mt-3">
              <button 
                v-if="table.status === 'Свободен'"
                class="btn btn-sm w-100" 
                style="background-color: #5D0703; color: white;"
                @click="bookTable(table)"
              >
                <i class="bi bi-calendar-check"></i> Забронировать
              </button>
              <button 
                v-else
                class="btn btn-sm w-100" 
                disabled
                style="background-color: #F4F3E6; color: #666;"
              >
                <i class="bi bi-clock"></i> {{ getStatusAction(table.status) }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Модальное окно бронирования -->
    <div v-if="showBookingModal" class="modal show d-block" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header" style="background-color: #5D0703; color: white;">
            <h5 class="modal-title">Бронирование стола №{{ selectedTable?.tableNumber }}</h5>
            <button type="button" class="btn-close btn-close-white" @click="showBookingModal = false"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="confirmBooking">
              <div class="mb-3">
                <label class="form-label" style="color: #5D0703;">Дата</label>
                <input 
                  type="date" 
                  class="form-control" 
                  v-model="bookingForm.date"
                  :min="minDate"
                  required
                  style="border-color: #FC703C;"
                >
              </div>
              
              <div class="mb-3">
                <label class="form-label" style="color: #5D0703;">Время</label>
                <select class="form-select" v-model="bookingForm.time" required style="border-color: #FC703C;">
                  <option value="12:00">12:00</option>
                  <option value="14:00">14:00</option>
                  <option value="16:00">16:00</option>
                  <option value="18:00">18:00</option>
                  <option value="20:00">20:00</option>
                  <option value="22:00">22:00</option>
                </select>
              </div>
              
              <div class="mb-3">
                <label class="form-label" style="color: #5D0703;">Количество гостей</label>
                <input 
                  type="number" 
                  class="form-control" 
                  v-model="bookingForm.guests"
                  :max="selectedTable?.capacity"
                  min="1"
                  required
                  style="border-color: #FC703C;"
                >
                <small class="text-muted">Максимум {{ selectedTable?.capacity }} человек</small>
              </div>
              
              <div class="mb-3">
                <label class="form-label" style="color: #5D0703;">Ваши пожелания</label>
                <textarea 
                  class="form-control" 
                  v-model="bookingForm.notes"
                  rows="3"
                  placeholder="Особые пожелания..."
                  style="border-color: #FC703C;"
                ></textarea>
              </div>
              
              <button 
                type="submit" 
                class="btn w-100" 
                :disabled="bookingLoading"
                style="background-color: #FC703C; color: white;"
              >
                <span v-if="bookingLoading" class="spinner-border spinner-border-sm me-2"></span>
                <span v-else><i class="bi bi-check-circle"></i> Подтвердить бронь</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showBookingModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script>
import { tableService } from '../services/tableService';
import { useCustomerStore } from '../stores/customer';

export default {
  name: 'TablesView',
  data() {
    return {
      tables: [],
      loading: true,
      filterStatus: 'all',
      filterCapacity: 'all',
      showBookingModal: false,
      selectedTable: null,
      bookingLoading: false,
      bookingForm: {
        date: new Date().toISOString().split('T')[0],
        time: '18:00',
        guests: 2,
        notes: ''
      }
    }
  },
  
  computed: {
    customerStore() {
      return useCustomerStore();
    },
    
    filteredTables() {
      let filtered = this.tables;
      
      if (this.filterStatus !== 'all') {
        filtered = filtered.filter(t => t.status === this.filterStatus);
      }
      
      if (this.filterCapacity !== 'all') {
        const capacity = parseInt(this.filterCapacity);
        filtered = filtered.filter(t => t.capacity >= capacity);
      }
      
      return filtered;
    },
    
    stats() {
      return [
        { label: 'Всего столов', value: this.tables.length },
        { label: 'Свободно', value: this.tables.filter(t => t.status === 'Свободен').length },
        { label: 'Занято', value: this.tables.filter(t => t.status === 'Занят').length },
        { label: 'VIP столы', value: this.tables.filter(t => t.isVip).length }
      ];
    },
    
    minDate() {
      return new Date().toISOString().split('T')[0];
    }
  },
  
  async created() {
    await this.loadTables();
  },
  
  methods: {
    async loadTables() {
      this.loading = true;
      try {
        this.tables = await tableService.getAllTables();
        console.log('Tables loaded:', this.tables);
      } catch (error) {
        console.error('Error loading tables:', error);
      } finally {
        this.loading = false;
      }
    },
    
    getStatusStyle(status) {
      const styles = {
        'Свободен': { backgroundColor: '#28a745', color: 'white' },
        'Занят': { backgroundColor: '#dc3545', color: 'white' },
        'Забронирован': { backgroundColor: '#FFA175', color: '#5D0703' }
      };
      return styles[status] || { backgroundColor: '#F4F3E6', color: '#666' };
    },
    
    getStatusAction(status) {
      const actions = {
        'Занят': 'Сейчас занят',
        'Забронирован': 'Уже забронирован'
      };
      return actions[status] || status;
    },
    
    resetFilters() {
      this.filterStatus = 'all';
      this.filterCapacity = 'all';
    },
    
    bookTable(table) {
      if (!this.customerStore.isAuthenticated) {
        if (confirm('Для бронирования необходимо войти в систему. Перейти на страницу входа?')) {
          this.$router.push('/login?redirect=tables');
        }
        return;
      }
      
      this.selectedTable = table;
      this.bookingForm.guests = Math.min(2, table.capacity);
      this.showBookingModal = true;
    },
    
    async confirmBooking() {
      this.bookingLoading = true;
      
      try {
        const reservationData = {
          customerId: this.customerStore.currentCustomer.customerId,
          tableId: this.selectedTable.tableId,
          reservationDate: this.bookingForm.date,
          reservationTime: this.bookingForm.time + ':00',
          numberOfPeople: this.bookingForm.guests,
          notes: this.bookingForm.notes
        };
        
        const result = await tableService.createReservation(reservationData);
        
        alert(`✅ Стол успешно забронирован! Номер брони: ${result.reservationId}`);
        
        this.showBookingModal = false;
        await this.loadTables(); // Перезагружаем список столов
        
      } catch (error) {
        console.error('Error booking table:', error);
        alert('❌ Ошибка при бронировании. Попробуйте позже.');
      } finally {
        this.bookingLoading = false;
      }
    }
  }
}
</script>

<style scoped>
.vip-table {
  border: 2px solid gold;
  position: relative;
}

.vip-table::before {
  content: '👑';
  position: absolute;
  top: -10px;
  right: -10px;
  background: gold;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2);
}

.card {
  transition: all 0.3s ease;
  border: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(252, 112, 60, 0.15);
}

.form-select, .form-control {
  border-radius: 8px;
  padding: 10px;
}

.form-select:focus, .form-control:focus {
  border-color: #FC703C;
  box-shadow: 0 0 0 0.2rem rgba(252, 112, 60, 0.25);
}

.modal {
  background-color: rgba(0,0,0,0.5);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>