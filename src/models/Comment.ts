export interface Comment {
  id: number;
  productId: number;
  userId: number;
  userName: string;
  rating: number; // оценка от 1 до 5
  text: string;
  createdAt: string;
}