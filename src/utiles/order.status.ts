export enum OrderStatus {
  PENDING = 'pending', // قيد الانتظار
  PROCESSING = 'processing', // جاري التحضير
  SHIPPED = 'shipped', // تم الشحن
  DELIVERED = 'delivered', // تم التوصيل
  CANCELLED = 'cancelled', // ملغي
}
