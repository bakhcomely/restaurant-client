import api from './api';

export const menuService = {
  async getAllMenuItems() {
    try {
      console.log('Fetching menu items from API...');
      const response = await api.get('/MenuItems');
      console.log('API Response:', response);
      console.log('Menu items data:', response.data);
      
      if (Array.isArray(response.data)) {
        console.log(`Received ${response.data.length} items`);
        response.data.forEach((item, index) => {
          console.log(`Item ${index}:`, {
            id: item.itemId,
            name: item.name,
            categoryId: item.categoryId,
            price: item.price
          });
        });
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching menu:', error);
      return [];
    }
  },


  async getMenuItemById(id) {
    try {
      const response = await api.get(`/MenuItems/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching menu item ${id}:`, error);
      throw error;
    }
  },

  async getMenuItemsByCategory(categoryId) {
    try {
      const response = await api.get(`/MenuItems/category/${categoryId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching menu items by category ${categoryId}:`, error);
      return [];
    }
  },

  async searchMenuItems(query) {
    try {
      const allItems = await this.getAllMenuItems();
      const searchQuery = query.toLowerCase().trim();
      
      return allItems.filter(item => 
        item.name.toLowerCase().includes(searchQuery) ||
        (item.description && item.description.toLowerCase().includes(searchQuery))
      );
    } catch (error) {
      console.error('Error searching menu items:', error);
      return [];
    }
  },

  async getCategories() {
    try {
      // Если есть отдельный эндпоинт для категорий
      // const response = await api.get('/MenuCategories');
      // return response.data;
      
      // Если нет, получаем уникальные категории из меню
      const items = await this.getAllMenuItems();
      const categories = [...new Set(items.map(item => item.categoryId))];
      return categories.filter(c => c != null);
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }
};