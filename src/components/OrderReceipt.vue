<template>
  <div class="receipt-container">
    <!-- Кнопки действий -->
    <div class="receipt-actions mb-3 text-center">
      <button class="btn btn-primary me-2" @click="printReceipt">
        <i class="bi bi-printer"></i> Печать
      </button>
      <button class="btn btn-success" @click="downloadReceipt">
        <i class="bi bi-download"></i> Скачать PDF
      </button>
    </div>

    <!-- Чек -->
    <div class="receipt" :id="`receipt-${orderId}`">
      <div class="receipt-header text-center">
        <h2 class="restaurant-name">Ресторан "Наш Ресторан"</h2>
        <p class="restaurant-details">г. Москва, ул. Ресторанная, д. 1</p>
        <p class="restaurant-details">Тел.: +7 (495) 123-45-67</p>
        <div class="divider">=================================</div>
      </div>

      <div class="receipt-info">
        <p><strong>Чек №:</strong> {{ orderId }}</p>
        <p><strong>Дата:</strong> {{ formatDate(orderDate) }} {{ formatTime(orderDate) }}</p>
        <p v-if="customerName"><strong>Клиент:</strong> {{ customerName }}</p>
        <p v-if="customerPhone"><strong>Телефон:</strong> {{ customerPhone }}</p>
        <div class="divider">---------------------------------</div>
      </div>

      <!-- Таблица товаров -->
      <table class="receipt-items-table">
        <thead>
          <tr>
            <th class="text-start">Наименование</th>
            <th class="text-center">Кол-во</th>
            <th class="text-end">Цена</th>
            <th class="text-end">Сумма</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in items" :key="index">
            <td class="text-start">{{ item.name }}</td>
            <td class="text-center">{{ item.quantity }}</td>
            <td class="text-end">{{ formatPrice(item.price) }} ₽</td>
            <td class="text-end">{{ formatPrice(item.quantity * item.price) }} ₽</td>
          </tr>
        </tbody>
      </table>

      <div class="divider">=================================</div>

      <!-- Итоги -->
      <div class="receipt-totals">
        <div class="total-row">
          <span>Подытог:</span>
          <span>{{ formatPrice(subtotal) }} ₽</span>
        </div>
        <div class="total-row" v-if="deliveryFee > 0">
          <span>Доставка:</span>
          <span>{{ formatPrice(deliveryFee) }} ₽</span>
        </div>
        <div class="total-row" v-if="tax > 0">
          <span>НДС (10%):</span>
          <span>{{ formatPrice(tax) }} ₽</span>
        </div>
        <div class="total-row final">
          <span><strong>ИТОГО К ОПЛАТЕ:</strong></span>
          <span><strong>{{ formatPrice(total) }} ₽</strong></span>
        </div>
      </div>

      <div class="divider">=================================</div>

      <div class="receipt-footer text-center">
        <p><strong>Способ оплаты:</strong> {{ paymentMethod }}</p>
        <p>Спасибо за посещение!</p>
        <p class="small">{{ currentDateTime }}</p>
      </div>
    </div>
  </div>
</template>

<script>
// Правильные импорты
import jsPDF from 'jspdf';
import 'jspdf-autotable';  // Это важно - импортируем как плагин

