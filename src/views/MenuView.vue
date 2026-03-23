<template>
  <div class="container py-5">
    <h1 class="text-center mb-5" style="color: #5D0703;">Наше меню</h1>
    
    <!-- Категории -->
    <div class="text-center mb-4">
      <button 
        v-for="category in categories" 
        :key="category.id"
        class="btn mx-1 mb-2"
        :style="selectedCategory === category.id ? { backgroundColor: '#5D0703', color: 'white' } : { backgroundColor: '#F4F3E6', color: '#5D0703' }"
        @click="filterByCategory(category.id)"
      >
        <i :class="category.icon" class="me-1"></i> {{ category.name }}
      </button>
    </div>

    <!-- Поиск -->
    <div class="row mb-4">
      <div class="col-md-6 mx-auto">
        <div class="input-group">
          <span class="input-group-text" style="background-color: #F4F3E6; border-color: #FC703C;">
            <i class="bi bi-search" style="color: #FC703C;"></i>
          </span>
          <input 
            type="text" 
            class="form-control" 
            placeholder="Поиск блюд по названию или описанию..."
            v-model="searchQuery"
            style="border-color: #FC703C;"
            @input="filterItems"
          >
          <button 
            v-if="searchQuery" 
            class="btn btn-outline-secondary" 
            type="button"
            @click="clearSearch"
            style="border-color: #FC703C; color: #5D0703;"
          >
            <i class="bi bi-x"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Результаты поиска -->
    <div v-if="searchQuery" class="text-center mb-3">
      <p style="color: #5D0703;">
        Найдено блюд: {{ filteredMenu.length }}
        <button class="btn btn-link" @click="clearSearch" style="color: #FC703C;">Сбросить</button>
      </p>
    </div>

    <!-- Загрузка -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border" style="color: #FC703C;" role="status">
        <span class="visually-hidden">Загрузка...</span>
      </div>
    </div>
    
    <!-- Меню -->
    <div v-else-if="filteredMenu.length > 0" class="row g-4">
      <div v-for="item in filteredMenu" :key="item.itemId" class="col-md-4">
        <div class="card h-100">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-2">
              <h5 class="card-title" style="color: #5D0703;">{{ item.name }}</h5>
              <span class="badge" style="background-color: #FFA175; color: #5D0703;">
                {{ getCategoryName(item.categoryId) }}
              </span>
            </div>
            <p class="card-text text-muted">{{ item.description || 'Нет описания' }}</p>
            <p class="text-muted small">
              <i class="bi bi-fire"></i> {{ item.calories || '—' }} ккал
            </p>
            
            <div class="d-flex justify-content-between align-items-center mt-3">
              <span class="h5" style="color: #FC703C;">{{ formatPrice(item.price) }} ₽</span>
              <div class="btn-group">
                <button 
                  class="btn btn-sm" 
                  style="background-color: #FFA175; color: #5D0703;" 
                  @click="decrementQuantity(item.itemId)"
                  :disabled="!itemQuantities[item.itemId]"
                >
                  <i class="bi bi-dash"></i>
                </button>
                <span class="btn btn-sm disabled" style="background-color: #F4F3E6; color: #5D0703;">
                  {{ itemQuantities[item.itemId] || 0 }}
                </span>
                <button 
                  class="btn btn-sm" 
                  style="background-color: #FC703C; color: white;" 
                  @click="incrementQuantity(item.itemId)"
                >
                  <i class="bi bi-plus"></i>
                </button>
              </div>
            </div>
          </div>
          <div class="card-footer bg-transparent">
            <button 
              class="btn w-100" 
              style="background-color: #5D0703; color: white;"
              @click="addToCart(item)"
              :disabled="!itemQuantities[item.itemId]"
            >
              <i class="bi bi-cart-plus"></i> 
              {{ itemQuantities[item.itemId] ? `Добавить ${itemQuantities[item.itemId]} шт.` : 'Добавить в корзину' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Нет результатов -->
    <div v-else class="text-center py-5">
      <i class="bi bi-emoji-frown display-1" style="color: #FC703C;"></i>
      <h4 class="mt-3" style="color: #5D0703;">Ничего не найдено</h4>
      <p class="text-muted">Попробуйте изменить параметры поиска</p>
      <button class="btn" style="background-color: #FC703C; color: white;" @click="resetFilters">
        <i class="bi bi-arrow-repeat"></i> Сбросить фильтры
      </button>
    </div>
  </div>
</template>

<script>
import { menuService } from '../services/menuService';
import { useCartStore } from '../stores/cart';

export default {
  name: 'MenuView',
  data() {
    return {
      menuItems: [],
      filteredItems: [],
      loading: true,
      searchQuery: '',
      selectedCategory: 'all',
      itemQuantities: {},
      categories: [
        { id: 'all', name: 'Все', icon: 'bi bi-grid' },
        { id: 1, name: 'Закуски', icon: 'bi bi-egg-fried' },
        { id: 2, name: 'Салаты', icon: 'bi bi-flower1' },
        { id: 3, name: 'Супы', icon: 'bi bi-cup' },
        { id: 4, name: 'Горячее', icon: 'bi bi-fire' },
        { id: 5, name: 'Десерты', icon: 'bi bi-cake' },
        { id: 6, name: 'Напитки', icon: 'bi bi-cup-straw' }
      ]
    }
  },
  
  computed: {
    filteredMenu() {
      let filtered = this.filteredItems;
      
      // Фильтр по категории
      if (this.selectedCategory !== 'all') {
        filtered = filtered.filter(item => item.categoryId === this.selectedCategory);
      }
      
      // Фильтр по поиску
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase().trim();
        filtered = filtered.filter(item => 
          item.name.toLowerCase().includes(query) || 
          (item.description && item.description.toLowerCase().includes(query))
        );
      }
      
      return filtered;
    }
  },
  
  async created() {
    await this.loadMenuItems();
  },
  
  methods: {
    // В методе loadMenuItems
async loadMenuItems() {
  this.loading = true;
  try {
    const items = await menuService.getAllMenuItems();
    
    // ВРЕМЕННО: добавляем categoryId вручную на основе названия
    this.menuItems = items.map(item => {
      // Определяем категорию по названию
      let categoryId = null;
      const name = item.name.toLowerCase();
      
      if (name.includes('пицца') || name.includes('поперони') || name.includes('брускетта') || name.includes('гренки') || name.includes('креветки')) {
        categoryId = 1; // Закуски
      } else if (name.includes('салат') || name.includes('цезарь') || name.includes('греческий')) {
        categoryId = 2; // Салаты
      } else if (name.includes('суп') || name.includes('борщ') || name.includes('солянка')) {
        categoryId = 3; // Супы
      } else if (name.includes('бургер') || name.includes('стейк') || name.includes('карбонара') || name.includes('паста') || name.includes('филе')) {
        categoryId = 4; // Горячее
      } else if (name.includes('чизкейк') || name.includes('тирамису') || name.includes('десерт')) {
        categoryId = 5; // Десерты
      } else if (name.includes('кола') || name.includes('сок') || name.includes('кофе') || name.includes('чай') || name.includes('лимонад')) {
        categoryId = 6; // Напитки
      }
      
      return {
        ...item,
        categoryId: categoryId
      };
    });
    
    console.log('Processed items with categories:', this.menuItems);
  } catch (error) {
    console.error('Error loading menu:', error);
  } finally {
    this.loading = false;
  }
},
    
    filterByCategory(categoryId) {
      this.selectedCategory = categoryId;
      console.log('Filtering by category:', categoryId);
    },
    
    filterItems() {
      // Фильтрация происходит в computed свойстве
      console.log('Searching for:', this.searchQuery);
    },
    
    clearSearch() {
      this.searchQuery = '';
    },
    
    resetFilters() {
      this.selectedCategory = 'all';
      this.searchQuery = '';
      this.filteredItems = [...this.menuItems];
    },
    
    getCategoryName(categoryId) {
  console.log('Getting category name for:', categoryId); // Добавьте эту строку
  const category = this.categories.find(c => c.id === categoryId);
  return category ? category.name : 'Другое';
},
    
    formatPrice(price) {
      return price?.toFixed(2) || '0.00';
    },
    
    incrementQuantity(itemId) {
      if (!this.itemQuantities[itemId]) {
        this.itemQuantities[itemId] = 1;
      } else {
        this.itemQuantities[itemId]++;
      }
    },
    
    decrementQuantity(itemId) {
      if (this.itemQuantities[itemId] && this.itemQuantities[itemId] > 0) {
        this.itemQuantities[itemId]--;
        if (this.itemQuantities[itemId] === 0) {
          delete this.itemQuantities[itemId];
        }
      }
    },
    
    addToCart(item) {
      const quantity = this.itemQuantities[item.itemId] || 0;
      if (quantity > 0) {
        const cartStore = useCartStore();
        for (let i = 0; i < quantity; i++) {
          cartStore.addToCart({
            itemId: item.itemId,
            name: item.name,
            price: item.price
          });
        }
        
        // Показываем уведомление
        this.showNotification(`✅ Добавлено в корзину: ${item.name} (${quantity} шт.)`);
        
        // Сбрасываем количество
        delete this.itemQuantities[item.itemId];
      }
    },
    
    showNotification(message) {
      // Создаем временное уведомление
      const notification = document.createElement('div');
      notification.className = 'notification';
      notification.textContent = message;
      notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: #5D0703;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        z-index: 9999;
        animation: slideIn 0.3s ease;
      `;
      
      document.body.appendChild(notification);
      
      setTimeout(() => {
        notification.remove();
      }, 3000);
    }
  },
  
  watch: {
    // Следим за изменениями в массиве menuItems
    menuItems: {
      handler(newVal) {
        this.filteredItems = [...newVal];
      },
      deep: true
    }
  }
}
</script>

<style scoped>
.btn {
  transition: all 0.3s ease;
  border: none;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(252, 112, 60, 0.2);
}

.card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(252, 112, 60, 0.15);
}

.card-footer {
  border-top: 1px solid #F4F3E6;
}

.badge {
  font-size: 0.8rem;
  padding: 5px 10px;
}

.form-control:focus {
  border-color: #FC703C;
  box-shadow: 0 0 0 0.2rem rgba(252, 112, 60, 0.25);
}

.btn-group .btn {
  padding: 0.25rem 0.5rem;
}

.btn-group .btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.notification {
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}
</style>