import api from './api';

export const authService = {
  // Вход
  async login(phone, password) {
    try {
      console.log('Attempting login with:', { phone, password });
      
      const response = await api.post('/Auth/Login', {
        phone: phone,
        password: password
      });
      
      console.log('Login response:', response.data);
      
      // Сохраняем данные пользователя
      if (response.data.customer) {
        localStorage.setItem('customerId', response.data.customer.customerId.toString());
        localStorage.setItem('customerName', response.data.customer.fullName);
        localStorage.setItem('customerPhone', response.data.customer.phone);
      }
      
      return {
        success: true,
        message: response.data.message || 'Вход выполнен успешно',
        data: response.data.customer || response.data
      };
    } catch (error) {
      console.error('Login error details:', error.response || error);
      
      if (error.response) {
        // Сервер вернул ошибку с сообщением
        return {
          success: false,
          message: error.response.data?.message || 'Ошибка при входе',
          status: error.response.status
        };
      } else if (error.request) {
        // Запрос был отправлен, но нет ответа
        return {
          success: false,
          message: 'Сервер не отвечает. Проверьте подключение к API.'
        };
      } else {
        // Ошибка при настройке запроса
        return {
          success: false,
          message: error.message || 'Ошибка при входе'
        };
      }
    }
  },
  
  // Регистрация
  async register(userData) {
    try {
      console.log('Attempting registration with:', userData);
      
      const response = await api.post('/Auth/Register', {
        fullName: userData.fullName,
        phone: userData.phone,
        password: userData.password,
        address: userData.address
      });
      
      console.log('Register response:', response.data);
      
      return {
        success: true,
        message: response.data.message || 'Регистрация успешна',
        data: response.data.customer || response.data
      };
    } catch (error) {
      console.error('Register error details:', error.response || error);
      
      if (error.response) {
        return {
          success: false,
          message: error.response.data?.message || 'Ошибка при регистрации',
          status: error.response.status
        };
      } else if (error.request) {
        return {
          success: false,
          message: 'Сервер не отвечает. Проверьте подключение к API.'
        };
      } else {
        return {
          success: false,
          message: error.message || 'Ошибка при регистрации'
        };
      }
    }
  },
  
  // Выход
  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('customerId');
    localStorage.removeItem('customerName');
    localStorage.removeItem('customerPhone');
  },
  
  // Проверка авторизации
  isAuthenticated() {
    return !!localStorage.getItem('customerId');
  }
};