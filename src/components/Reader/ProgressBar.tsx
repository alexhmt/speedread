/**
 * Компонент прогресс-бара с отображением оставшегося времени.
 * @module components/Reader/ProgressBar
 */

import { memo, useCallback, useMemo } from 'react';
import * as Slider from '@radix-ui/react-slider';

import { useReader } from '../../hooks/useReader';

/**
 * Форматирует время в секундах в формат MM:SS.
 *
 * @param seconds - Время в секундах
 * @returns Отформатированная строка времени
 */
function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

/**
 * Компонент прогресс-бара для RSVP Reader.
 *
 * Отображает слайдер прогресса и оставшееся время чтения.
 * Использует @radix-ui/react-slider для доступности и удобства.
 *
 * @example
 * ```tsx
 * <ProgressBar />
 * ```
 */
export const ProgressBar = memo(function ProgressBar() {
  const { progress, remainingTime, totalWords, goTo } = useReader();

  /**
   * Обработчик изменения значения слайдера.
   * Преобразует процент в индекс слова.
   */
  const handleValueChange = useCallback(
    (value: number[]) => {
      if (totalWords === 0) return;

      const percent = value[0];
      // Преобразуем процент в индекс
      const index = Math.round((percent / 100) * (totalWords - 1));
      goTo(index);
    },
    [totalWords, goTo]
  );

  const formattedTime = useMemo(
    () => formatTime(remainingTime),
    [remainingTime]
  );

  const isDisabled = totalWords === 0;

  return (
    <div className="flex items-center gap-4 px-4 py-2 w-full">
      {/* Слайдер прогресса */}
      <Slider.Root
        className="relative flex items-center select-none touch-none w-full h-5 flex-1"
        value={[progress]}
        onValueChange={handleValueChange}
        max={100}
        step={0.1}
        disabled={isDisabled}
        aria-label="Прогресс чтения"
      >
        <Slider.Track className="bg-gray-700 relative grow rounded-full h-2 cursor-pointer">
          <Slider.Range className="absolute bg-blue-500 rounded-full h-full" />
        </Slider.Track>
        <Slider.Thumb
          className="block w-4 h-4 bg-blue-500 rounded-full hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 cursor-pointer disabled:opacity-50"
          aria-label="Позиция чтения"
        />
      </Slider.Root>

      {/* Оставшееся время */}
      <div
        className="text-gray-400 text-sm font-mono whitespace-nowrap min-w-[100px] text-right"
        data-testid="remaining-time"
      >
        Осталось: {formattedTime}
      </div>
    </div>
  );
});

export default ProgressBar;