export default {
  name: 'OrderReceipt',
  props: {
    orderId: { type: [String, Number], required: true },
    orderDate: { type: String, default: () => new Date().toISOString() },
    items: { type: Array, default: () => [] },
    subtotal: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    paymentMethod: { type: String, default: 'Наличные' },
    waiterName: { type: String, default: '' },
    tableNumber: { type: [String, Number], default: '' },
    customerName: { type: String, default: '' },
    customerPhone: { type: String, default: '' }
  },
  computed: {
    currentDateTime() {
      const now = new Date();
      return now.toLocaleString('ru-RU');
    }
  },
  methods: {
    formatDate(dateString) {
      if (!dateString) return '—';
      const date = new Date(dateString);
      return date.toLocaleDateString('ru-RU');
    },
    formatTime(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    },
    formatPrice(price) {
      return Number(price || 0).toFixed(2);
    },
    
    printReceipt() {
      const printContent = document.getElementById(`receipt-${this.orderId}`).innerHTML;
      const printWindow = window.open('', '_blank');
      
      printWindow.document.write(`
        <html>
          <head>
            <title>Чек №${this.orderId}</title>
            <style>
              body { font-family: 'Courier New', monospace; font-size: 12px; max-width: 300px; margin: 0 auto; padding: 20px; }
              .text-center { text-align: center; }
              .text-start { text-align: left; }
              .text-end { text-align: right; }
              .receipt-items-table { width: 100%; border-collapse: collapse; }
              .receipt-items-table th, .receipt-items-table td { padding: 5px 0; }
              .divider { font-family: monospace; margin: 10px 0; }
              .total-row { display: flex; justify-content: space-between; margin: 5px 0; }
              .total-row.final { font-weight: bold; margin-top: 10px; padding-top: 10px; border-top: 2px dashed #FC703C; }
              .small { font-size: 10px; color: #666; }
              .receipt-actions { display: none; }
            </style>
          </head>
          <body>
            ${printContent}
          </body>
        </html>
      `);
      
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => printWindow.print(), 500);
    },
    
    downloadReceipt() {
      try {
        // Создаем новый PDF документ
        const doc = new jsPDF();
        
        // Заголовок
        doc.setFontSize(16);
        doc.setTextColor(93, 7, 3);
        doc.text('Ресторан "Наш Ресторан"', 105, 20, { align: 'center' });
        
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text('г. Москва, ул. Ресторанная, д. 1', 105, 28, { align: 'center' });
        doc.text('Тел.: +7 (495) 123-45-67', 105, 34, { align: 'center' });
        
        doc.setDrawColor(252, 112, 60);
        doc.line(20, 40, 190, 40);
        
        // Информация о заказе
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(`Чек №${this.orderId}`, 20, 50);
        doc.setFont('helvetica', 'normal');
        doc.text(`Дата: ${this.formatDate(this.orderDate)} ${this.formatTime(this.orderDate)}`, 20, 57);
        
        if (this.customerName) {
          doc.text(`Клиент: ${this.customerName}`, 20, 64);
          if (this.customerPhone) doc.text(`Тел.: ${this.customerPhone}`, 20, 71);
        }
        
        doc.line(20, 78, 190, 78);
        
        // Подготовка данных для таблицы
        const tableColumn = ["Наименование", "Кол-во", "Цена", "Сумма"];
        const tableRows = this.items.map(item => [
          item.name,
          item.quantity.toString(),
          `${this.formatPrice(item.price)} ₽`,
          `${this.formatPrice(item.quantity * item.price)} ₽`
        ]);
        
        // Добавляем таблицу с помощью autoTable (теперь должно работать)
        doc.autoTable({
          startY: 85,
          head: [tableColumn],
          body: tableRows,
          theme: 'grid',
          headStyles: { fillColor: [252, 112, 60], textColor: 255, fontStyle: 'bold' },
          columnStyles: {
            0: { cellWidth: 80 },
            1: { cellWidth: 25, halign: 'center' },
            2: { cellWidth: 30, halign: 'right' },
            3: { cellWidth: 30, halign: 'right' }
          }
        });
        
        // Получаем последнюю позицию Y после таблицы
        const finalY = doc.lastAutoTable.finalY + 10;
        
        // Итоги
        doc.setFont('helvetica', 'normal');
        doc.text('Подытог:', 140, finalY);
        doc.text(`${this.formatPrice(this.subtotal)} ₽`, 180, finalY, { align: 'right' });
        
        if (this.deliveryFee > 0) {
          doc.text('Доставка:', 140, finalY + 7);
          doc.text(`${this.formatPrice(this.deliveryFee)} ₽`, 180, finalY + 7, { align: 'right' });
        }
        
        if (this.tax > 0) {
          doc.text('НДС (10%):', 140, finalY + 14);
          doc.text(`${this.formatPrice(this.tax)} ₽`, 180, finalY + 14, { align: 'right' });
        }
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(93, 7, 3);
        doc.text('ИТОГО К ОПЛАТЕ:', 120, finalY + 25);
        doc.text(`${this.formatPrice(this.total)} ₽`, 180, finalY + 25, { align: 'right' });
        
        // Способ оплаты
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text(`Способ оплаты: ${this.paymentMethod}`, 20, finalY + 35);
        
        // Линия-разделитель
        doc.line(20, finalY + 45, 190, finalY + 45);
        
        // Подвал
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Спасибо за посещение!', 105, finalY + 55, { align: 'center' });
        doc.text('Приходите к нам еще', 105, finalY + 62, { align: 'center' });
        doc.text(this.currentDateTime, 105, finalY + 70, { align: 'center' });
        
        // Сохраняем PDF
        doc.save(`receipt-${this.orderId}.pdf`);
        
      } catch (error) {
        console.error('PDF generation error:', error);
        alert('Ошибка при создании PDF: ' + error.message);
      }
    }
  }
}
</script>

<style scoped>
.receipt-container {
  max-width: 400px;
  margin: 0 auto;
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.receipt {
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.5;
}

.restaurant-name {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 5px;
  color: #5D0703;
}

.restaurant-details {
  font-size: 11px;
  margin: 2px 0;
  color: #666;
}

.divider {
  font-family: monospace;
  white-space: pre;
  color: #FC703C;
  margin: 10px 0;
}

.receipt-items-table {
  width: 100%;
  border-collapse: collapse;
  margin: 10px 0;
}

.receipt-items-table th {
  font-weight: bold;
  color: #5D0703;
  padding: 5px 0;
  border-bottom: 1px solid #FC703C;
}

.receipt-items-table td {
  padding: 3px 0;
}

.receipt-totals {
  margin: 15px 0;
}

.total-row {
  display: flex;
  justify-content: space-between;
  margin: 5px 0;
}

.total-row.final {
  font-weight: bold;
  font-size: 14px;
  color: #5D0703;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 2px dashed #FC703C;
}

.receipt-footer {
  margin-top: 20px;
  color: #666;
}

.small {
  font-size: 10px;
  color: #999;
}

.receipt-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 20px;
}

.btn {
  border: none;
  padding: 8px 15px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s ease;
}

.btn-primary {
  background-color: #FC703C;
  color: white;
}

.btn-success {
  background-color: #5D0703;
  color: white;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(252, 112, 60, 0.3);
}

@media print {
  .receipt-actions {
    display: none;
  }
  
  .receipt-container {
    box-shadow: none;
    padding: 0;
  }
}
</style>