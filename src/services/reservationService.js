import api from './api';

export const reservationService = {
  async createReservation(reservationData) {
    try {
      // Убедимся, что данные в правильном формате
      const payload = {
        customerId: reservationData.customerId,
        tableId: reservationData.tableId,
        reservationDate: reservationData.reservationDate,
        reservationTime: reservationData.reservationTime,
        numberOfPeople: reservationData.numberOfPeople
      };
      
      console.log('Sending reservation data:', payload);
      const response = await api.post('/Reservations', payload);
      return response.data;
    } catch (error) {
      console.error('Error creating reservation:', error.response?.data || error);
      throw error;
    }
  },

  async getReservationsByCustomer(customerId) {
    try {
      const response = await api.get(`/Reservations/customer/${customerId}`);
      return response.data;
    } catch (error) {
      console.error(`Error loading reservations for customer ${customerId}:`, error);
      return [];
    }
  },

  async cancelReservation(id) {
    try {
      await api.post(`/Reservations/${id}/cancel`);
    } catch (error) {
      console.error(`Error cancelling reservation ${id}:`, error);
      throw error;
    }
  },

  async checkAvailability(tableId, date, time) {
    try {
      const response = await api.get('/Reservations/checkavailability', {
        params: { tableId, date, time }
      });
      return response.data;
    } catch (error) {
      console.error('Error checking availability:', error);
      throw error;
    }
  }
};