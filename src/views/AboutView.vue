<template>
  <div class="container py-5">
    <div class="row">
      <div class="col-lg-6">
        <h1 class="display-4 mb-4" style="color: #5D0703;">О нашем ресторане</h1>
        <p class="lead mb-4" style="color: #FC703C;">
          Добро пожаловать в ресторан, где каждое блюдо - это произведение искусства,
          а каждый гость - самый важный человек.
        </p>
        
        <h3 class="mb-3" style="color: #5D0703;">Наша история</h3>
        <p class="mb-4">
          Наш ресторан открыл свои двери в 2010 году. За это время мы стали любимым местом
          для тысяч гостей. Мы гордимся тем, что сохраняем традиции классической кухни,
          одновременно внедряя современные кулинарные тенденции.
        </p>
        
        <h3 class="mb-3" style="color: #5D0703;">Наша философия</h3>
        <p class="mb-4">
          Мы верим, что еда должна быть не только вкусной, но и полезной. Поэтому используем
          только свежие продукты от проверенных поставщиков. Каждое блюдо готовится с любовью
          и вниманием к деталям.
        </p>
      </div>
      
      <div class="col-lg-6">
        <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80" 
             alt="Интерьер ресторана" 
             class="img-fluid rounded shadow">
      </div>
    </div>
    
    <!-- Преимущества -->
    <div class="row mt-5 g-4">
      <div class="col-md-4" v-for="advantage in advantages" :key="advantage.title">
        <div class="card h-100 border-0 text-center">
          <div class="card-body">
            <i :class="advantage.icon" class="display-1 mb-3" :style="{ color: advantage.iconColor }"></i>
            <h5 style="color: #5D0703;">{{ advantage.title }}</h5>
            <p class="text-muted">{{ advantage.description }}</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Команда -->
    <div class="row mt-5">
      <h2 class="text-center mb-4" style="color: #5D0703;">Наша команда</h2>
      <div class="col-md-4" v-for="member in team" :key="member.name">
        <div class="card border-0">
          <div class="card-body text-center">
            <i class="bi bi-person-circle display-1" style="color: #FC703C;"></i>
            <h5 class="card-title mt-3" style="color: #5D0703;">{{ member.name }}</h5>
            <p class="card-text" style="color: #FC703C;">{{ member.position }}</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Контакты -->
    <div class="row mt-5">
      <div class="col-md-6">
        <h3 class="mb-3" style="color: #5D0703;">Контакты</h3>
        <p><i class="bi bi-geo-alt-fill me-2" style="color: #FC703C;"></i> г. Москва, ул. Ресторанная, д. 1</p>
        <p><i class="bi bi-telephone-fill me-2" style="color: #FC703C;"></i> +7 (495) 123-45-67</p>
        <p><i class="bi bi-envelope-fill me-2" style="color: #FC703C;"></i> info@restaurant.ru</p>
        <p><i class="bi bi-clock-fill me-2" style="color: #FC703C;"></i> Ежедневно с 10:00 до 23:00</p>
      </div>
      
      <div class="col-md-6">
        <div class="ratio ratio-16x9">
          <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2245.3730123456789!2d37.617633!3d55.755826!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNTXCsDQ1JzIxLjAiTiAzN8KwMzcnMDMuNSJF!5e0!3m2!1sru!2sru!4v1234567890" 
            allowfullscreen="" 
            loading="lazy"
            style="border: 2px solid #FC703C; border-radius: 10px;">
          </iframe>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AboutView',
  data() {
    return {
      advantages: [
        {
          icon: 'bi bi-cup-hot-fill',
          iconColor: '#FC703C',
          title: 'Изысканная кухня',
          description: 'Блюда от шеф-повара из свежих продуктов'
        },
        {
          icon: 'bi bi-truck',
          iconColor: '#5D0703',
          title: 'Бесплатная доставка',
          description: 'При заказе от 1500 ₽'
        },
        {
          icon: 'bi bi-star-fill',
          iconColor: '#FFA175',
          title: 'Особые предложения',
          description: 'Скидки и акции для постоянных клиентов'
        }
      ],
      team: [
        {
          name: 'Иван Петров',
          position: 'Шеф-повар'
        },
        {
          name: 'Мария Иванова',
          position: 'Су-шеф'
        },
        {
          name: 'Алексей Смирнов',
          position: 'Кондитер'
        }
      ]
    }
  }
}
</script>