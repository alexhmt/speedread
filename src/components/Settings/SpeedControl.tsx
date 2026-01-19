/**
 * Компонент настройки скорости чтения (WPM).
 * @module components/Settings/SpeedControl
 */

import { memo, useCallback } from 'react';
import * as Slider from '@radix-ui/react-slider';

import { useSettingsStore } from '../../stores/settingsStore';

/**
 * Компонент для настройки скорости чтения (слов в минуту).
 *
 * Включает:
 * - Слайдер WPM: 100-1000, шаг 25
 * - Число-инпут для точного ввода
 * - Отображение текущего значения
 *
 * @example
 * ```tsx
 * <SpeedControl />
 * ```
 */
export const SpeedControl = memo(function SpeedControl() {
  const wpm = useSettingsStore((state) => state.wpm);
  const setWpm = useSettingsStore((state) => state.setWpm);

  const handleSliderChange = useCallback(
    (values: number[]) => {
      if (values[0] !== undefined) {
        setWpm(values[0]);
      }
    },
    [setWpm]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseInt(e.target.value, 10);
      if (!isNaN(value)) {
        setWpm(value);
      }
    },
    [setWpm]
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">
          Скорость (WPM)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={100}
            max={1000}
            step={25}
            value={wpm}
            onChange={handleInputChange}
            className="w-20 px-2 py-1 text-sm text-center bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Скорость слов в минуту"
          />
          <span className="text-xs text-gray-500">сл/мин</span>
        </div>
      </div>

      <Slider.Root
        className="relative flex items-center select-none touch-none w-full h-5"
        value={[wpm]}
        onValueChange={handleSliderChange}
        min={100}
        max={1000}
        step={25}
        aria-label="Скорость чтения"
      >
        <Slider.Track className="bg-gray-700 relative grow rounded-full h-2">
          <Slider.Range className="absolute bg-blue-500 rounded-full h-full" />
        </Slider.Track>
        <Slider.Thumb
          className="block w-5 h-5 bg-white rounded-full shadow-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Скорость"
        />
      </Slider.Root>

      <div className="flex justify-between text-xs text-gray-500">
        <span>100</span>
        <span>1000</span>
      </div>
    </div>
  );
});

export default SpeedControl;
