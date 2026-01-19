/**
 * Компонент настройки шрифта.
 * @module components/Settings/FontSettings
 */

import { memo, useCallback } from 'react';
import * as Slider from '@radix-ui/react-slider';

import { useSettingsStore } from '../../stores/settingsStore';

/**
 * Опции выбора шрифта.
 */
const FONT_OPTIONS = [
  { value: 'system-ui', label: 'System' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: "'Times New Roman', serif", label: 'Times' },
  { value: 'Arial, sans-serif', label: 'Arial' },
  { value: "'Courier New', monospace", label: 'Courier' },
] as const;

/**
 * Компонент для настройки шрифта.
 *
 * Включает:
 * - Размер шрифта: слайдер 16-72px
 * - Выбор шрифта: select с опциями
 * - Toggle: показывать ORP подсветку
 *
 * @example
 * ```tsx
 * <FontSettings />
 * ```
 */
export const FontSettings = memo(function FontSettings() {
  const fontSize = useSettingsStore((state) => state.fontSize);
  const setFontSize = useSettingsStore((state) => state.setFontSize);
  const fontFamily = useSettingsStore((state) => state.fontFamily);
  const setFontFamily = useSettingsStore((state) => state.setFontFamily);
  const showORP = useSettingsStore((state) => state.showORP);
  const setShowORP = useSettingsStore((state) => state.setShowORP);
  const showContext = useSettingsStore((state) => state.showContext);
  const setShowContext = useSettingsStore((state) => state.setShowContext);

  const handleFontSizeChange = useCallback(
    (values: number[]) => {
      if (values[0] !== undefined) {
        setFontSize(values[0]);
      }
    },
    [setFontSize]
  );

  const handleFontFamilyChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setFontFamily(e.target.value);
    },
    [setFontFamily]
  );

  const handleShowORPChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setShowORP(e.target.checked);
    },
    [setShowORP]
  );

  const handleShowContextChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setShowContext(e.target.checked);
    },
    [setShowContext]
  );

  return (
    <div className="space-y-4">
      {/* Размер шрифта */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-300">
            Размер шрифта
          </label>
          <span className="text-sm text-gray-400">{fontSize}px</span>
        </div>

        <Slider.Root
          className="relative flex items-center select-none touch-none w-full h-5"
          value={[fontSize]}
          onValueChange={handleFontSizeChange}
          min={16}
          max={72}
          step={1}
          aria-label="Размер шрифта"
        >
          <Slider.Track className="bg-gray-700 relative grow rounded-full h-2">
            <Slider.Range className="absolute bg-blue-500 rounded-full h-full" />
          </Slider.Track>
          <Slider.Thumb
            className="block w-5 h-5 bg-white rounded-full shadow-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Размер шрифта"
          />
        </Slider.Root>

        <div className="flex justify-between text-xs text-gray-500">
          <span>16px</span>
          <span>72px</span>
        </div>
      </div>

      {/* Выбор шрифта */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">
          Семейство шрифта
        </label>
        <select
          value={fontFamily}
          onChange={handleFontFamilyChange}
          className="w-full px-3 py-2 text-sm bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          style={{ fontFamily }}
        >
          {FONT_OPTIONS.map((option) => (
            <option
              key={option.value}
              value={option.value}
              style={{ fontFamily: option.value }}
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Toggle ORP */}
      <div className="flex items-center justify-between">
        <label
          htmlFor="show-orp"
          className="text-sm font-medium text-gray-300 cursor-pointer"
        >
          Показывать ORP подсветку
        </label>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            id="show-orp"
            checked={showORP}
            onChange={handleShowORPChange}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      {/* Toggle Context Preview */}
      <div className="flex items-center justify-between">
        <label
          htmlFor="show-context"
          className="text-sm font-medium text-gray-300 cursor-pointer"
        >
          Показывать контекст (пред./след. слово)
        </label>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            id="show-context"
            checked={showContext}
            onChange={handleShowContextChange}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>
    </div>
  );
});

export default FontSettings;
