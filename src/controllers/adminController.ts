import { Request, Response } from 'express';
import { readJSONFile, writeJSONFile } from '../utils/fileHelpers';
import { Product } from '../models/Product';

// Создать товар (только для админа)
export const createProduct = (req: Request, res: Response) => {
  try {
    const { name, price, category, description, stock = 0, tags = [] } = req.body;
    
    if (!name || !price || !category) {
      return res.status(400).json({ message: 'Название, цена и категория обязательны' });
    }
    
    const products = readJSONFile<Product>('products.json');
    
    const newProduct: Product = {
      id: products.length + 1,
      name,
      price: Number(price),
      category,
      description: description || '',
      stock: Number(stock),
      tags: tags || []
    };
    
    products.push(newProduct);
    writeJSONFile('products.json', products);
    
    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Ошибка при создании товара:', error);
    res.status(500).json({ message: 'Ошибка при создании товара' });
  }
};

// Обновить товар (только для админа)
export const updateProduct = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const products = readJSONFile<Product>('products.json');
    const productIndex = products.findIndex(p => p.id === id);
    
    if (productIndex === -1) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    
    const updatedProduct = {
      ...products[productIndex],
      ...req.body,
      id,
      tags: req.body.tags || products[productIndex].tags || []
    };
    
    products[productIndex] = updatedProduct;
    writeJSONFile('products.json', products);
    
    res.json(updatedProduct);
  } catch (error) {
    console.error('Ошибка при обновлении товара:', error);
    res.status(500).json({ message: 'Ошибка при обновлении товара' });
  }
};

// Удалить товар (только для админа)
export const deleteProduct = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    let products = readJSONFile<Product>('products.json');
    
    const initialLength = products.length;
    products = products.filter(p => p.id !== id);
    
    if (products.length === initialLength) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    
    writeJSONFile('products.json', products);
    
    res.json({ message: 'Товар удален' });
  } catch (error) {
    console.error('Ошибка при удалении товара:', error);
    res.status(500).json({ message: 'Ошибка при удалении товара' });
  }
};

// Получить всех пользователей (только для админа)
export const getUsers = (req: Request, res: Response) => {
  try {
    const users = readJSONFile<any>('users.json');
    // Убираем пароли из ответа
    const usersWithoutPasswords = users.map(({ password, ...user }) => user);
    res.json(usersWithoutPasswords);
  } catch (error) {
    console.error('Ошибка при получении пользователей:', error);
    res.status(500).json({ message: 'Ошибка при получении пользователей' });
  }
};

// Изменить роль пользователя (только для админа)
export const changeUserRole = (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id as string);
    const { role } = req.body;
    
    if (role !== 'user' && role !== 'admin') {
      return res.status(400).json({ message: 'Роль должна быть user или admin' });
    }
    
    const users = readJSONFile<any>('users.json');
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    users[userIndex].role = role;
    writeJSONFile('users.json', users);
    
    const { password, ...userWithoutPassword } = users[userIndex];
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('Ошибка при изменении роли:', error);
    res.status(500).json({ message: 'Ошибка при изменении роли' });
  }
};