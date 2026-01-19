/**
 * Компонент для отображения слова с ORP-подсветкой.
 * @module components/Reader/WordDisplay
 */

import { memo, useMemo } from 'react';

import type { ParsedWord } from '../../types';
import { useSettingsStore } from '../../stores/settingsStore';

/**
 * Props для компонента WordDisplay.
 */
interface WordDisplayProps {
  /** Текущее слово для отображения (null если нет слова) */
  word: ParsedWord | null;
}

/** Цвет ORP-буквы */
const ORP_COLOR = '#ff0000';

/**
 * Разбивает слово на три части относительно ORP-индекса.
 *
 * @param word - Слово для разбиения
 * @param orpIndex - Индекс ORP-буквы
 * @returns Объект с тремя частями: beforeORP, orpChar, afterORP
 */
function splitByORP(word: string, orpIndex: number): {
  beforeORP: string;
  orpChar: string;
  afterORP: string;
} {
  // Защита от некорректного индекса
  const safeIndex = Math.max(0, Math.min(orpIndex, word.length - 1));

  return {
    beforeORP: word.slice(0, safeIndex),
    orpChar: word[safeIndex] ?? '',
    afterORP: word.slice(safeIndex + 1),
  };
}

/**
 * Компонент для отображения текущего слова с ORP-подсветкой.
 *
 * ORP (Optimal Recognition Point) - оптимальная точка распознавания,
 * буква, на которую должен фокусироваться читатель для максимальной
 * скорости чтения.
 *
 * @example
 * ```tsx
 * const word: ParsedWord = {
 *   word: "reading",
 *   orpIndex: 2,
 *   // ...остальные поля
 * };
 *
 * <WordDisplay word={word} />
 * // Результат: "re" + "a" (красная) + "ding"
 * ```
 */
export const WordDisplay = memo(function WordDisplay({
  word,
}: WordDisplayProps) {
  // Подписка на настройки из store
  const fontSize = useSettingsStore((state) => state.fontSize);
  const fontFamily = useSettingsStore((state) => state.fontFamily);
  const textColor = useSettingsStore((state) => state.textColor);
  const backgroundColor = useSettingsStore((state) => state.backgroundColor);
  const showORP = useSettingsStore((state) => state.showORP);

  // Мемоизация разбиения слова на части
  const wordParts = useMemo(() => {
    if (!word) return null;
    return splitByORP(word.word, word.orpIndex);
  }, [word]);

  // Стили контейнера
  const containerStyle = useMemo(
    () => ({
      backgroundColor,
      fontFamily,
    }),
    [backgroundColor, fontFamily]
  );

  // Стили текста
  const textStyle = useMemo(
    () => ({
      fontSize: `${fontSize}px`,
      color: textColor,
    }),
    [fontSize, textColor]
  );

  // Стиль ORP-буквы
  const orpStyle = useMemo(
    () => ({
      fontSize: `${fontSize}px`,
      color: ORP_COLOR,
    }),
    [fontSize]
  );

  // Если нет слова, показываем пустой контейнер
  if (!word || !wordParts) {
    return (
      <div
        className="flex items-center justify-center w-full h-full"
        style={containerStyle}
        data-testid="word-display-empty"
      >
        {/* Placeholder для сохранения высоты */}
        <span
          style={textStyle}
          className="opacity-0 select-none"
          aria-hidden="true"
        >
          placeholder
        </span>
      </div>
    );
  }

  const { beforeORP, orpChar, afterORP } = wordParts;

  return (
    <div
      className="flex items-center justify-center w-full h-full"
      style={containerStyle}
      data-testid="word-display"
    >
      {showORP ? (
        // С ORP-подсветкой
        <span className="whitespace-nowrap" aria-label={word.word}>
          <span style={textStyle}>{beforeORP}</span>
          <span style={orpStyle} data-testid="orp-char">
            {orpChar}
          </span>
          <span style={textStyle}>{afterORP}</span>
        </span>
      ) : (
        // Без ORP-подсветки
        <span style={textStyle} className="whitespace-nowrap">
          {word.word}
        </span>
      )}
    </div>
  );
});

export default WordDisplay;
