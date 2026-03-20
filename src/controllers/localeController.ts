import { Request, Response } from 'express';

export const setLanguage = (req: Request, res: Response) => {
  const { lang } = req.body;
  
  if (lang !== 'ru' && lang !== 'en') {
    return res.status(400).json({ message: 'Язык должен быть ru или en' });
  }
  
  // Устанавливаем сессионную куку
  res.cookie('lang', lang, {
    httpOnly: true,
    sameSite: 'strict'
    // без maxAge - умрет при закрытии браузера
  });
  
  res.json({ message: 'Язык изменен', lang });
};

export const getCurrentLanguage = (req: Request, res: Response) => {
  const lang = req.cookies.lang || 'ru';
  res.json({ lang });
};