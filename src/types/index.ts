/**
 * Типы для RSVP Reader
 * @module types
 */

/**
 * Название темы.
 */
export type ThemeName = 'dark' | 'light' | 'sepia';

/**
 * Цвета темы.
 */
export interface ThemeColors {
  /** Цвет фона */
  backgroundColor: string;
  /** Цвет текста */
  textColor: string;
  /** Акцентный цвет (кнопки, выделения) */
  accentColor: string;
  /** Цвет поверхностей (header, panels) */
  surfaceColor: string;
}

/**
 * Конфигурация тем приложения.
 */
export const THEMES: Record<ThemeName, ThemeColors> = {
  dark: {
    backgroundColor: '#1a1a2e',
    textColor: '#ffffff',
    accentColor: '#e94560',
    surfaceColor: '#16213e',
  },
  light: {
    backgroundColor: '#ffffff',
    textColor: '#1a1a2e',
    accentColor: '#e94560',
    surfaceColor: '#f5f5f5',
  },
  sepia: {
    backgroundColor: '#f4ecd8',
    textColor: '#5c4b37',
    accentColor: '#8b4513',
    surfaceColor: '#e8dcc8',
  },
};

/**
 * Представляет слово с метаданными для RSVP-отображения.
 */
export interface ParsedWord {
  /** Само слово */
  word: string;
  /** Индекс слова в общем массиве */
  index: number;
  /** Индекс предложения */
  sentenceIndex: number;
  /** Индекс абзаца */
  paragraphIndex: number;
  /** Есть пунктуация (запятая, точка с запятой и т.д.) */
  hasPunctuation: boolean;
  /** Длина > 8 символов */
  isLongWord: boolean;
  /** Конец предложения (. ! ?) */
  isEndOfSentence: boolean;
  /** Конец абзаца */
  isEndOfParagraph: boolean;
  /** Индекс ORP-буквы (Optimal Recognition Point) */
  orpIndex: number;
}

/**
 * Настройки RSVP Reader.
 */
export interface Settings {
  /** Слов в минуту */
  wpm: number;
  /** Размер шрифта в пикселях */
  fontSize: number;
  /** Семейство шрифта */
  fontFamily: string;
  /** Цвет текста */
  textColor: string;
  /** Цвет фона */
  backgroundColor: string;
  /** Количество слов на экране */
  wordsPerDisplay: number;
  /** Пауза при пунктуации (множитель) */
  punctuationPause: number;
  /** Пауза при длинных словах (множитель) */
  longWordPause: number;
  /** Пауза в конце предложения (множитель) */
  sentencePause: number;
  /** Пауза в конце абзаца (множитель) */
  paragraphPause: number;
  /** Показывать ORP-точку */
  showORP: boolean;
  /** Позиция ORP на экране (проценты) */
  orpPosition: number;
}
