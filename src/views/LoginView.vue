<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-md-6">
        <div class="card shadow">
          <div class="card-body p-5">
            <!-- Переключение между входом и регистрацией -->
            <ul class="nav nav-pills nav-justified mb-4">
              <li class="nav-item">
                <button 
                  class="nav-link" 
                  :class="{ active: !isRegistering }"
                  @click="switchToLogin"
                  :style="!isRegistering ? { backgroundColor: '#5D0703', color: 'white' } : { backgroundColor: '#F4F3E6', color: '#5D0703' }"
                >
                  Вход
                </button>
              </li>
              <li class="nav-item">
                <button 
                  class="nav-link" 
                  :class="{ active: isRegistering }"
                  @click="switchToRegister"
                  :style="isRegistering ? { backgroundColor: '#5D0703', color: 'white' } : { backgroundColor: '#F4F3E6', color: '#5D0703' }"
                >
                  Регистрация
                </button>
              </li>
            </ul>

            <!-- Форма входа -->
            <div v-if="!isRegistering">
              <h4 class="text-center mb-4" style="color: #5D0703;">Вход в аккаунт</h4>
              
              <form @submit.prevent="handleLogin">
                <div class="mb-3">
                  <label class="form-label" style="color: #5D0703;">
                    <i class="bi bi-telephone"></i> Номер телефона *
                  </label>
                  <input 
                    type="tel" 
                    class="form-control" 
                    v-model="loginForm.phone"
                    placeholder="+7 (999) 123-45-67"
                    required
                    style="border-color: #FC703C;"
                    @input="validateLoginPhone"
                  >
                  <small v-if="loginErrors.phone" class="text-danger">{{ loginErrors.phone }}</small>
                </div>
                
                <div class="mb-3">
                  <label class="form-label" style="color: #5D0703;">
                    <i class="bi bi-lock"></i> Пароль *
                  </label>
                  <div class="input-group">
                    <input 
                      :type="showPassword ? 'text' : 'password'" 
                      class="form-control" 
                      v-model="loginForm.password"
                      placeholder="Введите пароль"
                      required
                      style="border-color: #FC703C;"
                      @input="validateLoginPassword"
                    >
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      @click="showPassword = !showPassword"
                      style="border-color: #FC703C;"
                    >
                      <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                  <small v-if="loginErrors.password" class="text-danger">{{ loginErrors.password }}</small>
                </div>
                
                <div class="text-end mb-3">
                  <a href="#" @click.prevent="forgotPassword" style="color: #FC703C; font-size: 0.9rem;">
                    Забыли пароль?
                  </a>
                </div>
                
                <div v-if="loginMessage" class="alert" :class="loginMessageType" role="alert">
                  <i :class="loginMessageIcon"></i> {{ loginMessage }}
                </div>
                
                <button 
                  type="submit" 
                  class="btn w-100 mb-3" 
                  :disabled="loading || !isLoginFormValid" 
                  style="background-color: #FC703C; color: white;"
                >
                  <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                  <span v-else><i class="bi bi-box-arrow-in-right"></i> Войти</span>
                </button>
              </form>
              
              <div class="text-center">
                <p>Нет аккаунта? 
                  <a href="#" @click.prevent="switchToRegister" style="color: #FC703C;">Зарегистрироваться</a>
                </p>
              </div>
            </div>

            <!-- Форма регистрации -->
            <div v-else>
              <h4 class="text-center mb-4" style="color: #5D0703;">Регистрация</h4>
              
              <form @submit.prevent="handleRegister">
                <div class="mb-3">
                  <label class="form-label" style="color: #5D0703;">
                    <i class="bi bi-person"></i> Имя *
                  </label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="registerForm.fullName"
                    placeholder="Иван Иванов"
                    required
                    style="border-color: #FC703C;"
                    @input="validateRegisterField('fullName')"
                  >
                  <small v-if="registerErrors.fullName" class="text-danger">{{ registerErrors.fullName }}</small>
                </div>
                
                <div class="mb-3">
                  <label class="form-label" style="color: #5D0703;">
                    <i class="bi bi-telephone"></i> Номер телефона *
                  </label>
                  <input 
                    type="tel" 
                    class="form-control" 
                    v-model="registerForm.phone"
                    placeholder="+7 (999) 123-45-67"
                    required
                    style="border-color: #FC703C;"
                    @input="validateRegisterPhone"
                    @blur="checkPhoneExists"
                  >
                  <small v-if="registerErrors.phone" class="text-danger">{{ registerErrors.phone }}</small>
                  <small v-if="phoneCheckMessage" :class="phoneCheckClass">{{ phoneCheckMessage }}</small>
                </div>
                
                <div class="mb-3">
                  <label class="form-label" style="color: #5D0703;">
                    <i class="bi bi-lock"></i> Пароль *
                  </label>
                  <div class="input-group">
                    <input 
                      :type="showRegisterPassword ? 'text' : 'password'" 
                      class="form-control" 
                      v-model="registerForm.password"
                      placeholder="Минимум 6 символов"
                      required
                      style="border-color: #FC703C;"
                      @input="validateRegisterPassword"
                    >
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      @click="showRegisterPassword = !showRegisterPassword"
                      style="border-color: #FC703C;"
                    >
                      <i :class="showRegisterPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                  <small v-if="registerErrors.password" class="text-danger">{{ registerErrors.password }}</small>
                  
                  <!-- Индикатор сложности пароля -->
                  <div v-if="registerForm.password" class="password-strength mt-2">
                    <div class="progress" style="height: 5px;">
                      <div 
                        class="progress-bar" 
                        :style="{ width: passwordStrength + '%', backgroundColor: passwordStrengthColor }"
                      ></div>
                    </div>
                    <small :style="{ color: passwordStrengthColor }">{{ passwordStrengthText }}</small>
                  </div>
                </div>
                
                <div class="mb-3">
                  <label class="form-label" style="color: #5D0703;">
                    <i class="bi bi-lock"></i> Подтверждение пароля *
                  </label>
                  <div class="input-group">
                    <input 
                      :type="showConfirmPassword ? 'text' : 'password'" 
                      class="form-control" 
                      v-model="registerForm.confirmPassword"
                      placeholder="Повторите пароль"
                      required
                      style="border-color: #FC703C;"
                      @input="validateRegisterConfirmPassword"
                    >
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      @click="showConfirmPassword = !showConfirmPassword"
                      style="border-color: #FC703C;"
                    >
                      <i :class="showConfirmPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                  <small v-if="registerErrors.confirmPassword" class="text-danger">{{ registerErrors.confirmPassword }}</small>
                </div>
                
                <div class="mb-3">
                  <label class="form-label" style="color: #5D0703;">
                    <i class="bi bi-geo-alt"></i> Адрес доставки *
                  </label>
                  <input 
                    type="text" 
                    class="form-control" 
                    v-model="registerForm.address"
                    placeholder="ул. Пушкина, д. 10, кв. 5"
                    required
                    style="border-color: #FC703C;"
                    @input="validateRegisterAddress"
                  >
                  <small v-if="registerErrors.address" class="text-danger">{{ registerErrors.address }}</small>
                </div>
                
                <div class="mb-3 form-check">
                  <input 
                    type="checkbox" 
                    class="form-check-input" 
                    id="agreeTerms"
                    v-model="registerForm.agreeTerms"
                    required
                  >
                  <label class="form-check-label" for="agreeTerms" style="color: #5D0703;">
                    Я согласен с <a href="#" style="color: #FC703C;">условиями использования</a> и <a href="#" style="color: #FC703C;">политикой конфиденциальности</a> *
                  </label>
                </div>
                
                <div v-if="registerMessage" class="alert" :class="registerMessageType" role="alert">
                  <i :class="registerMessageIcon"></i> {{ registerMessage }}
                </div>
                
                <button 
                  type="submit" 
                  class="btn w-100 mb-3" 
                  :disabled="registerLoading || !isRegisterFormValid" 
                  style="background-color: #FC703C; color: white;"
                >
                  <span v-if="registerLoading" class="spinner-border spinner-border-sm me-2"></span>
                  <span v-else><i class="bi bi-person-plus"></i> Зарегистрироваться</span>
                </button>
              </form>
              
              <div class="text-center">
                <p>Уже есть аккаунт? 
                  <a href="#" @click.prevent="switchToLogin" style="color: #FC703C;">Войти</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useCustomerStore } from '../stores/customer';
