/**
 * Главный компонент приложения SpeedRead.
 * @module App
 */

import { useCallback, useState, useMemo } from 'react';

// Инициализируем контроллер воспроизведения (singleton)
import './utils/playbackController';

import { useReaderStore } from './stores/readerStore';
import { useSettingsStore } from './stores/settingsStore';
import { useFullscreen } from './hooks/useFullscreen';
import { TextInput } from './components/Input/TextInput';
import { Reader } from './components/Reader';
import { SettingsPanel } from './components/Settings';

/**
 * Иконка настроек (шестеренка).
 */
function SettingsIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-6 h-6"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.493 7.493 0 00-.986.57c-.166.115-.334.126-.45.083L6.3 5.508a1.875 1.875 0 00-2.282.819l-.922 1.597a1.875 1.875 0 00.432 2.385l.84.692c.095.078.17.229.154.43a7.598 7.598 0 000 1.139c.015.2-.059.352-.153.43l-.841.692a1.875 1.875 0 00-.432 2.385l.922 1.597a1.875 1.875 0 002.282.818l1.019-.382c.115-.043.283-.031.45.082.312.214.641.405.985.57.182.088.277.228.297.35l.178 1.071c.151.904.933 1.567 1.85 1.567h1.844c.916 0 1.699-.663 1.85-1.567l.178-1.072c.02-.12.114-.26.297-.349.344-.165.673-.356.985-.57.167-.114.335-.125.45-.082l1.02.382a1.875 1.875 0 002.28-.819l.923-1.597a1.875 1.875 0 00-.432-2.385l-.84-.692c-.095-.078-.17-.229-.154-.43a7.614 7.614 0 000-1.139c-.016-.2.059-.352.153-.43l.84-.692c.708-.582.891-1.59.433-2.385l-.922-1.597a1.875 1.875 0 00-2.282-.818l-1.02.382c-.114.043-.282.031-.449-.083a7.49 7.49 0 00-.985-.57c-.183-.087-.277-.227-.297-.348l-.179-1.072a1.875 1.875 0 00-1.85-1.567h-1.843zM12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/**
 * Иконка входа в полноэкранный режим (expand).
 */
function ExpandIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-6 h-6"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M15 3.75a.75.75 0 01.75-.75h4.5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0V5.56l-3.97 3.97a.75.75 0 11-1.06-1.06l3.97-3.97h-2.69a.75.75 0 01-.75-.75zm-12 0A.75.75 0 013.75 3h4.5a.75.75 0 010 1.5H5.56l3.97 3.97a.75.75 0 01-1.06 1.06L4.5 5.56v2.69a.75.75 0 01-1.5 0v-4.5zm11.47 11.78a.75.75 0 111.06-1.06l3.97 3.97v-2.69a.75.75 0 011.5 0v4.5a.75.75 0 01-.75.75h-4.5a.75.75 0 010-1.5h2.69l-3.97-3.97zm-4.94-1.06a.75.75 0 010 1.06L5.56 19.5h2.69a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75v-4.5a.75.75 0 011.5 0v2.69l3.97-3.97a.75.75 0 011.06 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/**
 * Иконка выхода из полноэкранного режима (compress).
 */
function CompressIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-6 h-6"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M3.22 3.22a.75.75 0 011.06 0l3.97 3.97V4.5a.75.75 0 011.5 0v4.5a.75.75 0 01-.75.75h-4.5a.75.75 0 010-1.5h2.69L3.22 4.28a.75.75 0 010-1.06zm17.56 0a.75.75 0 010 1.06l-3.97 3.97h2.69a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75v-4.5a.75.75 0 011.5 0v2.69l3.97-3.97a.75.75 0 011.06 0zM3.75 14.25a.75.75 0 01.75-.75h4.5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-2.69l-3.97 3.97a.75.75 0 01-1.06-1.06l3.97-3.97H4.5a.75.75 0 01-.75-.75zm10.5 0a.75.75 0 01.75-.75h4.5a.75.75 0 010 1.5h-2.69l3.97 3.97a.75.75 0 11-1.06 1.06l-3.97-3.97v2.69a.75.75 0 01-1.5 0v-4.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/**
 * Вычисляет контрастный цвет текста для данного фона.
 * @param bgColor - HEX цвет фона
 * @returns 'light' или 'dark'
 */
function getContrastMode(bgColor: string): 'light' | 'dark' {
  // Преобразуем HEX в RGB
  const hex = bgColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Вычисляем яркость по формуле W3C
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  return brightness > 128 ? 'light' : 'dark';
}

/**
 * Главный компонент приложения.
 *
 * Логика:
 * - Если text пустой - показывает TextInput
 * - Если есть текст - показывает Reader
 *
 * Layout:
 * - Header с названием, кнопкой "Новый текст", кнопкой fullscreen и кнопкой настроек
 * - Main с контентом (TextInput или Reader)
 * - SettingsPanel (боковая панель настроек)
 *
 * В fullscreen режиме:
 * - Header скрыт, появляется при наведении сверху
 */
