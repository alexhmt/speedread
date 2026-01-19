/**
 * Hook для управления полноэкранным режимом.
 * @module hooks/useFullscreen
 */

import { useState, useEffect, useCallback } from 'react';

/**
 * Интерфейс возвращаемого значения useFullscreen hook.
 */
export interface UseFullscreenReturn {
  /** Текущее состояние fullscreen */
  isFullscreen: boolean;
  /** Переключить fullscreen режим */
  toggleFullscreen: () => void;
  /** Войти в fullscreen режим */
  enterFullscreen: () => void;
  /** Выйти из fullscreen режима */
  exitFullscreen: () => void;
  /** Поддерживается ли fullscreen API браузером */
  isSupported: boolean;
}

/**
 * Hook для управления полноэкранным режимом браузера.
 *
 * Использует стандартный Fullscreen API.
 * Автоматически отслеживает изменения fullscreen состояния.
 *
 * @returns Объект с состоянием и методами управления fullscreen
 *
 * @example
 * ```tsx
 * function App() {
 *   const { isFullscreen, toggleFullscreen } = useFullscreen();
 *
 *   return (
 *     <button onClick={toggleFullscreen}>
 *       {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
 *     </button>
 *   );
 * }
 * ```
 */
export function useFullscreen(): UseFullscreenReturn {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  /**
   * Проверяет поддержку Fullscreen API.
   */
  const isSupported = typeof document !== 'undefined' &&
    typeof document.documentElement.requestFullscreen === 'function';

  /**
   * Обновляет состояние на основе текущего fullscreen элемента.
   */
  const updateFullscreenState = useCallback(() => {
    setIsFullscreen(document.fullscreenElement !== null);
  }, []);

  /**
   * Входит в полноэкранный режим.
   */
  const enterFullscreen = useCallback(async () => {
    if (!isSupported) {
      console.warn('Fullscreen API is not supported in this browser');
      return;
    }

    try {
      await document.documentElement.requestFullscreen();
    } catch (error) {
      console.error('Failed to enter fullscreen:', error);
    }
  }, [isSupported]);

  /**
   * Выходит из полноэкранного режима.
   */
  const exitFullscreen = useCallback(async () => {
    if (!isSupported) {
      return;
    }

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Failed to exit fullscreen:', error);
    }
  }, [isSupported]);

  /**
   * Переключает полноэкранный режим.
   */
  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  /**
   * Effect для отслеживания изменений fullscreen состояния.
   */
  useEffect(() => {
    // Инициализация состояния
    updateFullscreenState();

    // Подписка на событие изменения fullscreen
    document.addEventListener('fullscreenchange', updateFullscreenState);

    return () => {
      document.removeEventListener('fullscreenchange', updateFullscreenState);
    };
  }, [updateFullscreenState]);

  return {
    isFullscreen,
    toggleFullscreen,
    enterFullscreen,
    exitFullscreen,
    isSupported,
  };
}

export default useFullscreen;
