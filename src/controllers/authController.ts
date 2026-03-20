import { Request, Response } from 'express';
import { readJSONFile, writeJSONFile } from '../utils/fileHelpers';
import { User } from '../models/User';

// Вход пользователя
export const login = (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email и пароль обязательны' });
    }

    const users = readJSONFile<User>('users.json');
    const user = users.find(u => u.email === email);

    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Неверный email или пароль' });
    }

    // Устанавливаем куку
    res.cookie('userId', user.id, {
      maxAge: 10 * 60 * 1000, // 10 минут
      httpOnly: true,
      sameSite: 'strict'
    });

    // Отправляем ответ без пароля
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);

  } catch (error) {
    console.error('Ошибка входа:', error);
    res.status(500).json({ message: 'Ошибка при входе' });
  }
};

// Выход пользователя
export const logout = (req: Request, res: Response) => {
  res.clearCookie('userId');
  res.json({ message: 'Выход выполнен' });
};

// Проверка текущего пользователя
export const getCurrentUser = (req: Request, res: Response) => {
  try {
    const userId = req.cookies.userId;
    
    if (!userId) {
      return res.status(401).json({ message: 'Не авторизован' });
    }

    const users = readJSONFile<User>('users.json');
    const user = users.find(u => u.id === Number(userId));

    if (!user) {
      res.clearCookie('userId');
      return res.status(401).json({ message: 'Пользователь не найден' });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);

  } catch (error) {
    console.error('Ошибка проверки пользователя:', error);
    res.status(500).json({ message: 'Ошибка при проверке пользователя' });
  }
};

export const register = (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Все поля обязательны' });
    }

    const users = readJSONFile<User>('users.json');

    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
    }

    const newUser: User = {
  id: users.length + 1,
  email,
  password,
  name,
  role: 'user', // по умолчанию обычный пользователь
  createdAt: new Date().toISOString()
};

    users.push(newUser);
    writeJSONFile('users.json', users);

    res.cookie('userId', newUser.id, {
      maxAge: 10 * 60 * 1000, 
      httpOnly: true, 
      sameSite: 'strict'
    });

    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);

  } catch (error) {
    console.error('Ошибка регистрации:', error);
    
    res.status(500).json({ 
      message: 'Ошибка при регистрации',
      error: error instanceof Error ? error.message : 'Неизвестная ошибка'
    });
  }
};