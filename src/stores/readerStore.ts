/**
 * Zustand store для состояния чтения RSVP Reader.
 * @module stores/readerStore
 */

import { create } from 'zustand';

import type { ParsedWord } from '../types';
import { parseText } from '../utils/textProcessor';

/**
 * Состояние чтения.
 */
export interface ReaderState {
  /** Исходный текст */
  text: string;

  /** Разобранные слова с метаданными */
  words: ParsedWord[];

  /** Текущий индекс слова */
  currentIndex: number;

  /** Воспроизведение активно */
  isPlaying: boolean;
}

/**
 * Actions для управления чтением.
 */
export interface ReaderActions {
  /** Установить текст (автоматически парсит) */
  setText: (text: string) => void;

  /** Начать воспроизведение */
  play: () => void;

  /** Пауза */
  pause: () => void;

  /** Стоп и сброс к началу */
  stop: () => void;

  /** Перейти к следующему слову */
  next: () => void;

  /** Перейти к предыдущему слову */
  prev: () => void;

  /** Перейти к указанному индексу */
  goTo: (index: number) => void;

  /** Перейти к следующему предложению */
  nextSentence: () => void;

  /** Перейти к предыдущему предложению */
  prevSentence: () => void;

  /** Перейти к следующему абзацу */
  nextParagraph: () => void;

  /** Перейти к предыдущему абзацу */
  prevParagraph: () => void;

  /** Полный сброс состояния */
  reset: () => void;
}

/**
 * Начальное состояние.
 */
const INITIAL_STATE: ReaderState = {
  text: '',
  words: [],
  currentIndex: 0,
  isPlaying: false,
};

/**
 * Zustand store для состояния чтения RSVP Reader.
 *
 * @example
 * // Использование в компоненте
 * const { words, currentIndex, isPlaying } = useReaderStore();
 * const { setText, play, pause, next, prev } = useReaderStore();
 *
 * // Загрузка текста
 * setText("Hello, world! This is a test.");
 *
 * // Управление воспроизведением
 * play();
 * pause();
 *
 * // Навигация
 * next();
 * prev();
 * goTo(10);
 */
export const useReaderStore = create<ReaderState & ReaderActions>((set, get) => ({
  // Начальное состояние
  ...INITIAL_STATE,

  // Actions
  setText: (text) => {
    const words = parseText(text);
    set({
      text,
      words,
      currentIndex: 0,
      isPlaying: false,
    });
  },

  play: () => {
    const { words, currentIndex } = get();
    // Не воспроизводим, если нет слов или достигли конца
    if (words.length === 0 || currentIndex >= words.length) {
      return;
    }
    set({ isPlaying: true });
  },

  pause: () => {
    set({ isPlaying: false });
  },

  stop: () => {
    set({ isPlaying: false, currentIndex: 0 });
  },

  next: () => {
    const { words, currentIndex } = get();
    if (currentIndex < words.length - 1) {
      set({ currentIndex: currentIndex + 1 });
    }
  },

  prev: () => {
    const { currentIndex } = get();
    if (currentIndex > 0) {
      set({ currentIndex: currentIndex - 1 });
    }
  },

  goTo: (index) => {
    const { words } = get();
    if (index >= 0 && index < words.length) {
      set({ currentIndex: index });
    }
  },

  nextSentence: () => {
    const { words, currentIndex } = get();
    if (words.length === 0) return;

    const currentWord = words[currentIndex];
    const currentSentence = currentWord.sentenceIndex;

    // Ищем первое слово следующего предложения
    const nextSentenceStart = words.findIndex(
      (w) => w.sentenceIndex > currentSentence
    );

    if (nextSentenceStart !== -1) {
      set({ currentIndex: nextSentenceStart });
    }
  },

  prevSentence: () => {
    const { words, currentIndex } = get();
    if (words.length === 0) return;

    const currentWord = words[currentIndex];
    const currentSentence = currentWord.sentenceIndex;

    // Если мы в начале текущего предложения, переходим к предыдущему
    // Иначе переходим к началу текущего предложения
    const currentSentenceStart = words.findIndex(
      (w) => w.sentenceIndex === currentSentence
    );

    if (currentIndex > currentSentenceStart) {
      // Переход к началу текущего предложения
      set({ currentIndex: currentSentenceStart });
    } else if (currentSentence > 0) {
      // Переход к началу предыдущего предложения
      const prevSentenceStart = words.findIndex(
        (w) => w.sentenceIndex === currentSentence - 1
      );
      if (prevSentenceStart !== -1) {
        set({ currentIndex: prevSentenceStart });
      }
    }
  },

  nextParagraph: () => {
    const { words, currentIndex } = get();
    if (words.length === 0) return;

    const currentWord = words[currentIndex];
    const currentParagraph = currentWord.paragraphIndex;

    // Ищем первое слово следующего абзаца
    const nextParagraphStart = words.findIndex(
      (w) => w.paragraphIndex > currentParagraph
    );

    if (nextParagraphStart !== -1) {
      set({ currentIndex: nextParagraphStart });
    }
  },

  prevParagraph: () => {
    const { words, currentIndex } = get();
    if (words.length === 0) return;

    const currentWord = words[currentIndex];
    const currentParagraph = currentWord.paragraphIndex;

    // Если мы в начале текущего абзаца, переходим к предыдущему
    // Иначе переходим к началу текущего абзаца
    const currentParagraphStart = words.findIndex(
      (w) => w.paragraphIndex === currentParagraph
    );

    if (currentIndex > currentParagraphStart) {
      // Переход к началу текущего абзаца
      set({ currentIndex: currentParagraphStart });
    } else if (currentParagraph > 0) {
      // Переход к началу предыдущего абзаца
      const prevParagraphStart = words.findIndex(
        (w) => w.paragraphIndex === currentParagraph - 1
      );
      if (prevParagraphStart !== -1) {
        set({ currentIndex: prevParagraphStart });
      }
    }
  },

  reset: () => {
    set(INITIAL_STATE);
  },
}));