function App() {
  const text = useReaderStore((state) => state.text);
  const setText = useReaderStore((state) => state.setText);
  const reset = useReaderStore((state) => state.reset);

  // Получаем цвета темы из store
  const backgroundColor = useSettingsStore((state) => state.backgroundColor);
  const textColor = useSettingsStore((state) => state.textColor);
  const surfaceColor = useSettingsStore((state) => state.surfaceColor);
  const accentColor = useSettingsStore((state) => state.accentColor);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  // Определяем режим контраста для адаптации UI элементов
  const contrastMode = useMemo(() => getContrastMode(backgroundColor), [backgroundColor]);

  // Цвета для UI элементов, адаптированные под тему
  const uiColors = useMemo(() => ({
    // Цвет текста для кнопок и заголовков
    headerText: contrastMode === 'dark' ? '#ffffff' : '#1a1a2e',
    // Цвет для вторичного текста
    secondaryText: contrastMode === 'dark' ? '#9ca3af' : '#6b7280',
    // Цвет границ
    borderColor: contrastMode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
    // Hover состояние кнопок
    buttonHover: contrastMode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
  }), [contrastMode]);

  const handleSubmit = useCallback(
    (newText: string) => {
      setText(newText);
    },
    [setText]
  );

  const handleNewText = useCallback(() => {
    reset();
  }, [reset]);

  const handleOpenSettings = useCallback(() => {
    setIsSettingsOpen(true);
  }, []);

  const handleCloseSettings = useCallback(() => {
    setIsSettingsOpen(false);
  }, []);

  const hasText = text.length > 0;

  // Стили для header
  const headerStyle = useMemo(() => ({
    backgroundColor: isFullscreen ? `${surfaceColor}f2` : surfaceColor,
    borderColor: uiColors.borderColor,
  }), [surfaceColor, uiColors.borderColor, isFullscreen]);

  // Классы для header в зависимости от fullscreen режима
  const headerClasses = isFullscreen
    ? 'flex-shrink-0 flex items-center justify-between px-4 md:px-6 py-3 md:py-4 border-b absolute top-0 left-0 right-0 z-10 opacity-0 hover:opacity-100 transition-all duration-300 ease-in-out'
    : 'flex-shrink-0 flex items-center justify-between px-4 md:px-6 py-3 md:py-4 border-b transition-colors duration-300';

  // Классы для main
  const mainClasses = 'flex-1 flex items-center justify-center overflow-hidden transition-colors duration-300';

  return (
    <div
      className="min-h-screen flex flex-col relative transition-colors duration-300 ease-in-out"
      style={{ backgroundColor, color: textColor }}
    >
      {/* Header */}
      <header className={headerClasses} style={headerStyle}>
        <h1
          className="text-xl md:text-2xl font-bold transition-colors duration-300"
          style={{ color: uiColors.headerText }}
        >
          SpeedRead
        </h1>
        <div className="flex items-center gap-1 md:gap-2">
          {hasText && (
            <button
              onClick={handleNewText}
              className="px-3 md:px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 min-h-[44px] min-w-[44px]"
              style={{
                backgroundColor: surfaceColor,
                color: uiColors.headerText,
                borderColor: uiColors.borderColor,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = accentColor;
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = surfaceColor;
                e.currentTarget.style.color = uiColors.headerText;
              }}
              data-testid="new-text-button"
            >
              <span className="hidden sm:inline">Новый текст</span>
              <span className="sm:hidden">Новый</span>
            </button>
          )}
          <button
            onClick={toggleFullscreen}
            className="p-2 md:p-2 rounded-lg transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
            style={{ color: uiColors.secondaryText }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = uiColors.buttonHover;
              e.currentTarget.style.color = uiColors.headerText;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = uiColors.secondaryText;
            }}
            aria-label={isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'}
            title={isFullscreen ? 'Выйти из полноэкранного режима (F)' : 'Полноэкранный режим (F)'}
            data-testid="fullscreen-button"
          >
            {isFullscreen ? <CompressIcon /> : <ExpandIcon />}
          </button>
          <button
            onClick={handleOpenSettings}
            className="p-2 md:p-2 rounded-lg transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
            style={{ color: uiColors.secondaryText }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = uiColors.buttonHover;
              e.currentTarget.style.color = uiColors.headerText;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = uiColors.secondaryText;
            }}
            aria-label="Открыть настройки"
            title="Настройки"
            data-testid="settings-button"
          >
            <SettingsIcon />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className={mainClasses}>
        {hasText ? (
          <Reader />
        ) : (
          <TextInput onSubmit={handleSubmit} />
        )}
      </main>

      {/* Settings Panel */}
      <SettingsPanel isOpen={isSettingsOpen} onClose={handleCloseSettings} />
    </div>
  );
}

export default App;