import { customerService } from '../services/customerService';

export default {
  name: 'LoginView',
  data() {
    return {
      isRegistering: false,
      
      // Вход
      loading: false,
      loginForm: {
        phone: '',
        password: ''
      },
      loginErrors: {
        phone: '',
        password: ''
      },
      loginMessage: '',
      loginMessageType: '',
      loginMessageIcon: '',
      
      // Регистрация
      registerLoading: false,
      registerForm: {
        fullName: '',
        phone: '',
        password: '',
        confirmPassword: '',
        address: '',
        agreeTerms: false
      },
      registerErrors: {
        fullName: '',
        phone: '',
        password: '',
        confirmPassword: '',
        address: ''
      },
      registerMessage: '',
      registerMessageType: '',
      registerMessageIcon: '',
      
      // UI состояния
      showPassword: false,
      showRegisterPassword: false,
      showConfirmPassword: false,
      phoneCheckMessage: '',
      phoneCheckClass: '',
      
      // Таймер для debounce проверки телефона
      phoneCheckTimer: null
    }
  },
  
  computed: {
    customerStore() {
      return useCustomerStore();
    },
    
    // Валидация формы входа
    isLoginFormValid() {
      return this.loginForm.phone && 
             this.loginForm.password && 
             !this.loginErrors.phone && 
             !this.loginErrors.password;
    },
    
    // Валидация формы регистрации
    isRegisterFormValid() {
      return this.registerForm.fullName && 
             this.registerForm.phone && 
             this.registerForm.password && 
             this.registerForm.confirmPassword && 
             this.registerForm.address && 
             this.registerForm.agreeTerms &&
             !this.registerErrors.fullName &&
             !this.registerErrors.phone &&
             !this.registerErrors.password &&
             !this.registerErrors.confirmPassword &&
             !this.registerErrors.address;
    },
    
    // Сложность пароля
    passwordStrength() {
      const password = this.registerForm.password;
      if (!password) return 0;
      
      let strength = 0;
      if (password.length >= 6) strength += 20;
      if (password.length >= 8) strength += 20;
      if (/[a-z]/.test(password)) strength += 20;
      if (/[A-Z]/.test(password)) strength += 20;
      if (/[0-9]/.test(password)) strength += 10;
      if (/[^a-zA-Z0-9]/.test(password)) strength += 10;
      
      return Math.min(strength, 100);
    },
    
    passwordStrengthColor() {
      if (this.passwordStrength < 40) return '#dc3545';
      if (this.passwordStrength < 70) return '#ffc107';
      return '#28a745';
    },
    
    passwordStrengthText() {
      if (this.passwordStrength < 40) return 'Слабый пароль';
      if (this.passwordStrength < 70) return 'Средний пароль';
      return 'Надежный пароль';
    }
  },
  
  methods: {
    // Переключение между формами
    switchToLogin() {
      this.isRegistering = false;
      this.clearMessages();
    },
    
    switchToRegister() {
      this.isRegistering = true;
      this.clearMessages();
    },
    
    // Очистка сообщений
    clearMessages() {
      this.loginMessage = '';
      this.registerMessage = '';
      this.phoneCheckMessage = '';
    },
    
    // Валидация телефона
    validatePhoneNumber(phone) {
      const cleaned = phone.replace(/[\s\-\(\)]/g, '');
      return cleaned.length >= 10 && /^[0-9+\-\(\)\s]+$/.test(phone);
    },
    
    formatPhoneForApi(phone) {
      return phone.replace(/[\s\-\(\)]/g, '');
    },
    
    // Валидация полей входа
    validateLoginPhone() {
      if (this.loginForm.phone && !this.validatePhoneNumber(this.loginForm.phone)) {
        this.loginErrors.phone = 'Введите корректный номер телефона';
      } else {
        this.loginErrors.phone = '';
      }
    },
    
    validateLoginPassword() {
      if (this.loginForm.password && this.loginForm.password.length < 6) {
        this.loginErrors.password = 'Пароль должен быть минимум 6 символов';
      } else {
        this.loginErrors.password = '';
      }
    },
    
    // Валидация полей регистрации
    validateRegisterField(field) {
      if (field === 'fullName') {
        if (this.registerForm.fullName && this.registerForm.fullName.trim().length < 2) {
          this.registerErrors.fullName = 'Имя должно содержать минимум 2 символа';
        } else {
          this.registerErrors.fullName = '';
        }
      }
    },
    
    validateRegisterPhone() {
      if (this.registerForm.phone && !this.validatePhoneNumber(this.registerForm.phone)) {
        this.registerErrors.phone = 'Введите корректный номер телефона';
      } else {
        this.registerErrors.phone = '';
      }
    },
    
    validateRegisterPassword() {
      if (this.registerForm.password) {
        if (this.registerForm.password.length < 6) {
          this.registerErrors.password = 'Пароль должен быть минимум 6 символов';
        } else {
          this.registerErrors.password = '';
        }
      }
      this.validateRegisterConfirmPassword();
    },
    
    validateRegisterConfirmPassword() {
      if (this.registerForm.confirmPassword && 
          this.registerForm.password !== this.registerForm.confirmPassword) {
        this.registerErrors.confirmPassword = 'Пароли не совпадают';
      } else {
        this.registerErrors.confirmPassword = '';
      }
    },
    
    validateRegisterAddress() {
      if (this.registerForm.address && this.registerForm.address.trim().length < 5) {
        this.registerErrors.address = 'Введите корректный адрес (минимум 5 символов)';
      } else {
        this.registerErrors.address = '';
      }
    },
    
    // Проверка существования телефона в БД (с debounce)
    async checkPhoneExists() {
      if (this.phoneCheckTimer) {
        clearTimeout(this.phoneCheckTimer);
      }
      
      if (!this.registerForm.phone || this.registerErrors.phone) {
        this.phoneCheckMessage = '';
        return;
      }
      
      this.phoneCheckTimer = setTimeout(async () => {
        try {
          const formattedPhone = this.formatPhoneForApi(this.registerForm.phone);
          const exists = await customerService.getCustomerByPhone(formattedPhone);
          
          if (exists) {
            this.phoneCheckMessage = 'Этот номер уже зарегистрирован';
            this.phoneCheckClass = 'text-danger';
            this.registerErrors.phone = 'Номер уже используется';
          } else {
            this.phoneCheckMessage = '✓ Номер доступен для регистрации';
            this.phoneCheckClass = 'text-success';
            this.registerErrors.phone = '';
          }
        } catch (error) {
          console.error('Error checking phone:', error);
        }
      }, 500);
    },
    
async handleLogin() {
  this.loading = true;
  this.loginMessage = '';
  this.loginMessageType = '';
  
  try {
    const result = await this.customerStore.login(
      this.loginForm.phone,
      this.loginForm.password
    );
    
    if (result.success) {
      this.loginMessage = result.message || 'Вход выполнен успешно! Перенаправление...';
      this.loginMessageType = 'alert-success';
      this.loginMessageIcon = 'bi bi-check-circle';
      
      setTimeout(() => {
        const redirect = this.$route.query.redirect || '/';
        this.$router.push(redirect);
      }, 1500);
    } else {
      this.loginMessage = result.message || 'Ошибка при входе';
      this.loginMessageType = 'alert-danger';
      this.loginMessageIcon = 'bi bi-exclamation-triangle';
    }
  } catch (error) {
    console.error('Login error:', error);
    this.loginMessage = 'Ошибка при входе. Попробуйте позже.';
    this.loginMessageType = 'alert-danger';
    this.loginMessageIcon = 'bi bi-exclamation-triangle';
  } finally {
    this.loading = false;
  }
},

// Обработка регистрации
async handleRegister() {
  this.registerLoading = true;
  this.registerMessage = '';
  this.registerMessageType = '';
  
  try {
    const result = await this.customerStore.register({
      fullName: this.registerForm.fullName.trim(),
      phone: this.registerForm.phone,
      password: this.registerForm.password,
      confirmPassword: this.registerForm.confirmPassword,
      address: this.registerForm.address.trim()
    });
    
    if (result.success) {
      // Показываем сообщение об успешной регистрации
      this.registerMessage = result.message || 'Регистрация успешна! Теперь вы можете войти в аккаунт.';
      this.registerMessageType = 'alert-success';
      this.registerMessageIcon = 'bi bi-check-circle';
      
      // Очищаем форму регистрации
      this.registerForm = {
        fullName: '',
        phone: '',
        password: '',
        confirmPassword: '',
        address: '',
        agreeTerms: false
      };
      
      // Переключаемся на форму входа через 2 секунды
      setTimeout(() => {
        this.switchToLogin();
        // Очищаем сообщение после переключения
        this.registerMessage = '';
      }, 2000);
    } else {
      this.registerMessage = result.message || 'Ошибка при регистрации';
      this.registerMessageType = 'alert-danger';
      this.registerMessageIcon = 'bi bi-exclamation-triangle';
    }
  } catch (error) {
    console.error('Register error:', error);
    this.registerMessage = 'Ошибка при регистрации. Попробуйте позже.';
    this.registerMessageType = 'alert-danger';
    this.registerMessageIcon = 'bi bi-exclamation-triangle';
  } finally {
    this.registerLoading = false;
  }
},

// Добавьте метод для очистки форм
clearForms() {
  this.loginForm = {
    phone: '',
    password: ''
  };
  this.registerForm = {
    fullName: '',
    phone: '',
    password: '',
    confirmPassword: '',
    address: '',
    agreeTerms: false
  };
  this.loginMessage = '';
  this.registerMessage = '';
  this.loginErrors = { phone: '', password: '' };
  this.registerErrors = {
    fullName: '', phone: '', password: '',
    confirmPassword: '', address: ''
  };
},

// Обновите switchToLogin
switchToLogin() {
  this.isRegistering = false;
  this.clearForms();
},

// Обновите switchToRegister
switchToRegister() {
  this.isRegistering = true;
  this.clearForms();
},
// Форматирование телефона с +7
formatPhoneWithPlus7(phone) {
  // Удаляем все нецифровые символы
  let cleaned = phone.replace(/\D/g, '');
  
  // Если номер начинается с 8, заменяем на 7
  if (cleaned.startsWith('8')) {
    cleaned = '7' + cleaned.substring(1);
  }
  
  // Добавляем +7 если нужно
  if (cleaned.length === 10) {
    return '+7' + cleaned;
  } else if (cleaned.length === 11 && cleaned.startsWith('7')) {
    return '+' + cleaned;
  } else if (cleaned.length === 11 && cleaned.startsWith('8')) {
    return '+7' + cleaned.substring(1);
  }
  
  return phone;
},

// В обработчике ввода телефона
onPhoneInput(event, form) {
  let value = event.target.value;
  
  // Удаляем все кроме цифр и +
  value = value.replace(/[^\d+]/g, '');
  
  // Если начинается с 8, заменяем на +7
  if (value.startsWith('8')) {
    value = '+7' + value.substring(1);
  }
  
  // Если есть цифры, но нет +, добавляем +7
  if (value.length > 0 && !value.startsWith('+')) {
    const digits = value.replace(/\D/g, '');
    if (digits.length > 0) {
      value = '+7' + digits;
    }
  }
  
  // Ограничиваем длину
  if (value.length > 12) {
    value = value.substring(0, 12);
  }
  
  if (form === 'login') {
    this.loginForm.phone = value;
  } else {
    this.registerForm.phone = value;
  }
},

// Добавьте в шаблон для полей телефона:
// <input 
//   type="tel" 
//   class="form-control" 
//   v-model="loginForm.phone"
//   @input="onPhoneInput($event, 'login')"
//   placeholder="+7 (999) 123-45-67"
//   required
// >
    
    // Забыли пароль
    async forgotPassword() {
      if (!this.loginForm.phone) {
        alert('Введите номер телефона для восстановления пароля');
        return;
      }
      
      try {
        const formattedPhone = this.formatPhoneForApi(this.loginForm.phone);
        const exists = await customerService.getCustomerByPhone(formattedPhone);
        
        if (exists) {
          // В реальном проекте здесь должен быть запрос на восстановление
          alert(`Инструкция по восстановлению пароля отправлена на телефон ${this.loginForm.phone}`);
        } else {
          alert('Пользователь с таким телефоном не найден');
        }
      } catch (error) {
        console.error('Forgot password error:', error);
        alert('Ошибка при восстановлении пароля');
      }
    }
  }
}
</script>

