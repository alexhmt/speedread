/**
 * Компонент для ввода текста.
 * @module components/Input/TextInput
 */

import { memo, useState, useCallback, useMemo } from 'react';
import { FileUpload } from './FileUpload';
import { useSettingsStore } from '../../stores/settingsStore';

/**
 * Props для компонента TextInput.
 */
interface TextInputProps {
  /** Callback при отправке текста */
  onSubmit: (text: string) => void;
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
 * Компонент textarea для вставки текста с кнопкой "Начать чтение".
 *
 * @example
 * ```tsx
 * <TextInput onSubmit={(text) => console.log('Text:', text)} />
 * ```
 */
export const TextInput = memo(function TextInput({ onSubmit }: TextInputProps) {
  const [text, setText] = useState('');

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
    placeholder: contrastMode === 'dark' ? '#6b7280' : '#9ca3af',
  }), [contrastMode]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setText(e.target.value);
    },
    []
  );

  const handleSubmit = useCallback(() => {
    const trimmedText = text.trim();
    if (trimmedText) {
      onSubmit(trimmedText);
    }
  }, [text, onSubmit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      // Ctrl+Enter для отправки
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const isDisabled = text.trim().length === 0;

  /**
   * Обработчик загрузки файла — устанавливает текст из файла в textarea.
   */
  const handleFileLoad = useCallback((loadedText: string) => {
    setText(loadedText);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-4">
      {/* Описание приложения */}
      <div className="text-center mb-6">
        <h2
          className="text-2xl md:text-3xl font-bold mb-3 transition-colors duration-300"
          style={{ color: uiColors.text }}
        >
          Быстрое чтение RSVP
        </h2>
        <p
          className="text-sm md:text-base leading-relaxed max-w-lg transition-colors duration-300"
          style={{ color: uiColors.secondaryText }}
        >
          RSVP (Rapid Serial Visual Presentation) — техника скорочтения, при которой слова
          показываются по одному в центре экрана. Это устраняет движение глаз и позволяет
          читать в 2-3 раза быстрее обычного.
        </p>
      </div>

      <textarea
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Вставьте текст для быстрого чтения...&#10;&#10;Ctrl+Enter для начала чтения"
        className="w-full h-48 md:h-64 p-4 text-base md:text-lg rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200"
        style={{
          backgroundColor: surfaceColor,
          color: uiColors.text,
          borderColor: uiColors.border,
          borderWidth: '1px',
          borderStyle: 'solid',
        }}
        aria-label="Текст для чтения"
        data-testid="text-input"
      />

      {/* Разделитель */}
      <div className="flex items-center w-full my-4">
        <div
          className="flex-1 transition-colors duration-300"
          style={{ borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: uiColors.border }}
        />
        <span
          className="px-4 text-sm transition-colors duration-300"
          style={{ color: uiColors.secondaryText }}
        >
          или
        </span>
        <div
          className="flex-1 transition-colors duration-300"
          style={{ borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: uiColors.border }}
        />
      </div>

      {/* Загрузка файла */}
      <FileUpload onFileLoad={handleFileLoad} />

      <button
        onClick={handleSubmit}
        disabled={isDisabled}
        className="mt-4 px-6 md:px-8 py-3 text-base md:text-lg font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 min-h-[48px] min-w-[140px]"
        style={{
          backgroundColor: accentColor,
          color: '#ffffff',
        }}
        onMouseEnter={(e) => {
          if (!isDisabled) {
            e.currentTarget.style.filter = 'brightness(1.1)';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.filter = 'brightness(1)';
        }}
        data-testid="start-button"
      >
        Начать чтение
      </button>
    </div>
  );
});

export default TextInput;
