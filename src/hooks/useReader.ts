/**
 * React hook для управления воспроизведением RSVP Reader.
 * @module hooks/useReader
 */

import { useCallback, useMemo } from 'react';

import type { ParsedWord } from '../types';
import { useReaderStore } from '../stores/readerStore';
import { useSettingsStore } from '../stores/settingsStore';
import { calculateRemainingTime } from '../utils/timingCalculator';

/**
 * Возвращаемое значение хука useReader.
 */
export interface UseReaderReturn {
  /** Текущее слово (или null, если нет слов) */
  currentWord: ParsedWord | null;
  /** Текущий индекс слова */
  currentIndex: number;
  /** Общее количество слов */
  totalWords: number;
  /** Воспроизведение активно */
  isPlaying: boolean;
  /** Прогресс чтения 0-100 (процент) */
  progress: number;
  /** Оставшееся время в секундах */
  remainingTime: number;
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
}

/**
 * Hook для доступа к состоянию и управлению воспроизведением RSVP Reader.
 * Логика таймера вынесена в playbackController (синглтон).
 */
export function useReader(): UseReaderReturn {
  // Подписка на stores
  const words = useReaderStore((state) => state.words);
  const currentIndex = useReaderStore((state) => state.currentIndex);
  const isPlaying = useReaderStore((state) => state.isPlaying);

  const storePlay = useReaderStore((state) => state.play);
  const storePause = useReaderStore((state) => state.pause);
  const storeStop = useReaderStore((state) => state.stop);
  const storeNext = useReaderStore((state) => state.next);
  const storePrev = useReaderStore((state) => state.prev);
  const storeGoTo = useReaderStore((state) => state.goTo);

  const wpm = useSettingsStore((state) => state.wpm);

  // Вычисляемые значения
  const totalWords = words.length;

  const currentWord = useMemo(
    () => (words.length > 0 && currentIndex < words.length ? words[currentIndex] : null),
    [words, currentIndex]
  );

  const progress = useMemo(() => {
    if (totalWords === 0) return 0;
    if (totalWords === 1) return currentIndex === 0 ? 0 : 100;
    return (currentIndex / (totalWords - 1)) * 100;
  }, [currentIndex, totalWords]);

  const remainingTime = useMemo(() => {
    const remaining = totalWords - currentIndex;
    return calculateRemainingTime(remaining, wpm);
  }, [totalWords, currentIndex, wpm]);

  // Обёртки для actions
  const play = useCallback(() => {
    storePlay();
  }, [storePlay]);

  const pause = useCallback(() => {
    storePause();
  }, [storePause]);

  const stop = useCallback(() => {
    storeStop();
  }, [storeStop]);

  const next = useCallback(() => {
    storeNext();
  }, [storeNext]);

  const prev = useCallback(() => {
    storePrev();
  }, [storePrev]);

  const goTo = useCallback(
    (index: number) => {
      storeGoTo(index);
    },
    [storeGoTo]
  );

  return {
    currentWord,
    currentIndex,
    totalWords,
    isPlaying,
    progress,
    remainingTime,
    play,
    pause,
    stop,
    next,
    prev,
    goTo,
  };
}
