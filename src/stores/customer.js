import { defineStore } from 'pinia';
import { customerService } from '../services/customerService';
import { authService } from '../services/authService';

export const useCustomerStore = defineStore('customer', {
  state: () => ({
    currentCustomer: null,
    isAuthenticated: false,
    orders: [],
    loginError: '',
    registerError: ''
  }),

  getters: {
    getFullName: (state) => state.currentCustomer?.fullName || 'Гость',
    getPhone: (state) => state.currentCustomer?.phone || '',
    getAddress: (state) => state.currentCustomer?.address || ''
  },

  actions: {
    async checkPhoneExists(phone) {
      try {
        const formattedPhone = this.formatPhone(phone);
        const customers = await customerService.getAllCustomers();
        return customers.find(c => c.phone === formattedPhone);
      } catch (error) {
        console.error('Error checking phone:', error);
        return null;
      }
    },

    formatPhone(phone) {
      if (!phone) return '';
      let cleaned = phone.replace(/\D/g, '');
      if (cleaned.startsWith('8')) {
        cleaned = '7' + cleaned.substring(1);
      }
      if (cleaned.startsWith('7')) {
        cleaned = '7' + cleaned.substring(1);
      }
      return cleaned;
    },

    async login(phone, password) {
      this.loginError = '';
      
      if (!phone || !password) {
        this.loginError = 'Введите телефон и пароль';
        return { success: false, message: this.loginError };
      }
      
      try {
        const formattedPhone = this.formatPhone(phone);
        const result = await authService.login(formattedPhone, password);
        
        if (!result.success) {
          this.loginError = result.message;
          return result;
        }
        
        this.currentCustomer = result.data;
        this.isAuthenticated = true;
        
        localStorage.setItem('customerId', result.data.customerId.toString());
        localStorage.setItem('customerName', result.data.fullName);
        localStorage.setItem('customerPhone', result.data.phone);
        
        await this.loadCustomerOrders();
        return { success: true, message: result.message };
      } catch (error) {
        console.error('Login error:', error);
        this.loginError = 'Ошибка при входе. Попробуйте позже.';
        return { success: false, message: this.loginError };
      }
    },

    async register(customerData) {
      this.registerError = '';
      
      if (!customerData.fullName?.trim()) {
        this.registerError = 'Введите имя';
        return { success: false, message: this.registerError };
      }
      
      if (!customerData.phone) {
        this.registerError = 'Введите телефон';
        return { success: false, message: this.registerError };
      }
      
      const formattedPhone = this.formatPhone(customerData.phone);
      
      if (!customerData.password || customerData.password.length < 6) {
        this.registerError = 'Пароль должен быть минимум 6 символов';
        return { success: false, message: this.registerError };
      }
      
      if (customerData.password !== customerData.confirmPassword) {
        this.registerError = 'Пароли не совпадают';
        return { success: false, message: this.registerError };
      }
      
      if (!customerData.address?.trim()) {
        this.registerError = 'Введите адрес';
        return { success: false, message: this.registerError };
      }
      
      try {
        const existing = await this.checkPhoneExists(formattedPhone);
        if (existing) {
          this.registerError = 'Этот телефон уже зарегистрирован';
          return { success: false, message: this.registerError };
        }
        
        const result = await authService.register({
          fullName: customerData.fullName.trim(),
          phone: formattedPhone,
          password: customerData.password,
          address: customerData.address.trim()
        });
        
        if (!result.success) {
          this.registerError = result.message;
          return result;
        }
        
        return { 
          success: true, 
          message: 'Регистрация успешна! Теперь вы можете войти в аккаунт.' 
        };
      } catch (error) {
        console.error('Register error:', error);
        this.registerError = 'Ошибка при регистрации';
        return { success: false, message: this.registerError };
      }
    },

    async updateProfile(userData) {
      try {
        if (!this.currentCustomer) {
          return { success: false, message: 'Пользователь не авторизован' };
        }

        const formattedPhone = this.formatPhone(userData.phone);
        
        const updated = await customerService.updateCustomer(
          this.currentCustomer.customerId,
          {
            fullName: userData.fullName,
            phone: formattedPhone,
            address: userData.address
          }
        );
        
        this.currentCustomer = updated;
        localStorage.setItem('customerName', updated.fullName);
        
        return { success: true, message: 'Профиль успешно обновлен' };
      } catch (error) {
        console.error('Error updating profile:', error);
        return { success: false, message: 'Ошибка при обновлении профиля' };
      }
    },

    async changePassword(oldPassword, newPassword) {
      try {
        if (!this.currentCustomer) {
          return { success: false, message: 'Пользователь не авторизован' };
        }

        const result = await authService.changePassword(
          this.currentCustomer.phone,
          oldPassword,
          newPassword
        );
        
        return result;
      } catch (error) {
        console.error('Error changing password:', error);
        return { success: false, message: 'Ошибка при смене пароля' };
      }
    },

    async loadCustomerFromStorage() {
      const customerId = localStorage.getItem('customerId');
      if (customerId) {
        try {
          this.currentCustomer = await customerService.getCustomerById(parseInt(customerId));
          this.isAuthenticated = true;
          await this.loadCustomerOrders();
        } catch (error) {
          console.error('Error loading customer from storage:', error);
          this.logout();
        }
      }
    },

    async loadCustomerOrders() {
      if (this.currentCustomer) {
        try {
          this.orders = await customerService.getCustomerOrders(this.currentCustomer.customerId);
        } catch (error) {
          console.error('Error loading orders:', error);
          this.orders = [];
        }
      }
    },

    logout() {
      this.currentCustomer = null;
      this.isAuthenticated = false;
      this.orders = [];
      authService.logout();
    }
  }
});