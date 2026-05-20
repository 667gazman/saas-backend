/**
 * Order types
 */

export enum PaymentMethodEnum {
  CASH_ON_DELIVERY = 'cash_on_delivery',
  ONLINE = 'online',
}

export enum DeliveryMethodEnum {
  PICKUP = 'pickup',
  DELIVERY = 'delivery',
}

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  customerNotes?: string;
  paymentMethod: PaymentMethodEnum;
  deliveryMethod: DeliveryMethodEnum;
  orderItems: OrderItemInput[];
}

export interface OrderItemInput {
  productId: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  merchantId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  status: string;
  totalAmount: number;
  paymentMethod: string;
  deliveryMethod: string;
  createdAt: Date;
  updatedAt: Date;
  orderItems?: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data: Order;
}

export interface ListOrdersResponse {
  success: boolean;
  data: {
    orders: Order[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}