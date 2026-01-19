/**
 * Контейнер Reader - объединяет WordDisplay, ProgressBar и Controls.
 * @module components/Reader
 */

import { memo } from 'react';

import { useReader } from '../../hooks/useReader';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useProgressPersistence } from '../../hooks/useProgressPersistence';
import { useSettingsStore } from '../../stores/settingsStore';
import { WordDisplay } from './WordDisplay';
import { ContextPreview } from './ContextPreview';
import { ProgressBar } from './ProgressBar';
import { Controls } from './Controls';
import { ResumeDialog } from './ResumeDialog';

/**
 * Контейнер для RSVP Reader.
 *
 * Layout:
 * - WordDisplay занимает основное пространство (flex-1)
 * - ProgressBar показывает прогресс и оставшееся время
 * - Controls фиксированы внизу
 *
 * Горячие клавиши:
 * - Space: Play/Pause
 * - ArrowLeft/Right: Навигация по словам
 * - Shift+ArrowLeft/Right: Навигация по предложениям
 * - Home/End: В начало/конец
 * - ArrowUp/Down: +/- WPM
 *
 * @example
 * ```tsx
 * <Reader />
 * ```
 */
export const Reader = memo(function Reader() {
  const { currentWord } = useReader();
  const showContext = useSettingsStore((state) => state.showContext);

  // Подключаем горячие клавиши
  useKeyboardShortcuts();

  // Подключаем сохранение прогресса
  const {
    savedProgress,
    resumeFromSaved,
    dismissResumeDialog,
    showResumeDialog,
  } = useProgressPersistence();

  return (
    <div
      className="flex flex-col h-full w-full"
      data-testid="reader-container"
    >
      {/* Диалог восстановления прогресса */}
      {showResumeDialog && savedProgress && (
        <ResumeDialog
          progress={savedProgress}
          onResume={resumeFromSaved}
          onStartOver={dismissResumeDialog}
        />
      )}

      {/* WordDisplay или ContextPreview в зависимости от настройки */}
      <div className="flex-1 flex items-center justify-center min-h-0">
        {showContext ? (
          <ContextPreview />
        ) : (
          <WordDisplay word={currentWord} />
        )}
      </div>

      {/* ProgressBar между WordDisplay и Controls */}
      <div className="flex-shrink-0 border-t border-gray-700">
        <ProgressBar />
      </div>

      {/* Controls внизу */}
      <div className="flex-shrink-0 border-t border-gray-700">
        <Controls />
      </div>
    </div>
  );
});

export default Reader;

// Re-export компоненты
export { WordDisplay } from './WordDisplay';
export { ContextPreview } from './ContextPreview';
export { ProgressBar } from './ProgressBar';
export { Controls } from './Controls';
export { ResumeDialog } from './ResumeDialog';
