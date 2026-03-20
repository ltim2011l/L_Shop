import { Request, Response } from 'express';
import { readJSONFile, writeJSONFile } from '../utils/fileHelpers';
import { Cart, CartItem } from '../models/Cart';
import { Product } from '../models/Product';

export const getCart = (req: Request, res: Response) => {
    try {
        const userId = req.cookies.userId;
        
        if (!userId) {
            return res.status(401).json({ message: 'Необходима авторизация' });
        }

        const carts = readJSONFile<Cart>('cart.json');
        const products = readJSONFile<Product>('products.json');
        
        let userCart = carts.find(c => c.userId === Number(userId));
        
        if (!userCart) {
            return res.json({ 
                userId: Number(userId), 
                items: [], 
                updatedAt: new Date().toISOString() 
            });
        }

        const cartWithProducts = {
            ...userCart,
            items: userCart.items.map(item => {
                const product = products.find(p => p.id === item.productId);
                return {
                    ...item,
                    product: product || null
                };
            })
        };

        res.json(cartWithProducts);
    } catch (error) {
        console.error('Ошибка получения корзины:', error);
        res.status(500).json({ message: 'Ошибка при получении корзины' });
    }
};

export const addToCart = (req: Request, res: Response) => {
    try {
        const userId = req.cookies.userId;
        const { productId, quantity = 1 } = req.body;

        if (!userId) {
            return res.status(401).json({ message: 'Необходима авторизация' });
        }

        if (!productId) {
            return res.status(400).json({ message: 'Не указан товар' });
        }

        const products = readJSONFile<Product>('products.json');
        const product = products.find(p => p.id === productId);
        if (!product) {
            return res.status(404).json({ message: 'Товар не найден' });
        }

        const carts = readJSONFile<Cart>('cart.json');
        let userCart = carts.find(c => c.userId === Number(userId));

        if (!userCart) {
            userCart = {
                userId: Number(userId),
                items: [],
                updatedAt: new Date().toISOString()
            };
            carts.push(userCart);
        }

        const existingItem = userCart.items.find(item => item.productId === productId);
        
        if (existingItem) {
            // Если товар уже есть, увеличиваем количество
            existingItem.quantity += quantity;
        } else {
            // Если товара нет, добавляем
            userCart.items.push({ productId, quantity });
        }

        userCart.updatedAt = new Date().toISOString();

        writeJSONFile('cart.json', carts);

        res.json({ 
            message: 'Товар добавлен в корзину',
            cart: userCart 
        });
    } catch (error) {
        console.error('Ошибка добавления в корзину:', error);
        res.status(500).json({ message: 'Ошибка при добавлении в корзину' });
    }
};

export const updateCartItem = (req: Request, res: Response) => {
    try {
        const userId = req.cookies.userId;
        const productId = Number(req.params.productId);
        const { quantity } = req.body;

        if (!userId) {
            return res.status(401).json({ message: 'Необходима авторизация' });
        }

        if (!quantity || quantity < 1) {
            return res.status(400).json({ message: 'Количество должно быть больше 0' });
        }

        const carts = readJSONFile<Cart>('cart.json');
        const userCart = carts.find(c => c.userId === Number(userId));

        if (!userCart) {
            return res.status(404).json({ message: 'Корзина не найдена' });
        }

        const item = userCart.items.find(item => item.productId === productId);
        if (!item) {
            return res.status(404).json({ message: 'Товар не найден в корзине' });
        }

        item.quantity = quantity;
        userCart.updatedAt = new Date().toISOString();
        writeJSONFile('cart.json', carts);

        res.json({ 
            message: 'Количество обновлено',
            cart: userCart 
        });
    } catch (error) {
        console.error('Ошибка обновления корзины:', error);
        res.status(500).json({ message: 'Ошибка при обновлении корзины' });
    }
};

export const removeFromCart = (req: Request, res: Response) => {
    try {
        const userId = req.cookies.userId;
        const productId = Number(req.params.productId);

        if (!userId) {
            return res.status(401).json({ message: 'Необходима авторизация' });
        }

        const carts = readJSONFile<Cart>('cart.json');
        const userCart = carts.find(c => c.userId === Number(userId));

        if (!userCart) {
            return res.status(404).json({ message: 'Корзина не найдена' });
        }

        userCart.items = userCart.items.filter(item => item.productId !== productId);
        userCart.updatedAt = new Date().toISOString();
        writeJSONFile('cart.json', carts);

        res.json({ 
            message: 'Товар удален из корзины',
            cart: userCart 
        });
    } catch (error) {
        console.error('Ошибка удаления из корзины:', error);
        res.status(500).json({ message: 'Ошибка при удалении из корзины' });
    }
};

export const clearCart = (req: Request, res: Response) => {
    try {
        const userId = req.cookies.userId;

        if (!userId) {
            return res.status(401).json({ message: 'Необходима авторизация' });
        }

        const carts = readJSONFile<Cart>('cart.json');
        const userCart = carts.find(c => c.userId === Number(userId));

        if (userCart) {
            userCart.items = [];
            userCart.updatedAt = new Date().toISOString();
            writeJSONFile('cart.json', carts);
        }

        res.json({ message: 'Корзина очищена' });
    } catch (error) {
        console.error('Ошибка очистки корзины:', error);
        res.status(500).json({ message: 'Ошибка при очистке корзины' });
    }
};