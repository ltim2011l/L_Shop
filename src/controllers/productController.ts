import { Request, Response } from 'express';
import { readJSONFile, writeJSONFile } from '../utils/fileHelpers';
import { Product } from '../models/Product';

// Получить все товары с фильтрацией, поиском и сортировкой
export const getAllProducts = (req: Request, res: Response) => {
  try {
    let products = readJSONFile<Product>('products.json');
    
    // 1. ПОИСК по названию или описанию
    const search = req.query.search as string;
    if (search) {
      const searchLower = search.toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        (p.description && p.description.toLowerCase().includes(searchLower))
      );
    }
    
    // 2. ФИЛЬТРАЦИЯ по категории
    const category = req.query.category as string;
    if (category) {
      products = products.filter(p => p.category === category);
    }
    
    // 3. ФИЛЬТРАЦИЯ по цене (мин и макс)
    const minPrice = req.query.minPrice as string;
    const maxPrice = req.query.maxPrice as string;
    
    if (minPrice) {
      products = products.filter(p => p.price >= Number(minPrice));
    }
    
    if (maxPrice) {
      products = products.filter(p => p.price <= Number(maxPrice));
    }
    
    // 4. ФИЛЬТРАЦИЯ по наличию
    const inStock = req.query.inStock as string;
    if (inStock === 'true') {
      products = products.filter(p => p.stock !== undefined && p.stock > 0);
    }
    
    // 5. СОРТИРОВКА
    const sort = req.query.sort as string;
    const order = req.query.order as string || 'asc';
    
    if (sort === 'price') {
      products.sort((a, b) => {
        if (order === 'asc') return a.price - b.price;
        return b.price - a.price;
      });
    } else if (sort === 'name') {
      products.sort((a, b) => {
        if (order === 'asc') return a.name.localeCompare(b.name);
        return b.name.localeCompare(a.name);
      });
    }
    
    res.json(products);
  } catch (error) {
    console.error('Ошибка при получении товаров:', error);
    res.status(500).json({ message: 'Ошибка при чтении товаров' });
  }
};

// Получить один товар по ID
export const getProductById = (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    const products = readJSONFile<Product>('products.json');
    const product = products.find(p => p.id === id);
    
    if (!product) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Ошибка при получении товара:', error);
    res.status(500).json({ message: 'Ошибка при получении товара' });
  }
};

// Получить все уникальные категории
export const getCategories = (req: Request, res: Response) => {
  try {
    const products = readJSONFile<Product>('products.json');
    const categories = [...new Set(products.map(p => p.category))];
    res.json(categories);
  } catch (error) {
    console.error('Ошибка при получении категорий:', error);
    res.status(500).json({ message: 'Ошибка при получении категорий' });
  }
};

// (ДЛЯ АДМИНА) Создать новый товар
export const createProduct = (req: Request, res: Response) => {
  try {
    // Проверка прав (админ)
    const userId = req.cookies.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Необходима авторизация' });
    }
    
    // Здесь потом добавим проверку на роль админа
    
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
      tags: tags || [] // добавляем теги (по умолчанию пустой массив)
    };
    
    products.push(newProduct);
    writeJSONFile('products.json', products);
    
    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Ошибка при создании товара:', error);
    res.status(500).json({ message: 'Ошибка при создании товара' });
  }
};
// (ДЛЯ АДМИНА) Обновить товар
export const updateProduct = (req: Request, res: Response) => {
  try {
    const userId = req.cookies.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Необходима авторизация' });
    }
    
    const id = parseInt(req.params.id as string);
    const products = readJSONFile<Product>('products.json');
    const productIndex = products.findIndex(p => p.id === id);
    
    if (productIndex === -1) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    
    // Обновляем только переданные поля
    const updatedProduct = {
      ...products[productIndex],
      ...req.body,
      id, // защита от изменения id
      tags: req.body.tags || products[productIndex].tags || [] // сохраняем теги
    };
    
    products[productIndex] = updatedProduct;
    writeJSONFile('products.json', products);
    
    res.json(updatedProduct);
  } catch (error) {
    console.error('Ошибка при обновлении товара:', error);
    res.status(500).json({ message: 'Ошибка при обновлении товара' });
  }
};
// (ДЛЯ АДМИНА) Удалить товар
export const deleteProduct = (req: Request, res: Response) => {
  try {
    const userId = req.cookies.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Необходима авторизация' });
    }
    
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