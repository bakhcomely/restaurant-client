<template>
  <div class="container py-5">
    <h1 class="text-center mb-5" style="color: #5D0703;">Наши столы</h1>
    
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border" style="color: #FC703C;" role="status">
        <span class="visually-hidden">Загрузка...</span>
      </div>
    </div>
    
    <div v-else class="row g-4">
      <div v-for="table in tables" :key="table.tableId" class="col-md-3">
        <div class="card h-100">
          <div class="card-body">
            <h5 class="card-title" style="color: #5D0703;">Стол №{{ table.tableNumber }}</h5>
            <p class="card-text">
              <i class="bi bi-people" style="color: #FC703C;"></i>
              Вместимость: {{ table.capacity }} чел.
            </p>
            <p class="card-text">
              <span class="badge" :style="getStatusStyle(table.status)">
                {{ table.status }}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { tableService } from '../services/tableService';

export default {
  name: 'TablesView',
  data() {
    return {
      tables: [],
      loading: true
    }
  },
  async created() {
    await this.loadTables();
  },
  methods: {
    async loadTables() {
      try {
        this.tables = await tableService.getAllTables();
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
    }
  }
}
</script>