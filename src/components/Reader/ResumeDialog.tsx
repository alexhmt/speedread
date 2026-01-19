/**
 * Диалог восстановления прогресса чтения.
 * @module components/Reader/ResumeDialog
 */

import { memo, useMemo } from 'react';

import { useSettingsStore } from '../../stores/settingsStore';
import type { ProgressEntry } from '../../hooks/useProgressPersistence';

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
 * Пропсы компонента ResumeDialog.
 */
interface ResumeDialogProps {
  /** Сохранённый прогресс */
  progress: ProgressEntry;
  /** Обработчик "Продолжить" */
  onResume: () => void;
  /** Обработчик "Начать сначала" */
  onStartOver: () => void;
}

/**
 * Диалог восстановления прогресса.
 *
 * Показывается когда найден сохранённый прогресс для текущего текста.
 * Предлагает пользователю продолжить с сохранённой позиции или начать сначала.
 *
 * @example
 * ```tsx
 * {showResumeDialog && savedProgress && (
 *   <ResumeDialog
 *     progress={savedProgress}
 *     onResume={resumeFromSaved}
 *     onStartOver={dismissResumeDialog}
 *   />
 * )}
 * ```
 */
export const ResumeDialog = memo(function ResumeDialog({
  progress,
  onResume,
  onStartOver,
}: ResumeDialogProps) {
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
    overlay: contrastMode === 'dark' ? 'rgba(0, 0, 0, 0.7)' : 'rgba(0, 0, 0, 0.5)',
  }), [contrastMode]);

  // Вычисляем процент прогресса
  const percentage = progress.totalWords > 0
    ? Math.round((progress.position / progress.totalWords) * 100)
    : 0;

  // Форматируем дату последнего чтения
  const lastReadDate = useMemo(() => {
    const date = new Date(progress.lastRead);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) {
      return 'только что';
    } else if (diffMins < 60) {
      return `${diffMins} мин. назад`;
    } else if (diffHours < 24) {
      return `${diffHours} ч. назад`;
    } else if (diffDays === 1) {
      return 'вчера';
    } else if (diffDays < 7) {
      return `${diffDays} дн. назад`;
    } else {
      return date.toLocaleDateString('ru-RU');
    }
  }, [progress.lastRead]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: uiColors.overlay }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-dialog-title"
      data-testid="resume-dialog"
    >
      <div
        className="w-full max-w-sm rounded-lg shadow-xl p-6 space-y-4"
        style={{
          backgroundColor: surfaceColor,
          color: uiColors.text,
        }}
      >
        {/* Заголовок */}
        <h2
          id="resume-dialog-title"
          className="text-lg font-semibold text-center"
        >
          Продолжить чтение?
        </h2>

        {/* Информация о прогрессе */}
        <div className="text-center space-y-2">
          <p className="text-2xl font-bold" style={{ color: accentColor }}>
            {progress.position + 1} из {progress.totalWords}
          </p>
          <p
            className="text-sm"
            style={{ color: uiColors.secondaryText }}
          >
            {percentage}% прочитано
          </p>
          <p
            className="text-xs"
            style={{ color: uiColors.secondaryText }}
          >
            Последнее чтение: {lastReadDate}
          </p>
        </div>

        {/* Превью текста */}
        {progress.textPreview && (
          <p
            className="text-sm italic truncate text-center px-2"
            style={{ color: uiColors.secondaryText }}
          >
            "{progress.textPreview}..."
          </p>
        )}

        {/* Кнопки */}
        <div className="flex flex-col gap-3 pt-2">
          <button
            onClick={onResume}
            className="w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{
              backgroundColor: accentColor,
              color: '#ffffff',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.filter = 'brightness(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.filter = 'brightness(1)';
            }}
            data-testid="resume-button"
          >
            Продолжить
          </button>

          <button
            onClick={onStartOver}
            className="w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{
              backgroundColor: 'transparent',
              color: uiColors.secondaryText,
              border: `1px solid ${uiColors.secondaryText}`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = surfaceColor;
              e.currentTarget.style.color = uiColors.text;
              e.currentTarget.style.borderColor = uiColors.text;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = uiColors.secondaryText;
              e.currentTarget.style.borderColor = uiColors.secondaryText;
            }}
            data-testid="start-over-button"
          >
            Начать сначала
          </button>
        </div>
      </div>
    </div>
  );
});

export default ResumeDialog;
