/**
 * Утилита для создания хэша текста.
 * Используется для идентификации текста при сохранении прогресса.
 * @module utils/textHash
 */

/**
 * Создает простой хэш для идентификации текста.
 * Использует алгоритм djb2 для хэширования.
 *
 * @param text - Текст для хэширования
 * @returns Хэш строка в формате "hash_length"
 *
 * @example
 * const hash = createTextHash("Hello, world!");
 * // => "5fa9c8b1_13"
 */
export function createTextHash(text: string): string {
  if (!text) {
    return 'empty_0';
  }

  // djb2 хэш-алгоритм
  let hash = 5381;
  const len = Math.min(text.length, 500); // Хэшируем первые 500 символов

  for (let i = 0; i < len; i++) {
    hash = ((hash << 5) + hash) ^ text.charCodeAt(i);
    hash = hash >>> 0; // Преобразуем в unsigned 32-bit
  }

  // Возвращаем хэш + длину текста для уникальности
  return `${hash.toString(16)}_${text.length}`;
}
