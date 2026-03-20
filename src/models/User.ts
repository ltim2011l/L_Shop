export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
  role: 'user' | 'admin'; // добавляем роль
  createdAt: string;
}