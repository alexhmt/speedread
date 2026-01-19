/**
 * Компонент для загрузки текстовых файлов.
 * @module components/Input/FileUpload
 */

import { memo, useState, useCallback, useRef, useMemo } from 'react';
import { parseTxtFile, FileParseError } from '../../utils/fileParser';
import { useSettingsStore } from '../../stores/settingsStore';

/**
 * Props для компонента FileUpload.
 */
interface FileUploadProps {
  /** Callback при успешной загрузке текста из файла */
  onFileLoad: (text: string) => void;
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
 * Компонент для загрузки .txt файлов через input или drag & drop.
 *
 * @example
 * ```tsx
 * <FileUpload onFileLoad={(text) => setText(text)} />
 * ```
 */
export const FileUpload = memo(function FileUpload({ onFileLoad }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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
    border: contrastMode === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)',
    borderHover: contrastMode === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
  }), [contrastMode]);

  /**
   * Обрабатывает загруженный файл.
   */
  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setIsLoading(true);

      try {
        const text = await parseTxtFile(file);
        onFileLoad(text);
      } catch (err) {
        if (err instanceof FileParseError) {
          setError(err.message);
        } else {
          setError('Неизвестная ошибка при загрузке файла');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [onFileLoad]
  );

  /**
   * Обработчик изменения input[type="file"].
   */
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
      // Сбрасываем input для повторной загрузки того же файла
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    },
    [handleFile]
  );

  /**
   * Обработчик клика по зоне загрузки.
   */
  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  /**
   * Обработчик нажатия Enter/Space на зоне загрузки.
   */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleClick();
      }
    },
    [handleClick]
  );

  /**
   * Обработчик drag over.
   */
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  /**
   * Обработчик drag leave.
   */
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  /**
   * Обработчик drop.
   */
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const file = e.dataTransfer.files?.[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  // Стили для зоны загрузки
  const dropZoneStyle = useMemo(() => ({
    backgroundColor: isDragOver ? `${accentColor}20` : `${surfaceColor}80`,
    borderColor: isDragOver ? accentColor : uiColors.border,
  }), [isDragOver, accentColor, surfaceColor, uiColors.border]);

  return (
    <div className="w-full">
      {/* Скрытый input для выбора файла */}
      <input
        ref={inputRef}
        type="file"
        accept=".txt"
        onChange={handleInputChange}
        className="hidden"
        aria-label="Выбрать текстовый файл"
        data-testid="file-input"
      />

      {/* Зона drag & drop */}
      <div
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          w-full p-6 border-2 border-dashed rounded-lg cursor-pointer
          flex flex-col items-center justify-center gap-2
          transition-all duration-200
          ${isLoading ? 'opacity-50 cursor-wait' : ''}
        `}
        style={dropZoneStyle}
        onMouseEnter={(e) => {
          if (!isDragOver && !isLoading) {
            e.currentTarget.style.borderColor = uiColors.borderHover;
          }
        }}
        onMouseLeave={(e) => {
          if (!isDragOver) {
            e.currentTarget.style.borderColor = uiColors.border;
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Зона загрузки файла. Перетащите файл или нажмите для выбора"
        data-testid="drop-zone"
      >
        {/* Иконка файла */}
        <svg
          className="w-10 h-10 transition-colors duration-200"
          style={{ color: uiColors.secondaryText }}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>

        {/* Текст */}
        {isLoading ? (
          <span
            className="transition-colors duration-200"
            style={{ color: uiColors.secondaryText }}
          >
            Загрузка...
          </span>
        ) : (
          <span
            className="text-center transition-colors duration-200"
            style={{ color: uiColors.secondaryText }}
          >
            Перетащите .txt файл или кликните для выбора
          </span>
        )}
      </div>

      {/* Сообщение об ошибке */}
      {error && (
        <div
          className="mt-2 p-2 text-sm rounded transition-colors duration-200"
          style={{
            color: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: 'rgba(239, 68, 68, 0.2)',
          }}
          role="alert"
          data-testid="error-message"
        >
          {error}
        </div>
      )}
    </div>
  );
});

export default FileUpload;
