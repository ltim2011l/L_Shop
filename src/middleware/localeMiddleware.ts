import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';

// Загружаем файлы локализации
const ru = JSON.parse(fs.readFileSync(path.join(__dirname, '../locales/ru.json'), 'utf-8'));
const en = JSON.parse(fs.readFileSync(path.join(__dirname, '../locales/en.json'), 'utf-8'));

const locales = { ru, en };

declare global {
  namespace Express {
    interface Request {
      t: (key: string) => string;
    }
  }
}

export const localeMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Определяем язык из куки или заголовка
  let lang = req.cookies.lang as string;
  
  if (!lang) {
    // Определяем по заголовку Accept-Language
    const acceptLang = req.headers['accept-language'] || '';
    lang = acceptLang.startsWith('ru') ? 'ru' : 'en';
  }
  
  // Сохраняем язык в куку (сессионную - без maxAge)
  res.cookie('lang', lang, {
    httpOnly: true,
    sameSite: 'strict'
    // без maxAge - значит сессионная, умрет при закрытии браузера
  });
  
  // Добавляем функцию перевода в request
  req.t = (key: string): string => {
    const keys = key.split('.');
    let value: any = locales[lang as keyof typeof locales];
    
    for (const k of keys) {
      if (value && value[k]) {
        value = value[k];
      } else {
        // Если нет в выбранном языке, пробуем русский
        value = locales.ru;
        for (const fallbackKey of keys) {
          value = value?.[fallbackKey];
        }
        return value || key;
      }
    }
    
    return value || key;
  };
  
  next();
};