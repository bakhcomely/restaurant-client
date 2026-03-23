import api from './api';

// Временное хранилище столов (пока API не готово)
const mockTables = [
  // Малые столы (2-4 человека)
  { tableId: 1, tableNumber: 1, capacity: 2, status: 'Свободен' },
  { tableId: 2, tableNumber: 2, capacity: 2, status: 'Свободен' },
  { tableId: 3, tableNumber: 3, capacity: 2, status: 'Свободен' },
  { tableId: 4, tableNumber: 4, capacity: 4, status: 'Свободен' },
  { tableId: 5, tableNumber: 5, capacity: 4, status: 'Занят' },
  { tableId: 6, tableNumber: 6, capacity: 4, status: 'Свободен' },
  { tableId: 7, tableNumber: 7, capacity: 4, status: 'Свободен' },
  
  // Средние столы (6 человек)
  { tableId: 8, tableNumber: 8, capacity: 6, status: 'Свободен' },
  { tableId: 9, tableNumber: 9, capacity: 6, status: 'Забронирован' },
  { tableId: 10, tableNumber: 10, capacity: 6, status: 'Свободен' },
  { tableId: 11, tableNumber: 11, capacity: 6, status: 'Свободен' },
  { tableId: 12, tableNumber: 12, capacity: 6, status: 'Занят' },
  
  // Большие столы (8-10 человек)
  { tableId: 13, tableNumber: 13, capacity: 8, status: 'Свободен' },
  { tableId: 14, tableNumber: 14, capacity: 8, status: 'Свободен' },
  { tableId: 15, tableNumber: 15, capacity: 8, status: 'Забронирован' },
  { tableId: 16, tableNumber: 16, capacity: 8, status: 'Свободен' },
  
  // VIP столы (10-12 человек)
  { tableId: 17, tableNumber: 17, capacity: 10, status: 'Свободен', isVip: true },
  { tableId: 18, tableNumber: 18, capacity: 10, status: 'Свободен', isVip: true },
  { tableId: 19, tableNumber: 19, capacity: 12, status: 'Забронирован', isVip: true },
  { tableId: 20, tableNumber: 20, capacity: 12, status: 'Свободен', isVip: true }
];

// Временное хранилище броней
let mockReservations = [];

export const tableService = {
  async getAllTables() {
    try {
      // Пробуем получить с API
      const response = await api.get('/Tables');
      return response.data;
    } catch (error) {
      console.log('Using mock tables data');
      // Если API не доступно, возвращаем мок-данные
      return mockTables;
    }
  },

  async getTableById(id) {
    try {
      const response = await api.get(`/Tables/${id}`);
      return response.data;
    } catch (error) {
      console.log(`Using mock data for table ${id}`);
      return mockTables.find(t => t.tableId === id);
    }
  },

  async getAvailableTables(date, time, people) {
    try {
      // Пробуем получить с API
      const response = await api.get('/Tables/available', {
        params: { date, time, people }
      });
      return response.data;
    } catch (error) {
      console.log('Calculating available tables from mock data');
      
      // Фильтруем столы по вместимости
      let available = mockTables.filter(table => 
        table.capacity >= people && table.status === 'Свободен'
      );
      
      // Проверяем брони на выбранное время
      const busyTableIds = mockReservations
        .filter(r => r.date === date && r.time === time)
        .map(r => r.tableId);
      
      available = available.filter(table => !busyTableIds.includes(table.tableId));
      
      return available;
    }
  },

  async updateTableStatus(id, status) {
    try {
      const response = await api.patch(`/Tables/${id}/status`, status, {
        headers: { 'Content-Type': 'application/json' }
      });
      return response.data;
    } catch (error) {
      console.log(`Updating mock table ${id} status to ${status}`);
      const table = mockTables.find(t => t.tableId === id);
      if (table) {
        table.status = status;
      }
      return table;
    }
  },

  // Методы для работы с бронями (временные)
  async createReservation(reservationData) {
    try {
      // Пробуем отправить на API
      const response = await api.post('/Reservations', reservationData);
      return response.data;
    } catch (error) {
      console.log('Creating mock reservation');
      
      const newReservation = {
        reservationId: mockReservations.length + 1,
        ...reservationData,
        status: 'Подтвержден',
        createdAt: new Date().toISOString()
      };
      
      mockReservations.push(newReservation);
      
      // Обновляем статус стола
      const table = mockTables.find(t => t.tableId === reservationData.tableId);
      if (table) {
        table.status = 'Забронирован';
      }
      
      return newReservation;
    }
  },

  async getReservationsByCustomer(customerId) {
    try {
      const response = await api.get(`/Reservations/customer/${customerId}`);
      return response.data;
    } catch (error) {
      console.log(`Getting mock reservations for customer ${customerId}`);
      return mockReservations.filter(r => r.customerId === customerId);
    }
  },

  async cancelReservation(id) {
    try {
      await api.post(`/Reservations/${id}/cancel`);
    } catch (error) {
      console.log(`Cancelling mock reservation ${id}`);
      const index = mockReservations.findIndex(r => r.reservationId === id);
      if (index !== -1) {
        const reservation = mockReservations[index];
        
        // Освобождаем стол
        const table = mockTables.find(t => t.tableId === reservation.tableId);
        if (table) {
          table.status = 'Свободен';
        }
        
        mockReservations.splice(index, 1);
      }
    }
  },

  async checkAvailability(tableId, date, time) {
    try {
      const response = await api.get('/Reservations/checkavailability', {
        params: { tableId, date, time }
      });
      return response.data;
    } catch (error) {
      console.log('Checking mock availability');
      const existingReservation = mockReservations.find(r => 
        r.tableId === tableId && r.date === date && r.time === time
      );
      return !existingReservation;
    }
  },

  // Дополнительные методы для работы со столами
  async getTablesByCapacity(minCapacity, maxCapacity = null) {
    const tables = await this.getAllTables();
    return tables.filter(table => 
      table.capacity >= minCapacity && 
      (maxCapacity ? table.capacity <= maxCapacity : true)
    );
  },

  async getVipTables() {
    const tables = await this.getAllTables();
    return tables.filter(table => table.isVip);
  },

  async getTablesByStatus(status) {
    const tables = await this.getAllTables();
    return tables.filter(table => table.status === status);
  },

  // Статистика по столам
  async getTablesStats() {
    const tables = await this.getAllTables();
    
    return {
      total: tables.length,
      available: tables.filter(t => t.status === 'Свободен').length,
      busy: tables.filter(t => t.status === 'Занят').length,
      reserved: tables.filter(t => t.status === 'Забронирован').length,
      byCapacity: {
        small: tables.filter(t => t.capacity <= 4).length,
        medium: tables.filter(t => t.capacity > 4 && t.capacity <= 8).length,
        large: tables.filter(t => t.capacity > 8).length
      },
      vip: tables.filter(t => t.isVip).length
    };
  }
};