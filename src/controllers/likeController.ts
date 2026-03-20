import { Request, Response } from 'express';
import { readJSONFile, writeJSONFile } from '../utils/fileHelpers';
import { Like } from '../models/Like';
import { Product } from '../models/Product';

// Поставить лайк товару
export const likeProduct = (req: Request, res: Response) => {
  try {
    const userId = req.cookies.userId;
    // ИСПРАВЛЕНО: добавляем as string
    const productId = parseInt(req.params.productId as string);

    if (!userId) {
      return res.status(401).json({ message: 'Необходима авторизация' });
    }

    // Получаем товары
    const products = readJSONFile<Product>('products.json');
    const product = products.find(p => p.id === productId);

    if (!product) {
      return res.status(404).json({ message: 'Товар не найден' });
    }

    // Получаем лайки
    const likes = readJSONFile<Like>('likes.json');

    // Проверяем, не ставил ли пользователь уже лайк этому товару
    const existingLike = likes.find(l => l.userId === Number(userId) && l.productId === productId);
    
    if (existingLike) {
      // Убираем лайк (дизлайк)
      const updatedLikes = likes.filter(l => !(l.userId === Number(userId) && l.productId === productId));
      writeJSONFile('likes.json', updatedLikes);
      return res.json({ message: 'Лайк убран', liked: false });
    }

    // Добавляем лайк
    const newLike: Like = {
      userId: Number(userId),
      productId,
      tags: product.tags || [],
      createdAt: new Date().toISOString()
    };

    likes.push(newLike);
    writeJSONFile('likes.json', likes);

    res.json({ message: 'Лайк поставлен', liked: true });
  } catch (error) {
    console.error('Ошибка при лайке:', error);
    res.status(500).json({ message: 'Ошибка при обработке лайка' });
  }
};

// Получить рекомендации для пользователя
export const getRecommendations = (req: Request, res: Response) => {
  try {
    const userId = req.cookies.userId;
    const products = readJSONFile<Product>('products.json');
    
    if (!userId) {
      // Для неавторизованных возвращаем случайные товары
      const shuffled = [...products].sort(() => 0.5 - Math.random());
      return res.json(shuffled.slice(0, 3));
    }

    const likes = readJSONFile<Like>('likes.json');

    // Получаем теги, которые лайкал пользователь (учитываем только последние 7 дней)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const userLikes = likes.filter((l: Like) => 
      l.userId === Number(userId) && 
      new Date(l.createdAt) > sevenDaysAgo
    );

    // Собираем все теги, которые лайкал пользователь
    const likedTags = new Set<string>();
    userLikes.forEach((like: Like) => {
      if (like.tags && Array.isArray(like.tags)) {
        like.tags.forEach((tag: string) => likedTags.add(tag));
      }
    });

    if (likedTags.size === 0) {
      // Если нет лайков, возвращаем популярные товары (с большим stock)
      const popular = [...products].sort((a, b) => (b.stock || 0) - (a.stock || 0));
      return res.json(popular.slice(0, 3));
    }

    // Находим товары с такими же тегами, исключая те, что уже лайкал
    const likedProductIds = new Set(userLikes.map((l: Like) => l.productId));
    
    const recommendations = products
      .filter(p => !likedProductIds.has(p.id)) // исключаем уже лайкнутые
      .map(p => {
        // Считаем, сколько тегов совпадает
        const matchCount = p.tags ? p.tags.filter((tag: string) => likedTags.has(tag)).length : 0;
        return { product: p, matchCount };
      })
      .filter(item => item.matchCount > 0) // только с совпадениями
      .sort((a, b) => b.matchCount - a.matchCount) // по убыванию совпадений
      .map(item => item.product);

    // Возвращаем топ-3 рекомендации
    res.json(recommendations.slice(0, 3));
  } catch (error) {
    console.error('Ошибка при получении рекомендаций:', error);
    res.status(500).json({ message: 'Ошибка при получении рекомендаций' });
  }
};