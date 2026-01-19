/**
 * Компонент для отображения контекста: предыдущее, текущее и следующее слово.
 * @module components/Reader/ContextPreview
 */

import { memo, useMemo } from 'react';

import type { ParsedWord } from '../../types';
import { useReaderStore } from '../../stores/readerStore';
import { useSettingsStore } from '../../stores/settingsStore';

/** Цвет ORP-буквы */
const ORP_COLOR = '#ff0000';

/** Opacity для контекстных слов (prev/next) */
const CONTEXT_OPACITY = 0.3;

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
  const safeIndex = Math.max(0, Math.min(orpIndex, word.length - 1));

  return {
    beforeORP: word.slice(0, safeIndex),
    orpChar: word[safeIndex] ?? '',
    afterORP: word.slice(safeIndex + 1),
  };
}

/**
 * Props для внутреннего компонента отображения слова.
 */
interface WordPartProps {
  /** Слово для отображения */
  word: ParsedWord | null;
  /** Размер шрифта */
  fontSize: number;
  /** Цвет текста */
  textColor: string;
  /** Семейство шрифта */
  fontFamily: string;
  /** Показывать ORP подсветку */
  showORP: boolean;
  /** Opacity для слова */
  opacity: number;
}

/**
 * Внутренний компонент для отображения одного слова.
 */
const WordPart = memo(function WordPart({
  word,
  fontSize,
  textColor,
  fontFamily,
  showORP,
  opacity,
}: WordPartProps) {
  const wordParts = useMemo(() => {
    if (!word) return null;
    return splitByORP(word.word, word.orpIndex);
  }, [word]);

  const textStyle = useMemo(
    () => ({
      fontSize: `${fontSize}px`,
      color: textColor,
      fontFamily,
      opacity,
    }),
    [fontSize, textColor, fontFamily, opacity]
  );

  const orpStyle = useMemo(
    () => ({
      fontSize: `${fontSize}px`,
      color: ORP_COLOR,
      fontFamily,
      opacity,
    }),
    [fontSize, fontFamily, opacity]
  );

  // Если нет слова, показываем placeholder
  if (!word || !wordParts) {
    return (
      <span
        style={{ ...textStyle, opacity: 0 }}
        className="whitespace-nowrap select-none"
        aria-hidden="true"
      >
        ...
      </span>
    );
  }

  const { beforeORP, orpChar, afterORP } = wordParts;

  // ORP подсветка только для текущего слова (opacity === 1)
  const isCurrentWord = opacity === 1;

  return (
    <span className="whitespace-nowrap" aria-label={word.word}>
      {showORP && isCurrentWord ? (
        <>
          <span style={textStyle}>{beforeORP}</span>
          <span style={orpStyle}>{orpChar}</span>
          <span style={textStyle}>{afterORP}</span>
        </>
      ) : (
        <span style={textStyle}>{word.word}</span>
      )}
    </span>
  );
});

/**
 * Компонент для отображения контекста: предыдущее, текущее и следующее слово.
 *
 * Prev и next слова отображаются с opacity 0.3.
 * Текущее слово по центру с полной непрозрачностью и ORP-подсветкой.
 *
 * @example
 * ```tsx
 * <ContextPreview />
 * ```
 */
export const ContextPreview = memo(function ContextPreview() {
  // Подписка на readerStore
  const words = useReaderStore((state) => state.words);
  const currentIndex = useReaderStore((state) => state.currentIndex);

  // Подписка на settingsStore
  const fontSize = useSettingsStore((state) => state.fontSize);
  const fontFamily = useSettingsStore((state) => state.fontFamily);
  const textColor = useSettingsStore((state) => state.textColor);
  const backgroundColor = useSettingsStore((state) => state.backgroundColor);
  const showORP = useSettingsStore((state) => state.showORP);

  // Получаем prev, current, next слова
  const { prevWord, currentWord, nextWord } = useMemo(() => {
    if (words.length === 0) {
      return { prevWord: null, currentWord: null, nextWord: null };
    }

    return {
      prevWord: currentIndex > 0 ? words[currentIndex - 1] : null,
      currentWord: currentIndex < words.length ? words[currentIndex] : null,
      nextWord: currentIndex < words.length - 1 ? words[currentIndex + 1] : null,
    };
  }, [words, currentIndex]);

  // Стили контейнера
  const containerStyle = useMemo(
    () => ({
      backgroundColor,
      fontFamily,
    }),
    [backgroundColor, fontFamily]
  );

  // Стиль разделителя
  const separatorStyle = useMemo(
    () => ({
      color: textColor,
      opacity: 0.2,
      fontSize: `${fontSize * 0.5}px`,
    }),
    [textColor, fontSize]
  );

  return (
    <div
      className="flex items-center justify-center w-full h-full gap-4"
      style={containerStyle}
      data-testid="context-preview"
    >
      {/* Prev word */}
      <div className="flex-shrink-0 min-w-0" data-testid="context-prev">
        <WordPart
          word={prevWord}
          fontSize={fontSize}
          textColor={textColor}
          fontFamily={fontFamily}
          showORP={false}
          opacity={CONTEXT_OPACITY}
        />
      </div>

      {/* Separator */}
      <span style={separatorStyle} aria-hidden="true">
        {prevWord ? '•' : ''}
      </span>

      {/* Current word */}
      <div className="flex-shrink-0" data-testid="context-current">
        <WordPart
          word={currentWord}
          fontSize={fontSize}
          textColor={textColor}
          fontFamily={fontFamily}
          showORP={showORP}
          opacity={1}
        />
      </div>

      {/* Separator */}
      <span style={separatorStyle} aria-hidden="true">
        {nextWord ? '•' : ''}
      </span>

      {/* Next word */}
      <div className="flex-shrink-0 min-w-0" data-testid="context-next">
        <WordPart
          word={nextWord}
          fontSize={fontSize}
          textColor={textColor}
          fontFamily={fontFamily}
          showORP={false}
          opacity={CONTEXT_OPACITY}
        />
      </div>
    </div>
  );
});

export default ContextPreview;
