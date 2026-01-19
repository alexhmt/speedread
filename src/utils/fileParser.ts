/**
 * Утилиты для парсинга загружаемых файлов.
 * @module utils/fileParser
 */

/** Разрешённые расширения файлов */
const ALLOWED_EXTENSIONS = ['.txt'];

/** Максимальный размер файла (10 МБ) */
const MAX_FILE_SIZE = 10 * 1024 * 1024;

/**
 * Ошибка парсинга файла.
 */
export class FileParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FileParseError';
  }
}

/**
 * Проверяет, имеет ли файл разрешённое расширение.
 *
 * @param fileName - Имя файла
 * @returns true, если расширение разрешено
 */
function hasValidExtension(fileName: string): boolean {
  const lowerName = fileName.toLowerCase();
  return ALLOWED_EXTENSIONS.some(ext => lowerName.endsWith(ext));
}

/**
 * Парсит текстовый файл (.txt) и возвращает его содержимое.
 *
 * @param file - Объект File для парсинга
 * @returns Promise с текстовым содержимым файла
 * @throws {FileParseError} Если файл имеет неверное расширение или не может быть прочитан
 *
 * @example
 * ```ts
 * const fileInput = document.querySelector('input[type="file"]');
 * const file = fileInput.files[0];
 * const text = await parseTxtFile(file);
 * console.log(text);
 * ```
 */
export async function parseTxtFile(file: File): Promise<string> {
  // Валидация расширения
  if (!hasValidExtension(file.name)) {
    throw new FileParseError(
      `Неподдерживаемый формат файла. Разрешены только: ${ALLOWED_EXTENSIONS.join(', ')}`
    );
  }

  // Валидация размера
  if (file.size > MAX_FILE_SIZE) {
    throw new FileParseError(
      `Файл слишком большой. Максимальный размер: ${MAX_FILE_SIZE / 1024 / 1024} МБ`
    );
  }

  // Валидация пустого файла
  if (file.size === 0) {
    throw new FileParseError('Файл пуст');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result === 'string') {
        resolve(result);
      } else {
        reject(new FileParseError('Не удалось прочитать содержимое файла'));
      }
    };

    reader.onerror = () => {
      reject(new FileParseError('Ошибка при чтении файла'));
    };

    // Читаем как текст в кодировке UTF-8
    reader.readAsText(file, 'UTF-8');
  });
}