<style scoped>
.nav-pills .nav-link {
  border-radius: 0;
  padding: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.nav-pills .nav-link.active {
  opacity: 1;
}

.nav-pills .nav-link:not(.active) {
  opacity: 0.8;
  border-color: #FC703C;
}

.nav-pills .nav-link:not(.active):hover {
  background-color: #FFA175 !important;
  color: #5D0703 !important;
}

.form-control {
  border-radius: 8px;
  border: 2px solid #F4F3E6;
  transition: all 0.3s ease;
  padding: 12px;
}

.form-control:focus {
  border-color: #FC703C;
  box-shadow: 0 0 0 0.2rem rgba(252, 112, 60, 0.25);
}

.btn {
  border-radius: 8px;
  padding: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(252, 112, 60, 0.3);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.input-group .btn {
  border: 2px solid #F4F3E6;
  background-color: white;
}

.input-group .btn:hover {
  background-color: #FC703C;
  color: white !important;
}

.alert {
  border-radius: 8px;
  padding: 12px;
  border: none;
  animation: slideIn 0.3s ease;
}

.alert-success {
  background-color: #FFA175;
  color: #5D0703;
}

.alert-danger {
  background-color: #ffe6e6;
  color: #5D0703;
}

.text-danger {
  color: #dc3545 !important;
  font-size: 0.875rem;
  margin-top: 5px;
  display: block;
}

.text-success {
  color: #28a745 !important;
  font-size: 0.875rem;
  margin-top: 5px;
  display: block;
}

.password-strength {
  margin-top: 5px;
}

.progress {
  background-color: #F4F3E6;
  border-radius: 3px;
  overflow: hidden;
}

.progress-bar {
  transition: width 0.3s ease;
}

.form-check-input:checked {
  background-color: #FC703C;
  border-color: #FC703C;
}

.form-check-input:focus {
  border-color: #FC703C;
  box-shadow: 0 0 0 0.2rem rgba(252, 112, 60, 0.25);
}

@keyframes slideIn {
  from {
    transform: translateY(-10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Адаптивность */
@media (max-width: 768px) {
  .card-body {
    padding: 2rem !important;
  }
  
  .nav-pills .nav-link {
    padding: 8px;
    font-size: 0.9rem;
  }
}
</style>