/**
 * Утилиты для обработки текста в RSVP Reader.
 * @module utils/textProcessor
 */

import type { ParsedWord } from '../types';

/** Символы пунктуации, требующие паузы */
const PUNCTUATION_MARKS = [',', ';', ':', '—', '-'];

/** Символы конца предложения */
const SENTENCE_END_MARKS = ['.', '!', '?'];

/**
 * Вычисляет индекс ORP (Optimal Recognition Point) для слова.
 * ORP — это буква, на которую глаз фокусируется при чтении.
 *
 * @param wordLength - Длина слова (только буквы, без пунктуации)
 * @returns Индекс ORP-буквы (0-based)
 *
 * @example
 * calculateOrpIndex(1);  // 0
 * calculateOrpIndex(3);  // 1
 * calculateOrpIndex(7);  // 2
 * calculateOrpIndex(12); // 3
 * calculateOrpIndex(15); // 4
 */
export function calculateOrpIndex(wordLength: number): number {
  if (wordLength <= 1) return 0;
  if (wordLength <= 5) return 1;
  if (wordLength <= 9) return 2;
  if (wordLength <= 13) return 3;
  return 4;
}

/**
 * Очищает слово от пунктуации для подсчёта длины.
 *
 * @param word - Слово с возможной пунктуацией
 * @returns Слово без пунктуации
 */
function cleanWord(word: string): string {
  return word.replace(/[.,;:!?\-—'"«»()[\]{}]/g, '');
}

/**
 * Проверяет, содержит ли слово пунктуацию (запятая, точка с запятой и т.д.).
 *
 * @param word - Слово для проверки
 * @returns true, если слово содержит пунктуацию
 */
function hasPunctuation(word: string): boolean {
  return PUNCTUATION_MARKS.some(mark => word.includes(mark));
}

/**
 * Проверяет, является ли слово концом предложения.
 *
 * @param word - Слово для проверки
 * @returns true, если слово заканчивается на . ! ?
 */
function isEndOfSentence(word: string): boolean {
  return SENTENCE_END_MARKS.some(mark => word.endsWith(mark));
}

/**
 * Разбивает текст на слова с метаданными для RSVP-отображения.
 *
 * @param text - Исходный текст для разбора
 * @returns Массив слов с метаданными
 *
 * @example
 * const words = parseText("Hello, world! How are you?");
 * // Возвращает массив ParsedWord с правильными индексами и флагами
 */
export function parseText(text: string): ParsedWord[] {
  if (!text || !text.trim()) {
    return [];
  }

  const result: ParsedWord[] = [];
  let wordIndex = 0;

  // Разбиваем на абзацы (двойной или одинарный перенос строки)
  const paragraphs = text.split(/\n\n|\n/).filter(p => p.trim());

  for (let paragraphIndex = 0; paragraphIndex < paragraphs.length; paragraphIndex++) {
    const paragraph = paragraphs[paragraphIndex].trim();
    const isLastParagraph = paragraphIndex === paragraphs.length - 1;

    // Разбиваем абзац на предложения
    // Используем regex, который сохраняет разделители
    const sentenceParts = paragraph.split(/(?<=[.!?])\s+/);
    let sentenceIndex = 0;

    for (let i = 0; i < sentenceParts.length; i++) {
      const sentencePart = sentenceParts[i].trim();
      if (!sentencePart) continue;

      const isLastSentencePart = i === sentenceParts.length - 1;

      // Разбиваем на слова
      const words = sentencePart.split(/\s+/).filter(w => w.trim());

      for (let j = 0; j < words.length; j++) {
        const word = words[j].trim();
        if (!word) continue;

        const isLastWordInSentencePart = j === words.length - 1;
        const isLastWordInParagraph = isLastSentencePart && isLastWordInSentencePart;
        const wordIsEndOfSentence = isEndOfSentence(word);
        const cleanedWord = cleanWord(word);
        const wordLength = cleanedWord.length;

        const parsedWord: ParsedWord = {
          word,
          index: wordIndex,
          sentenceIndex,
          paragraphIndex,
          hasPunctuation: hasPunctuation(word),
          isLongWord: wordLength > 8,
          isEndOfSentence: wordIsEndOfSentence,
          isEndOfParagraph: isLastParagraph && isLastWordInParagraph,
          orpIndex: calculateOrpIndex(wordLength),
        };

        result.push(parsedWord);
        wordIndex++;

        // Увеличиваем индекс предложения, если это конец предложения
        if (wordIsEndOfSentence) {
          sentenceIndex++;
        }
      }
    }
  }

  return result;
}
