import fs from 'fs';
import path from 'path';

/**
 * Читает данные из JSON файла
 * @template T - Тип данных в файле
 * @param {string} filename - Имя файла (например, 'users.json')
 * @returns {T[]} Массив данных указанного типа
 * @example
 * const users = readJSONFile<User>('users.json');
 */
export function readJSONFile<T>(filename: string): T[] {
  try {
    const filePath = path.join(__dirname, '../data', filename);
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

/**
 * Записывает данные в JSON файл
 * @template T - Тип данных для записи
 * @param {string} filename - Имя файла (например, 'users.json')
 * @param {T[]} data - Массив данных для записи
 * @example
 * writeJSONFile<User>('users.json', users);
 */
export function writeJSONFile<T>(filename: string, data: T[]): void {
  const filePath = path.join(__dirname, '../data', filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}