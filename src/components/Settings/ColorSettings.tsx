/**
 * Компонент настройки цветов и тем.
 * @module components/Settings/ColorSettings
 */

import { memo, useCallback } from 'react';

import { useSettingsStore } from '../../stores/settingsStore';
import { THEMES, type ThemeName } from '../../types';

/**
 * Информация о теме для отображения.
 */
interface ThemeInfo {
  name: ThemeName;
  label: string;
}

/**
 * Доступные темы.
 */
const THEME_OPTIONS: ThemeInfo[] = [
  { name: 'dark', label: 'Dark' },
  { name: 'light', label: 'Light' },
  { name: 'sepia', label: 'Sepia' },
];

/**
 * Компонент для настройки цветов и темы.
 *
 * Включает:
 * - Выбор темы: Dark, Light, Sepia
 * - Цвет текста: color picker
 * - Цвет фона: color picker
 * - Превью текущих настроек
 *
 * @example
 * ```tsx
 * <ColorSettings />
 * ```
 */
export const ColorSettings = memo(function ColorSettings() {
  const theme = useSettingsStore((state) => state.theme);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const textColor = useSettingsStore((state) => state.textColor);
  const setTextColor = useSettingsStore((state) => state.setTextColor);
  const backgroundColor = useSettingsStore((state) => state.backgroundColor);
  const setBackgroundColor = useSettingsStore((state) => state.setBackgroundColor);
  const accentColor = useSettingsStore((state) => state.accentColor);

  const handleTextColorChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setTextColor(e.target.value);
    },
    [setTextColor]
  );

  const handleBackgroundColorChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setBackgroundColor(e.target.value);
    },
    [setBackgroundColor]
  );

  const handleThemeChange = useCallback(
    (themeName: ThemeName) => {
      setTheme(themeName);
    },
    [setTheme]
  );

  return (
    <div className="space-y-4">
      {/* Выбор темы */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">
          Тема
        </label>
        <div className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map((themeOption) => {
            const themeColors = THEMES[themeOption.name];
            const isSelected = theme === themeOption.name;

            return (
              <button
                key={themeOption.name}
                onClick={() => handleThemeChange(themeOption.name)}
                className={`
                  relative px-3 py-3 text-sm rounded-lg border-2
                  transition-all duration-200 ease-in-out
                  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800
                  ${isSelected
                    ? 'border-blue-500 ring-2 ring-blue-500/30'
                    : 'border-gray-600 hover:border-gray-500'
                  }
                `}
                style={{
                  backgroundColor: themeColors.backgroundColor,
                  color: themeColors.textColor,
                }}
                aria-label={`Применить тему ${themeOption.label}`}
                aria-pressed={isSelected}
              >
                <span className="font-medium">{themeOption.label}</span>
                {isSelected && (
                  <span
                    className="absolute top-1 right-1 w-2 h-2 rounded-full"
                    style={{ backgroundColor: themeColors.accentColor }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Цвет текста */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">
          Цвет текста
        </label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={textColor}
            onChange={handleTextColorChange}
            className="w-10 h-10 rounded cursor-pointer border border-gray-600 bg-transparent"
            aria-label="Цвет текста"
          />
          <input
            type="text"
            value={textColor}
            onChange={handleTextColorChange}
            className="flex-1 px-3 py-2 text-sm bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono transition-colors"
            aria-label="HEX цвет текста"
          />
        </div>
      </div>

      {/* Цвет фона */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">
          Цвет фона
        </label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={backgroundColor}
            onChange={handleBackgroundColorChange}
            className="w-10 h-10 rounded cursor-pointer border border-gray-600 bg-transparent"
            aria-label="Цвет фона"
          />
          <input
            type="text"
            value={backgroundColor}
            onChange={handleBackgroundColorChange}
            className="flex-1 px-3 py-2 text-sm bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono transition-colors"
            aria-label="HEX цвет фона"
          />
        </div>
      </div>

      {/* Превью */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">
          Превью
        </label>
        <div
          className="p-4 rounded-lg border border-gray-600 text-center transition-colors duration-300"
          style={{ backgroundColor, color: textColor }}
        >
          <span className="text-lg font-medium">Пример текста</span>
          <div className="mt-2 flex justify-center gap-2">
            <span
              className="px-2 py-1 rounded text-xs text-white"
              style={{ backgroundColor: accentColor }}
            >
              Акцент
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ColorSettings;
