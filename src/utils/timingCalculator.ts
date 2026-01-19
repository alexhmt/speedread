/**
 * Утилита для расчёта задержек между словами в RSVP Reader.
 * @module utils/timingCalculator
 */

import type { ParsedWord } from '../types';
import type { SettingsState } from '../stores/settingsStore';

/**
 * Вычисляет задержку (в миллисекундах) для отображения слова.
 *
 * Логика расчёта:
 * - baseDelay = 60000 / wpm (миллисекунды на слово)
 * - Дополнительные паузы накапливаются:
 *   + punctuationPause   если hasPunctuation === true
 *   + longWordPause      если isLongWord === true
 *   + sentencePause      если isEndOfSentence === true
 *   + paragraphPause     если isEndOfParagraph === true
 *
 * @param word - Слово с метаданными
 * @param settings - Настройки воспроизведения
 * @returns Задержка в миллисекундах
 *
 * @example
 * // WPM = 300 -> baseDelay = 200ms
 * // Слово с запятой -> +150ms (punctuationPause)
 * // Итого: 350ms
 * const delay = calculateDelay(word, settings);
 */
export function calculateDelay(
  word: ParsedWord,
  settings: Pick<
    SettingsState,
    'wpm' | 'punctuationPause' | 'longWordPause' | 'sentencePause' | 'paragraphPause'
  >
): number {
  // Базовая задержка: 60000ms / wpm
  const baseDelay = 60000 / settings.wpm;

  // Накапливаем дополнительные паузы
  let additionalDelay = 0;

  if (word.hasPunctuation) {
    additionalDelay += settings.punctuationPause;
  }

  if (word.isLongWord) {
    additionalDelay += settings.longWordPause;
  }

  if (word.isEndOfSentence) {
    additionalDelay += settings.sentencePause;
  }

  if (word.isEndOfParagraph) {
    additionalDelay += settings.paragraphPause;
  }

  return baseDelay + additionalDelay;
}

/**
 * Вычисляет среднюю задержку на слово (упрощённо).
 *
 * @param settings - Настройки воспроизведения
 * @returns Средняя задержка в миллисекундах
 */
export function getAverageDelay(
  settings: Pick<SettingsState, 'wpm'>
): number {
  return 60000 / settings.wpm;
}

/**
 * Вычисляет оставшееся время чтения (упрощённо).
 *
 * @param remainingWords - Количество оставшихся слов
 * @param wpm - Слов в минуту
 * @returns Оставшееся время в секундах
 */
export function calculateRemainingTime(
  remainingWords: number,
  wpm: number
): number {
  if (remainingWords <= 0 || wpm <= 0) {
    return 0;
  }
  // Время = (оставшиеся слова / wpm) * 60 секунд
  return (remainingWords / wpm) * 60;
}
