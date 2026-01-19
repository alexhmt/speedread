/**
 * Компонент управления воспроизведением.
 * @module components/Reader/Controls
 */

import { memo, useCallback, useMemo } from 'react';

import { useReader } from '../../hooks/useReader';
import { useReaderStore } from '../../stores/readerStore';
import { useSettingsStore } from '../../stores/settingsStore';

/**
 * SVG иконка Play.
 */
function PlayIcon() {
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
        d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/**
 * SVG иконка Pause.
 */
function PauseIcon() {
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
        d="M6.75 5.25a.75.75 0 01.75-.75H9a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V5.25zm7.5 0A.75.75 0 0115 4.5h1.5a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H15a.75.75 0 01-.75-.75V5.25z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/**
 * SVG иконка Stop.
 */
function StopIcon() {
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
        d="M4.5 7.5a3 3 0 013-3h9a3 3 0 013 3v9a3 3 0 01-3 3h-9a3 3 0 01-3-3v-9z"
        clipRule="evenodd"
      />
    </svg>
  );
}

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
 * Пропсы для кнопки навигации.
 */
interface NavButtonProps {
  onClick: () => void;
  label: string;
  title: string;
  disabled?: boolean;
  variant?: 'default' | 'primary';
  size?: 'sm' | 'md';
  surfaceColor: string;
  accentColor: string;
  textColor: string;
}

/**
 * Кнопка навигации.
 */
function NavButton({
  onClick,
  label,
  title,
  disabled = false,
  variant = 'default',
  size = 'sm',
  surfaceColor,
  accentColor,
  textColor,
}: NavButtonProps) {
  const sizeClasses = size === 'sm'
    ? 'w-10 h-10 md:w-10 md:h-10 text-lg min-w-[44px] min-h-[44px]'
    : 'w-12 h-12 md:w-12 md:h-12 text-xl min-w-[44px] min-h-[44px]';

  const bgColor = variant === 'primary' ? accentColor : surfaceColor;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center ${sizeClasses} rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed`}
      style={{
        backgroundColor: bgColor,
        color: textColor,
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = accentColor;
          e.currentTarget.style.color = '#ffffff';
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = bgColor;
          e.currentTarget.style.color = textColor;
        }
      }}
      aria-label={title}
      title={title}
    >
      {label}
    </button>
  );
}

/**
 * Компонент с кнопками управления воспроизведением.
 *
 * Включает:
 * - Навигация: в начало, пред. предложение, пред. слово, след. слово, след. предложение, в конец
 * - Play/Pause и Stop
 *
 * @example
 * ```tsx
 * <Controls />
 * ```
 */
export const Controls = memo(function Controls() {
  const {
    isPlaying,
    currentIndex,
    totalWords,
    play,
    pause,
    stop,
    next,
    prev,
    goTo,
  } = useReader();

  const nextSentence = useReaderStore((state) => state.nextSentence);
  const prevSentence = useReaderStore((state) => state.prevSentence);

  // Получаем цвета темы
  const backgroundColor = useSettingsStore((state) => state.backgroundColor);
  const surfaceColor = useSettingsStore((state) => state.surfaceColor);
  const accentColor = useSettingsStore((state) => state.accentColor);

  // Определяем контрастный режим
  const contrastMode = useMemo(() => getContrastMode(backgroundColor), [backgroundColor]);

  // Цвета для UI
  const uiColors = useMemo(() => ({
    text: contrastMode === 'dark' ? '#ffffff' : '#1a1a2e',
    secondaryText: contrastMode === 'dark' ? '#9ca3af' : '#6b7280',
  }), [contrastMode]);

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const handleStop = useCallback(() => {
    stop();
  }, [stop]);

  const handleGoToStart = useCallback(() => {
    goTo(0);
  }, [goTo]);

  const handleGoToEnd = useCallback(() => {
    if (totalWords > 0) {
      goTo(totalWords - 1);
    }
  }, [goTo, totalWords]);

  const handlePrevWord = useCallback(() => {
    prev();
  }, [prev]);

  const handleNextWord = useCallback(() => {
    next();
  }, [next]);

  const handlePrevSentence = useCallback(() => {
    prevSentence();
  }, [prevSentence]);

  const handleNextSentence = useCallback(() => {
    nextSentence();
  }, [nextSentence]);

  // Проверки для disabled состояний
  const hasNoWords = totalWords === 0;
  const isAtStart = currentIndex === 0;
  const isAtEnd = totalWords > 0 && currentIndex >= totalWords - 1;

  // Прогресс: показываем 1-based индекс
  const displayIndex = totalWords > 0 ? currentIndex + 1 : 0;

  return (
    <div className="flex flex-col items-center gap-3 md:gap-4 p-3 md:p-4">
      {/* Информация о прогрессе */}
      <div
        className="text-sm font-mono transition-colors duration-300"
        style={{ color: uiColors.secondaryText }}
        data-testid="progress-info"
      >
        Слово {displayIndex} из {totalWords}
      </div>

      {/* Кнопки управления */}
      <div className="flex items-center gap-1 md:gap-2 flex-wrap justify-center">
        {/* В начало */}
        <NavButton
          onClick={handleGoToStart}
          label="⏮"
          title="В начало (Home)"
          disabled={hasNoWords || isAtStart}
          surfaceColor={surfaceColor}
          accentColor={accentColor}
          textColor={uiColors.text}
        />

        {/* Пред. предложение */}
        <NavButton
          onClick={handlePrevSentence}
          label="⏪"
          title="Пред. предложение (Shift+←)"
          disabled={hasNoWords}
          surfaceColor={surfaceColor}
          accentColor={accentColor}
          textColor={uiColors.text}
        />

        {/* Пред. слово */}
        <NavButton
          onClick={handlePrevWord}
          label="◀"
          title="Пред. слово (←)"
          disabled={hasNoWords || isAtStart}
          surfaceColor={surfaceColor}
          accentColor={accentColor}
          textColor={uiColors.text}
        />

        {/* Play/Pause */}
        <button
          onClick={handlePlayPause}
          disabled={hasNoWords}
          className="flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed min-w-[48px] min-h-[48px]"
          style={{
            backgroundColor: accentColor,
            color: '#ffffff',
          }}
          onMouseEnter={(e) => {
            if (!hasNoWords) {
              e.currentTarget.style.filter = 'brightness(1.1)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.filter = 'brightness(1)';
          }}
          aria-label={isPlaying ? 'Пауза (Space)' : 'Воспроизвести (Space)'}
          title={isPlaying ? 'Пауза (Space)' : 'Воспроизвести (Space)'}
          data-testid="play-pause-button"
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>

        {/* След. слово */}
        <NavButton
          onClick={handleNextWord}
          label="▶"
          title="След. слово (→)"
          disabled={hasNoWords || isAtEnd}
          surfaceColor={surfaceColor}
          accentColor={accentColor}
          textColor={uiColors.text}
        />

        {/* След. предложение */}
        <NavButton
          onClick={handleNextSentence}
          label="⏩"
          title="След. предложение (Shift+→)"
          disabled={hasNoWords}
          surfaceColor={surfaceColor}
          accentColor={accentColor}
          textColor={uiColors.text}
        />

        {/* В конец */}
        <NavButton
          onClick={handleGoToEnd}
          label="⏭"
          title="В конец (End)"
          disabled={hasNoWords || isAtEnd}
          surfaceColor={surfaceColor}
          accentColor={accentColor}
          textColor={uiColors.text}
        />

        {/* Stop */}
        <button
          onClick={handleStop}
          disabled={hasNoWords}
          className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ml-1 md:ml-2 min-w-[44px] min-h-[44px]"
          style={{
            backgroundColor: surfaceColor,
            color: uiColors.text,
          }}
          onMouseEnter={(e) => {
            if (!hasNoWords) {
              e.currentTarget.style.backgroundColor = accentColor;
              e.currentTarget.style.color = '#ffffff';
            }
          }}
          onMouseLeave={(e) => {
            if (!hasNoWords) {
              e.currentTarget.style.backgroundColor = surfaceColor;
              e.currentTarget.style.color = uiColors.text;
            }
          }}
          aria-label="Стоп"
          title="Стоп"
          data-testid="stop-button"
        >
          <StopIcon />
        </button>
      </div>
    </div>
  );
});

export default Controls;
