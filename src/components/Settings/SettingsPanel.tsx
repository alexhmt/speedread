/**
 * Боковая панель настроек.
 * @module components/Settings/SettingsPanel
 */

import { memo, useCallback, useEffect, useRef, useMemo } from 'react';

import { useSettingsStore } from '../../stores/settingsStore';
import { SpeedControl } from './SpeedControl';
import { FontSettings } from './FontSettings';
import { ColorSettings } from './ColorSettings';
import { TimingSettings } from './TimingSettings';

/**
 * Пропсы для SettingsPanel.
 */
interface SettingsPanelProps {
  /** Открыта ли панель */
  isOpen: boolean;
  /** Callback для закрытия панели */
  onClose: () => void;
}

/**
 * Компонент секции настроек.
 */
interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
  borderColor?: string;
  textColor?: string;
}

const SettingsSection = memo(function SettingsSection({
  title,
  children,
  borderColor = 'rgba(255,255,255,0.1)',
  textColor = '#ffffff',
}: SettingsSectionProps) {
  return (
    <div className="space-y-3">
      <h3
        className="text-lg font-semibold pb-2 border-b transition-colors duration-300"
        style={{ color: textColor, borderColor }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
});

/**
 * Вычисляет контрастный цвет текста для данного фона.
 */
function getContrastMode(bgColor: string): 'light' | 'dark' {
  const hex = bgColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 128 ? 'light' : 'dark';
}

/**
 * Боковая панель настроек.
 *
 * Включает секции:
 * - Скорость (SpeedControl)
 * - Шрифт (FontSettings)
 * - Цвета (ColorSettings)
 * - Паузы (TimingSettings)
 * - Кнопка "Сбросить настройки"
 *
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 *
 * <SettingsPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
 * ```
 */
export const SettingsPanel = memo(function SettingsPanel({
  isOpen,
  onClose,
}: SettingsPanelProps) {
  const resetToDefaults = useSettingsStore((state) => state.resetToDefaults);
  const surfaceColor = useSettingsStore((state) => state.surfaceColor);
  const accentColor = useSettingsStore((state) => state.accentColor);
  const panelRef = useRef<HTMLDivElement>(null);

  // Определяем контрастный режим для панели
  const contrastMode = useMemo(() => getContrastMode(surfaceColor), [surfaceColor]);

  // Цвета UI для панели
  const panelColors = useMemo(() => ({
    text: contrastMode === 'dark' ? '#ffffff' : '#1a1a2e',
    secondaryText: contrastMode === 'dark' ? '#9ca3af' : '#6b7280',
    border: contrastMode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
    buttonBg: contrastMode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
    buttonHover: contrastMode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)',
  }), [contrastMode]);

  // Закрытие по клику вне панели
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    // Добавляем обработчик с небольшой задержкой, чтобы избежать
    // немедленного закрытия при клике на кнопку открытия
    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Закрытие по Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleReset = useCallback(() => {
    resetToDefaults();
  }, [resetToDefaults]);

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${
          isOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        className={`fixed top-0 right-0 h-full w-full md:w-96 md:max-w-full shadow-2xl z-50 transform transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ backgroundColor: surfaceColor }}
        role="dialog"
        aria-modal="true"
        aria-label="Настройки"
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 md:px-6 py-4 border-b transition-colors duration-300"
          style={{ borderColor: panelColors.border }}
        >
          <h2
            className="text-xl font-bold transition-colors duration-300"
            style={{ color: panelColors.text }}
          >
            Настройки
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
            style={{ color: panelColors.secondaryText }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = panelColors.buttonHover;
              e.currentTarget.style.color = panelColors.text;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = panelColors.secondaryText;
            }}
            aria-label="Закрыть настройки"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="h-[calc(100%-140px)] overflow-y-auto px-4 md:px-6 py-4 space-y-6">
          <SettingsSection
            title="Скорость"
            borderColor={panelColors.border}
            textColor={panelColors.text}
          >
            <SpeedControl />
          </SettingsSection>

          <SettingsSection
            title="Шрифт"
            borderColor={panelColors.border}
            textColor={panelColors.text}
          >
            <FontSettings />
          </SettingsSection>

          <SettingsSection
            title="Цвета"
            borderColor={panelColors.border}
            textColor={panelColors.text}
          >
            <ColorSettings />
          </SettingsSection>

          <SettingsSection
            title="Паузы"
            borderColor={panelColors.border}
            textColor={panelColors.text}
          >
            <TimingSettings />
          </SettingsSection>
        </div>

        {/* Footer */}
        <div
          className="absolute bottom-0 left-0 right-0 px-4 md:px-6 py-4 border-t transition-colors duration-300"
          style={{ backgroundColor: surfaceColor, borderColor: panelColors.border }}
        >
          <button
            onClick={handleReset}
            className="w-full px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 min-h-[44px]"
            style={{
              backgroundColor: panelColors.buttonBg,
              color: panelColors.text,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = accentColor;
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = panelColors.buttonBg;
              e.currentTarget.style.color = panelColors.text;
            }}
          >
            Сбросить настройки
          </button>
        </div>
      </div>
    </>
  );
});

export default SettingsPanel;
