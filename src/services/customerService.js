import api from './api';

export const customerService = {
  // Получение всех клиентов
  async getAllCustomers() {
    try {
      const response = await api.get('/Customers');
      return response.data;
    } catch (error) {
      console.error('Error loading customers:', error);
      return [];
    }
  },

  // Получение клиента по ID
  async getCustomerById(id) {
    try {
      const response = await api.get(`/Customers/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error loading customer ${id}:`, error);
      throw error;
    }
  },

  // Получение клиента по телефону
  async getCustomerByPhone(phone) {
    try {
      const formattedPhone = this.formatPhone(phone);
      const customers = await this.getAllCustomers();
      return customers.find(c => c.phone === formattedPhone) || null;
    } catch (error) {
      console.error('Error finding customer by phone:', error);
      return null;
    }
  },

  // Создание нового клиента (с паролем)
  async createCustomer(customerData) {
    try {
      const formattedPhone = this.formatPhone(customerData.phone);
      
      const response = await api.post('/Customers', {
        fullName: customerData.fullName,
        phone: formattedPhone,
        password: customerData.password, // Добавляем пароль
        address: customerData.address
      });
      return response.data;
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  },

  // Обновление данных клиента
  async updateCustomer(id, customerData) {
    try {
      const formattedPhone = this.formatPhone(customerData.phone);
      
      const response = await api.put(`/Customers/${id}`, {
        customerId: id,
        fullName: customerData.fullName,
        phone: formattedPhone,
        address: customerData.address
        // Пароль не обновляем через этот метод
      });
      return response.data;
    } catch (error) {
      console.error(`Error updating customer ${id}:`, error);
      throw error;
    }
  },

  // Обновление пароля (отдельный метод)
  async updatePassword(id, newPassword) {
    try {
      // Сначала получаем текущего клиента
      const customer = await this.getCustomerById(id);
      
      // Обновляем только пароль
      const response = await api.put(`/Customers/${id}`, {
        customerId: id,
        fullName: customer.fullName,
        phone: customer.phone,
        password: newPassword, // Обновляем пароль
        address: customer.address
      });
      return response.data;
    } catch (error) {
      console.error(`Error updating password for customer ${id}:`, error);
      throw error;
    }
  },

  // Удаление клиента
  async deleteCustomer(id) {
    try {
      await api.delete(`/Customers/${id}`);
    } catch (error) {
      console.error(`Error deleting customer ${id}:`, error);
      throw error;
    }
  },

  // Получение заказов клиента
  async getCustomerOrders(id) {
    try {
      const response = await api.get(`/Customers/${id}/orders`);
      return response.data;
    } catch (error) {
      console.error(`Error loading orders for customer ${id}:`, error);
      return [];
    }
  },

  // Проверка существования телефона
  async checkPhoneExists(phone) {
    try {
      const formattedPhone = this.formatPhone(phone);
      const customers = await this.getAllCustomers();
      return customers.some(c => c.phone === formattedPhone);
    } catch (error) {
      console.error('Error checking phone:', error);
      return false;
    }
  },

  // Валидация телефона
  validatePhone(phone) {
    if (!phone) return false;
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    // Российский номер: 10 или 11 цифр (с 7 или 8)
    const phoneRegex = /^(\+?7|8)?[0-9]{10}$/;
    return phoneRegex.test(cleaned);
  },

  // Валидация пароля
  validatePassword(password) {
    return password && password.length >= 6;
  },

  // Валидация имени
  validateFullName(name) {
    return name && name.trim().length >= 2;
  },

  // Валидация адреса
  validateAddress(address) {
    return address && address.trim().length >= 5;
  },

  // Форматирование телефона (очистка от лишних символов)
  formatPhone(phone) {
    if (!phone) return '';
    // Убираем все не-цифры
    let cleaned = phone.replace(/[\s\-\(\)]/g, '');
    
    // Если начинается с 8, заменяем на 7
    if (cleaned.startsWith('8')) {
      cleaned = '7' + cleaned.substring(1);
    }
    
    // Если есть + в начале, убираем его для хранения
    if (cleaned.startsWith('+7')) {
      cleaned = '7' + cleaned.substring(2);
    }
    
    // Возвращаем в формате 7XXXXXXXXXX
    return cleaned;
  },

  // Форматирование для отображения (с +7)
  formatPhoneForDisplay(phone) {
    if (!phone) return '';
    let cleaned = this.formatPhone(phone);
    
    // Форматируем как +7 (XXX) XXX-XX-XX
    if (cleaned.length === 11) {
      return `+7 (${cleaned.substring(1, 4)}) ${cleaned.substring(4, 7)}-${cleaned.substring(7, 9)}-${cleaned.substring(9, 11)}`;
    } else if (cleaned.length === 10) {
      return `+7 (${cleaned.substring(0, 3)}) ${cleaned.substring(3, 6)}-${cleaned.substring(6, 8)}-${cleaned.substring(8, 10)}`;
    }
    return phone;
  },

  // Поиск клиентов по имени или телефону
  async searchCustomers(query) {
    try {
      const customers = await this.getAllCustomers();
      const searchQuery = query.toLowerCase().trim();
      
      return customers.filter(c => 
        c.fullName?.toLowerCase().includes(searchQuery) ||
        c.phone?.includes(searchQuery)
      );
    } catch (error) {
      console.error('Error searching customers:', error);
      return [];
    }
  },

  // Получение статистики клиента
  async getCustomerStats(id) {
    try {
      const orders = await this.getCustomerOrders(id);
      
      return {
        totalOrders: orders.length,
        totalSpent: orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0),
        averageOrder: orders.length > 0 
          ? orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0) / orders.length 
          : 0,
        lastOrderDate: orders.length > 0 
          ? orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))[0].orderDate 
          : null
      };
    } catch (error) {
      console.error('Error getting customer stats:', error);
      return null;
    }
  }
};