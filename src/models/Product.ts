export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  description: string;
  stock?: number;
  tags?: string[]; // скрытые теги для рекомендаций
}