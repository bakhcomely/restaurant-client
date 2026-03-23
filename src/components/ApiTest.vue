<template>
  <div class="container mt-5">
    <div class="card shadow">
      <div class="card-header" style="background-color: #5D0703; color: white;">
        <h3 class="mb-0">Тест подключения к API</h3>
      </div>
      <div class="card-body">
        <div class="alert" :class="statusClass" v-if="statusMessage" 
             :style="statusClass === 'alert-success' ? { backgroundColor: '#FFA175', color: '#5D0703', border: 'none' } : 
                      statusClass === 'alert-danger' ? { backgroundColor: '#ffe6e6', color: '#5D0703', border: 'none' } :
                      { backgroundColor: '#F4F3E6', color: '#5D0703', border: 'none' }">
          {{ statusMessage }}
        </div>
        
        <div class="mb-3">
          <p><strong style="color: #5D0703;">URL API:</strong> <span style="color: #FC703C;">https://localhost:7076/api</span></p>
          <p><strong style="color: #5D0703;">Тестовый эндпоинт:</strong> <span style="color: #FC703C;">/Customers</span></p>
        </div>
        
        <button class="btn" @click="testConnection" :disabled="loading"
                style="background-color: #FC703C; color: white;">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          <span v-else><i class="bi bi-plug me-2"></i>Проверить подключение</span>
        </button>
        
        <div v-if="customers.length > 0" class="mt-4">
          <h4 style="color: #5D0703;">Клиенты из базы данных:</h4>
          <div class="table-responsive">
            <table class="table table-striped table-hover">
              <thead style="background-color: #5D0703; color: white;">
                <tr>
                  <th>ID</th>
                  <th>ФИО</th>
                  <th>Телефон</th>
                  <th>Адрес</th>
                  <th>Дата регистрации</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="customer in customers" :key="customer.customerId">
                  <td>{{ customer.customerId }}</td>
                  <td>{{ customer.fullName }}</td>
                  <td>{{ customer.phone }}</td>
                  <td>{{ customer.address }}</td>
                  <td>{{ formatDate(customer.registrationDate) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <div v-if="error" class="alert mt-4" style="background-color: #ffe6e6; color: #5D0703; border: none;">
          <h5>Ошибка:</h5>
          <pre class="mb-0">{{ error }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'ApiTest',
  data() {
    return {
      loading: false,
      statusMessage: '',
      statusClass: '',
      customers: [],
      error: null
    }
  },
  methods: {
    formatDate(date) {
      if (!date) return '—';
      return new Date(date).toLocaleDateString('ru-RU');
    },
    
    async testConnection() {
      this.loading = true;
      this.statusMessage = 'Проверка подключения...';
      this.statusClass = 'alert-info';
      this.error = null;
      
      try {
        const response = await axios.get('https://localhost:7076/api/Customers');
        this.customers = response.data;
        this.statusMessage = `✅ Подключение успешно! Получено ${response.data.length} клиентов`;
        this.statusClass = 'alert-success';
      } catch (err) {
        console.error('API Error:', err);
        this.error = err.message || 'Неизвестная ошибка';
        this.statusMessage = '❌ Ошибка подключения к API';
        this.statusClass = 'alert-danger';
      } finally {
        this.loading = false;
      }
    }
  }
}
</script>

<style scoped>
pre {
  background: #F4F3E6;
  padding: 10px;
  border-radius: 5px;
  white-space: pre-wrap;
  color: #5D0703;
}
</style>