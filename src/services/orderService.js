import api from './api';

export const orderService = {
  async createOrder(orderData) {
    try {
      console.log('Creating order with data:', orderData);
      
      const response = await api.post('/Orders', orderData);
      console.log('Order created:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },

  async getOrderById(id) {
    try {
      console.log('Fetching order by ID:', id);
      const response = await api.get(`/Orders/${id}`);
      console.log('Order fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error(`Error loading order ${id}:`, error);
      throw error;
    }
  },

  async getOrdersByCustomer(customerId) {
    try {
      const response = await api.get(`/Orders/customer/${customerId}`);
      return response.data;
    } catch (error) {
      console.error(`Error loading orders for customer ${customerId}:`, error);
      return [];
    }
  },

  async updateOrderStatus(id, statusId) {
    try {
      const response = await api.patch(`/Orders/${id}/status`, statusId, {
        headers: { 'Content-Type': 'application/json' }
      });
      return response.data;
    } catch (error) {
      console.error(`Error updating order ${id} status:`, error);
      throw error;
    }
  },

  async cancelOrder(id) {
    try {
      await api.post(`/Orders/${id}/cancel`);
    } catch (error) {
      console.error(`Error cancelling order ${id}:`, error);
      throw error;
    }
  }
};