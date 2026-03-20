import { Request, Response } from 'express';
import { readJSONFile, writeJSONFile } from '../utils/fileHelpers';
import { Comment } from '../models/Comment';
import { User } from '../models/User';
import { Product } from '../models/Product';

// Получить комментарии к товару
export const getProductComments = (req: Request, res: Response) => {
  try {
    const productId = parseInt(req.params.productId as string);
    const comments = readJSONFile<Comment>('comments.json');
    
    const productComments = comments
      .filter(c => c.productId === productId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // Вычисляем среднюю оценку
    const ratings = productComments.map(c => c.rating);
    const averageRating = ratings.length > 0
      ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
      : 0;
    
    res.json({
      comments: productComments,
      averageRating: Math.round(averageRating * 10) / 10, // округляем до 1 знака
      totalComments: productComments.length
    });
  } catch (error) {
    console.error('Ошибка при получении комментариев:', error);
    res.status(500).json({ message: 'Ошибка при получении комментариев' });
  }
};

// Добавить комментарий (только для авторизованных)
export const addComment = (req: Request, res: Response) => {
  try {
    const userId = req.cookies.userId;
    
    if (!userId) {
      return res.status(401).json({ message: 'Необходима авторизация' });
    }
    
    const productId = parseInt(req.params.productId as string);
    const { rating, text } = req.body;
    
    // Валидация
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Оценка должна быть от 1 до 5' });
    }
    
    if (!text || text.trim().length < 3) {
      return res.status(400).json({ message: 'Комментарий должен содержать минимум 3 символа' });
    }
    
    // Получаем информацию о пользователе
    const users = readJSONFile<User>('users.json');
    const user = users.find(u => u.id === Number(userId));
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    // Проверяем, существует ли товар
    const products = readJSONFile<Product>('products.json');
    const product = products.find(p => p.id === productId);
    
    if (!product) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    
    // Создаём комментарий
    const comments = readJSONFile<Comment>('comments.json');
    
    const newComment: Comment = {
      id: comments.length + 1,
      productId,
      userId: Number(userId),
      userName: user.name,
      rating: Number(rating),
      text: text.trim(),
      createdAt: new Date().toISOString()
    };
    
    comments.push(newComment);
    writeJSONFile('comments.json', comments);
    
    res.status(201).json(newComment);
  } catch (error) {
    console.error('Ошибка при добавлении комментария:', error);
    res.status(500).json({ message: 'Ошибка при добавлении комментария' });
  }
};

// Удалить комментарий (только автор или админ)
export const deleteComment = (req: Request, res: Response) => {
  try {
    const userId = req.cookies.userId;
    const commentId = parseInt(req.params.commentId as string);
    
    if (!userId) {
      return res.status(401).json({ message: 'Необходима авторизация' });
    }
    
    // Проверяем роль пользователя
    const users = readJSONFile<User>('users.json');
    const user = users.find(u => u.id === Number(userId));
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    const comments = readJSONFile<Comment>('comments.json');
    const commentIndex = comments.findIndex(c => c.id === commentId);
    
    if (commentIndex === -1) {
      return res.status(404).json({ message: 'Комментарий не найден' });
    }
    
    // Проверяем права (автор комментария или админ)
    if (comments[commentIndex].userId !== Number(userId) && user.role !== 'admin') {
      return res.status(403).json({ message: 'Нет прав для удаления этого комментария' });
    }
    
    comments.splice(commentIndex, 1);
    writeJSONFile('comments.json', comments);
    
    res.json({ message: 'Комментарий удален' });
  } catch (error) {
    console.error('Ошибка при удалении комментария:', error);
    res.status(500).json({ message: 'Ошибка при удалении комментария' });
  }
};