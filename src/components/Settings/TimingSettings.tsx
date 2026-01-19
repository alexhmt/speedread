/**
 * Компонент настройки таймингов и пауз.
 * @module components/Settings/TimingSettings
 */

import { memo, useCallback } from 'react';
import * as Slider from '@radix-ui/react-slider';

import { useSettingsStore } from '../../stores/settingsStore';

/**
 * Пропсы для слайдера настройки тайминга.
 */
interface TimingSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
}

/**
 * Слайдер для настройки тайминга.
 */
const TimingSlider = memo(function TimingSlider({
  label,
  value,
  onChange,
  min,
  max,
  step = 10,
  unit = 'мс',
}: TimingSliderProps) {
  const handleChange = useCallback(
    (values: number[]) => {
      if (values[0] !== undefined) {
        onChange(values[0]);
      }
    },
    [onChange]
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">
          {label}
        </label>
        <span className="text-sm text-gray-400">
          {value} {unit}
        </span>
      </div>

      <Slider.Root
        className="relative flex items-center select-none touch-none w-full h-5"
        value={[value]}
        onValueChange={handleChange}
        min={min}
        max={max}
        step={step}
        aria-label={label}
      >
        <Slider.Track className="bg-gray-700 relative grow rounded-full h-2">
          <Slider.Range className="absolute bg-blue-500 rounded-full h-full" />
        </Slider.Track>
        <Slider.Thumb
          className="block w-5 h-5 bg-white rounded-full shadow-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label={label}
        />
      </Slider.Root>

      <div className="flex justify-between text-xs text-gray-500">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
});

/**
 * Компонент для настройки таймингов пауз.
 *
 * Включает слайдеры:
 * - Пауза на пунктуации: 0-500ms
 * - Пауза на длинных словах: 0-300ms
 * - Пауза в конце предложения: 0-1000ms
 * - Пауза в конце абзаца: 0-2000ms
 *
 * @example
 * ```tsx
 * <TimingSettings />
 * ```
 */
export const TimingSettings = memo(function TimingSettings() {
  const punctuationPause = useSettingsStore((state) => state.punctuationPause);
  const setPunctuationPause = useSettingsStore((state) => state.setPunctuationPause);
  const longWordPause = useSettingsStore((state) => state.longWordPause);
  const setLongWordPause = useSettingsStore((state) => state.setLongWordPause);
  const sentencePause = useSettingsStore((state) => state.sentencePause);
  const setSentencePause = useSettingsStore((state) => state.setSentencePause);
  const paragraphPause = useSettingsStore((state) => state.paragraphPause);
  const setParagraphPause = useSettingsStore((state) => state.setParagraphPause);

  return (
    <div className="space-y-4">
      <TimingSlider
        label="Пауза на пунктуации"
        value={punctuationPause}
        onChange={setPunctuationPause}
        min={0}
        max={500}
        step={10}
      />

      <TimingSlider
        label="Пауза на длинных словах"
        value={longWordPause}
        onChange={setLongWordPause}
        min={0}
        max={300}
        step={10}
      />

      <TimingSlider
        label="Пауза в конце предложения"
        value={sentencePause}
        onChange={setSentencePause}
        min={0}
        max={1000}
        step={25}
      />

      <TimingSlider
        label="Пауза в конце абзаца"
        value={paragraphPause}
        onChange={setParagraphPause}
        min={0}
        max={2000}
        step={50}
      />
    </div>
  );
});

export default TimingSettings;
