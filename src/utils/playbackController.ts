/**
 * Синглтон контроллер воспроизведения RSVP Reader.
 * Гарантирует единственный таймер для переключения слов.
 * @module utils/playbackController
 */

import { useReaderStore } from '../stores/readerStore';
import { useSettingsStore } from '../stores/settingsStore';
import { calculateDelay } from './timingCalculator';

/**
 * Контроллер воспроизведения.
 * Синглтон - существует в единственном экземпляре.
 */
class PlaybackController {
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private isRunning = false;
  private unsubscribe: (() => void) | null = null;

  /**
   * Инициализация контроллера.
   * Подписывается на изменения isPlaying в store.
   */
  init(): void {
    if (this.unsubscribe) {
      return; // Уже инициализирован
    }

    // Подписываемся на изменения isPlaying
    this.unsubscribe = useReaderStore.subscribe(
      (state) => {
        if (state.isPlaying && !this.isRunning) {
          this.start();
        } else if (!state.isPlaying && this.isRunning) {
          this.stop();
        }
      }
    );

    // Проверяем начальное состояние
    const state = useReaderStore.getState();
    if (state.isPlaying) {
      this.start();
    }
  }

  /**
   * Очистка контроллера.
   */
  destroy(): void {
    this.stop();
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  /**
   * Запуск воспроизведения.
   */
  private start(): void {
    if (this.isRunning) {
      return;
    }
    this.isRunning = true;
    this.scheduleNext();
  }

  /**
   * Остановка воспроизведения.
   */
  private stop(): void {
    this.isRunning = false;
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  /**
   * Планирование следующего слова.
   */
  private scheduleNext(): void {
    // Очищаем предыдущий таймер
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }

    if (!this.isRunning) {
      return;
    }

    const readerState = useReaderStore.getState();
    const settingsState = useSettingsStore.getState();

    // Проверяем условия
    if (!readerState.isPlaying || readerState.words.length === 0) {
      this.isRunning = false;
      return;
    }

    // Если достигли конца
    if (readerState.currentIndex >= readerState.words.length - 1) {
      this.isRunning = false;
      useReaderStore.getState().pause();
      return;
    }

    // Вычисляем задержку для текущего слова
    const word = readerState.words[readerState.currentIndex];
    const delay = calculateDelay(word, {
      wpm: settingsState.wpm,
      punctuationPause: settingsState.punctuationPause,
      longWordPause: settingsState.longWordPause,
      sentencePause: settingsState.sentencePause,
      paragraphPause: settingsState.paragraphPause,
    });

    // Планируем переход к следующему слову
    this.timeoutId = setTimeout(() => {
      this.timeoutId = null;

      if (!this.isRunning) {
        return;
      }

      const currentState = useReaderStore.getState();
      if (currentState.isPlaying && currentState.currentIndex < currentState.words.length - 1) {
        currentState.next();
        // Планируем следующее слово
        this.scheduleNext();
      } else {
        this.isRunning = false;
        if (currentState.isPlaying) {
          currentState.pause();
        }
      }
    }, delay);
  }
}

// Создаём синглтон
export const playbackController = new PlaybackController();

// Автоматически инициализируем при импорте
playbackController.init();
