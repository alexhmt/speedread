/**
 * Hook для обработки горячих клавиш RSVP Reader.
 * @module hooks/useKeyboardShortcuts
 */

import { useEffect, useCallback } from 'react';

import { useReader } from './useReader';
import { useReaderStore } from '../stores/readerStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useFullscreen } from './useFullscreen';

/**
 * Шаг изменения WPM при нажатии стрелок вверх/вниз.
 */
const WPM_STEP = 25;

/**
 * Hook для обработки горячих клавиш RSVP Reader.
 *
 * Горячие клавиши:
 * - Space: Play/Pause
 * - ArrowLeft: Предыдущее слово
 * - ArrowRight: Следующее слово
 * - Shift+ArrowLeft: Предыдущее предложение
 * - Shift+ArrowRight: Следующее предложение
 * - Home: В начало
 * - End: В конец
 * - ArrowUp: +25 WPM
 * - ArrowDown: -25 WPM
 * - F: Fullscreen toggle
 *
 * Не срабатывает если фокус в textarea/input.
 *
 * @example
 * ```tsx
 * function App() {
 *   useKeyboardShortcuts();
 *   return <Reader />;
 * }
 * ```
 */
export function useKeyboardShortcuts(): void {
  const { isPlaying, play, pause, next, prev, goTo, totalWords } = useReader();
  const nextSentence = useReaderStore((state) => state.nextSentence);
  const prevSentence = useReaderStore((state) => state.prevSentence);

  const wpm = useSettingsStore((state) => state.wpm);
  const setWpm = useSettingsStore((state) => state.setWpm);

  const { toggleFullscreen } = useFullscreen();

  /**
   * Проверяет, находится ли фокус в элементе ввода текста.
   */
  const isInputFocused = useCallback((): boolean => {
    const activeElement = document.activeElement;
    if (!activeElement) return false;

    const tagName = activeElement.tagName.toLowerCase();
    if (tagName === 'textarea' || tagName === 'input') {
      return true;
    }

    // Проверяем contenteditable
    if (activeElement.getAttribute('contenteditable') === 'true') {
      return true;
    }

    return false;
  }, []);

  /**
   * Обработчик нажатия клавиш.
   */
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Не обрабатываем если фокус в поле ввода
      if (isInputFocused()) {
        return;
      }

      const { key, shiftKey } = event;

      switch (key) {
        case ' ':
          // Space: Play/Pause
          event.preventDefault();
          if (isPlaying) {
            pause();
          } else {
            play();
          }
          break;

        case 'ArrowLeft':
          event.preventDefault();
          if (shiftKey) {
            // Shift+ArrowLeft: Предыдущее предложение
            prevSentence();
          } else {
            // ArrowLeft: Предыдущее слово
            prev();
          }
          break;

        case 'ArrowRight':
          event.preventDefault();
          if (shiftKey) {
            // Shift+ArrowRight: Следующее предложение
            nextSentence();
          } else {
            // ArrowRight: Следующее слово
            next();
          }
          break;

        case 'Home':
          // Home: В начало
          event.preventDefault();
          goTo(0);
          break;

        case 'End':
          // End: В конец
          event.preventDefault();
          if (totalWords > 0) {
            goTo(totalWords - 1);
          }
          break;

        case 'ArrowUp':
          // ArrowUp: +25 WPM
          event.preventDefault();
          setWpm(wpm + WPM_STEP);
          break;

        case 'ArrowDown':
          // ArrowDown: -25 WPM
          event.preventDefault();
          setWpm(wpm - WPM_STEP);
          break;

        case 'f':
        case 'F':
          // F: Toggle fullscreen
          event.preventDefault();
          toggleFullscreen();
          break;

        default:
          // Не обрабатываем другие клавиши
          break;
      }
    },
    [
      isInputFocused,
      isPlaying,
      play,
      pause,
      next,
      prev,
      nextSentence,
      prevSentence,
      goTo,
      totalWords,
      wpm,
      setWpm,
      toggleFullscreen,
    ]
  );

  /**
   * Effect для подписки на события клавиатуры.
   */
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}

export default useKeyboardShortcuts;
