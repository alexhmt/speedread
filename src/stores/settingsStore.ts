/**
 * Zustand store для настроек RSVP Reader.
 * Включает persist middleware для сохранения в localStorage.
 * @module stores/settingsStore
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { THEMES, type ThemeName } from '../types';

/**
 * Состояние настроек RSVP Reader.
 */
export interface SettingsState {
  /** Слов в минуту (100-1000) */
  wpm: number;

  /** Размер шрифта в пикселях (16-72) */
  fontSize: number;

  /** Семейство шрифта */
  fontFamily: string;

  /** Текущая тема */
  theme: ThemeName;

  /** Цвет текста */
  textColor: string;

  /** Цвет фона */
  backgroundColor: string;

  /** Акцентный цвет */
  accentColor: string;

  /** Цвет поверхностей */
  surfaceColor: string;

  /** Количество слов на экране (1-3) */
  wordsPerDisplay: number;

  /** Показывать ORP-точку */
  showORP: boolean;

  /** Позиция ORP на экране в процентах (25-35) */
  orpPosition: number;

  /** Пауза при пунктуации в мс (0-500) */
  punctuationPause: number;

  /** Пауза при длинных словах в мс (0-300) */
  longWordPause: number;

  /** Пауза в конце предложения в мс (0-1000) */
  sentencePause: number;

  /** Пауза в конце абзаца в мс (0-2000) */
  paragraphPause: number;

  /** Показывать контекст (предыдущее/следующее слово) */
  showContext: boolean;
}

/**
 * Actions для изменения настроек.
 */
export interface SettingsActions {
  /** Установить WPM */
  setWpm: (wpm: number) => void;

  /** Установить размер шрифта */
  setFontSize: (size: number) => void;

  /** Установить семейство шрифта */
  setFontFamily: (font: string) => void;

  /** Установить цвет текста */
  setTextColor: (color: string) => void;

  /** Установить цвет фона */
  setBackgroundColor: (color: string) => void;

  /** Установить акцентный цвет */
  setAccentColor: (color: string) => void;

  /** Установить цвет поверхностей */
  setSurfaceColor: (color: string) => void;

  /** Установить тему */
  setTheme: (theme: ThemeName) => void;

  /** Установить количество слов на экране */
  setWordsPerDisplay: (count: number) => void;

  /** Показывать/скрывать ORP */
  setShowORP: (show: boolean) => void;

  /** Установить позицию ORP */
  setOrpPosition: (position: number) => void;

  /** Установить паузу при пунктуации */
  setPunctuationPause: (ms: number) => void;

  /** Установить паузу при длинных словах */
  setLongWordPause: (ms: number) => void;

  /** Установить паузу в конце предложения */
  setSentencePause: (ms: number) => void;

  /** Установить паузу в конце абзаца */
  setParagraphPause: (ms: number) => void;

  /** Показывать/скрывать контекст (пред./след. слово) */
  setShowContext: (show: boolean) => void;

  /** Сбросить все настройки к значениям по умолчанию */
  resetToDefaults: () => void;
}

/**
 * Значения настроек по умолчанию.
 */
export const DEFAULT_SETTINGS: SettingsState = {
  wpm: 300,
  fontSize: 32,
  fontFamily: 'system-ui',
  theme: 'dark',
  textColor: THEMES.dark.textColor,
  backgroundColor: THEMES.dark.backgroundColor,
  accentColor: THEMES.dark.accentColor,
  surfaceColor: THEMES.dark.surfaceColor,
  wordsPerDisplay: 1,
  showORP: true,
  orpPosition: 30,
  punctuationPause: 150,
  longWordPause: 50,
  sentencePause: 200,
  paragraphPause: 500,
  showContext: false,
};

/** Ключ для localStorage */
const STORAGE_KEY = 'rsvp-settings';

/**
 * Ограничивает значение в заданном диапазоне.
 *
 * @param value - Значение для ограничения
 * @param min - Минимальное значение
 * @param max - Максимальное значение
 * @returns Значение в пределах диапазона
 */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Zustand store для настроек RSVP Reader.
 * Автоматически сохраняется в localStorage.
 *
 * @example
 * // Использование в компоненте
 * const wpm = useSettingsStore(state => state.wpm);
 * const setWpm = useSettingsStore(state => state.setWpm);
 *
 * // Изменение настройки
 * setWpm(400);
 *
 * // Сброс к дефолтам
 * const resetToDefaults = useSettingsStore(state => state.resetToDefaults);
 * resetToDefaults();
 */
export const useSettingsStore = create<SettingsState & SettingsActions>()(
  persist(
    (set) => ({
      // Начальные значения
      ...DEFAULT_SETTINGS,

      // Actions
      setWpm: (wpm) =>
        set({ wpm: clamp(wpm, 100, 1000) }),

      setFontSize: (size) =>
        set({ fontSize: clamp(size, 16, 72) }),

      setFontFamily: (font) =>
        set({ fontFamily: font }),

      setTextColor: (color) =>
        set({ textColor: color }),

      setBackgroundColor: (color) =>
        set({ backgroundColor: color }),

      setAccentColor: (color) =>
        set({ accentColor: color }),

      setSurfaceColor: (color) =>
        set({ surfaceColor: color }),

      setTheme: (theme) =>
        set({
          theme,
          textColor: THEMES[theme].textColor,
          backgroundColor: THEMES[theme].backgroundColor,
          accentColor: THEMES[theme].accentColor,
          surfaceColor: THEMES[theme].surfaceColor,
        }),

      setWordsPerDisplay: (count) =>
        set({ wordsPerDisplay: clamp(count, 1, 3) }),

      setShowORP: (show) =>
        set({ showORP: show }),

      setOrpPosition: (position) =>
        set({ orpPosition: clamp(position, 25, 35) }),

      setPunctuationPause: (ms) =>
        set({ punctuationPause: clamp(ms, 0, 500) }),

      setLongWordPause: (ms) =>
        set({ longWordPause: clamp(ms, 0, 300) }),

      setSentencePause: (ms) =>
        set({ sentencePause: clamp(ms, 0, 1000) }),

      setParagraphPause: (ms) =>
        set({ paragraphPause: clamp(ms, 0, 2000) }),

      setShowContext: (show) =>
        set({ showContext: show }),

      resetToDefaults: () =>
        set(DEFAULT_SETTINGS),
    }),
    {
      name: STORAGE_KEY,
      // Сохраняем только state, не actions
      partialize: (state) => ({
        wpm: state.wpm,
        fontSize: state.fontSize,
        fontFamily: state.fontFamily,
        theme: state.theme,
        textColor: state.textColor,
        backgroundColor: state.backgroundColor,
        accentColor: state.accentColor,
        surfaceColor: state.surfaceColor,
        wordsPerDisplay: state.wordsPerDisplay,
        showORP: state.showORP,
        orpPosition: state.orpPosition,
        punctuationPause: state.punctuationPause,
        longWordPause: state.longWordPause,
        sentencePause: state.sentencePause,
        paragraphPause: state.paragraphPause,
        showContext: state.showContext,
      }),
    }
  )
);
