import { Request, Response, NextFunction } from 'express';
import { readJSONFile } from '../utils/fileHelpers';
import { User } from '../models/User';

// Проверка авторизации
export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.cookies.userId;
  
  if (!userId) {
    return res.status(401).json({ message: 'Необходима авторизация' });
  }
  
  next();
};

// Проверка роли администратора
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.cookies.userId;
  
  if (!userId) {
    return res.status(401).json({ message: 'Необходима авторизация' });
  }
  
  const users = readJSONFile<User>('users.json');
  const user = users.find(u => u.id === Number(userId));
  
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ запрещен. Требуются права администратора' });
  }
  
  next();
};