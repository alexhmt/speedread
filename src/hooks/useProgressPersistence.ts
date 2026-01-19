/**
 * React hook для сохранения и восстановления прогресса чтения.
 * @module hooks/useProgressPersistence
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import { useReaderStore } from '../stores/readerStore';
import { createTextHash } from '../utils/textHash';

/**
 * Запись о прогрессе чтения.
 */
export interface ProgressEntry {
  /** Позиция (currentIndex) */
  position: number;
  /** Общее количество слов */
  totalWords: number;
  /** Timestamp последнего чтения */
  lastRead: number;
  /** Первые 50 символов текста для preview */
  textPreview: string;
}

/**
 * Хранилище прогресса в localStorage.
 */
interface ProgressStorage {
  [textHash: string]: ProgressEntry;
}

/** Ключ в localStorage */
const STORAGE_KEY = 'rsvp-progress';

/** Максимальное количество записей */
const MAX_ENTRIES = 20;

/** Сохранять каждые N слов */
const SAVE_INTERVAL = 10;

/**
 * Возвращаемое значение хука useProgressPersistence.
 */
export interface UseProgressPersistenceReturn {
  /** Найденный прогресс для текущего текста */
  savedProgress: ProgressEntry | null;
  /** Сохранить текущий прогресс */
  saveProgress: () => void;
  /** Очистить прогресс для текущего текста */
  clearProgress: () => void;
  /** Продолжить с сохранённой позиции */
  resumeFromSaved: () => void;
  /** Показывать ли диалог восстановления */
  showResumeDialog: boolean;
  /** Закрыть диалог */
  dismissResumeDialog: () => void;
}

/**
 * Получить все сохранённые записи из localStorage.
 */
function getStoredProgress(): ProgressStorage {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

/**
 * Сохранить записи в localStorage.
 */
function setStoredProgress(progress: ProgressStorage): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Игнорируем ошибки записи (например, превышение квоты)
  }
}

/**
 * Удалить старые записи, если превышен лимит.
 */
function pruneOldEntries(progress: ProgressStorage): ProgressStorage {
  const entries = Object.entries(progress);

  if (entries.length <= MAX_ENTRIES) {
    return progress;
  }

  // Сортируем по времени последнего чтения (старые первыми)
  entries.sort((a, b) => a[1].lastRead - b[1].lastRead);

  // Удаляем старые записи
  const toRemove = entries.length - MAX_ENTRIES;
  const pruned = { ...progress };

  for (let i = 0; i < toRemove; i++) {
    delete pruned[entries[i][0]];
  }

  return pruned;
}

/**
 * Hook для сохранения и восстановления прогресса чтения.
 *
 * @returns Объект с методами управления прогрессом
 *
 * @example
 * const {
 *   savedProgress,
 *   saveProgress,
 *   resumeFromSaved,
 *   showResumeDialog,
 *   dismissResumeDialog
 * } = useProgressPersistence();
 *
 * // Если есть сохранённый прогресс, показать диалог
 * if (showResumeDialog && savedProgress) {
 *   // Показать UI с опциями "Продолжить" / "Сначала"
 * }
 */
export function useProgressPersistence(): UseProgressPersistenceReturn {
  const text = useReaderStore((state) => state.text);
  const words = useReaderStore((state) => state.words);
  const currentIndex = useReaderStore((state) => state.currentIndex);
  const isPlaying = useReaderStore((state) => state.isPlaying);
  const goTo = useReaderStore((state) => state.goTo);

  const [savedProgress, setSavedProgress] = useState<ProgressEntry | null>(null);
  const [showResumeDialog, setShowResumeDialog] = useState(false);

  // Отслеживаем последнюю сохранённую позицию
  const lastSavedIndexRef = useRef<number>(0);
  // Хэш текущего текста
  const currentHashRef = useRef<string>('');
  // Флаг, что пользователь уже сделал выбор для этого текста
  const userChoiceMadeRef = useRef<boolean>(false);

  /**
   * Сохранить текущий прогресс.
   */
  const saveProgress = useCallback(() => {
    if (!text || words.length === 0) {
      return;
    }

    const hash = createTextHash(text);
    const entry: ProgressEntry = {
      position: currentIndex,
      totalWords: words.length,
      lastRead: Date.now(),
      textPreview: text.substring(0, 50),
    };

    let progress = getStoredProgress();
    progress[hash] = entry;
    progress = pruneOldEntries(progress);
    setStoredProgress(progress);

    lastSavedIndexRef.current = currentIndex;
  }, [text, words.length, currentIndex]);

  /**
   * Очистить прогресс для текущего текста.
   */
  const clearProgress = useCallback(() => {
    if (!text) {
      return;
    }

    const hash = createTextHash(text);
    const progress = getStoredProgress();
    delete progress[hash];
    setStoredProgress(progress);
    setSavedProgress(null);
  }, [text]);

  /**
   * Продолжить с сохранённой позиции.
   */
  const resumeFromSaved = useCallback(() => {
    if (savedProgress && savedProgress.position < words.length) {
      goTo(savedProgress.position);
    }
    setShowResumeDialog(false);
    userChoiceMadeRef.current = true;
  }, [savedProgress, words.length, goTo]);

  /**
   * Закрыть диалог (начать сначала).
   */
  const dismissResumeDialog = useCallback(() => {
    setShowResumeDialog(false);
    userChoiceMadeRef.current = true;
  }, []);

  // Эффект: при изменении текста проверяем наличие сохранённого прогресса
  useEffect(() => {
    if (!text) {
      setSavedProgress(null);
      setShowResumeDialog(false);
      currentHashRef.current = '';
      userChoiceMadeRef.current = false;
      return;
    }

    const hash = createTextHash(text);

    // Если это тот же текст, не показываем диалог повторно
    if (hash === currentHashRef.current) {
      return;
    }

    currentHashRef.current = hash;
    userChoiceMadeRef.current = false;
    lastSavedIndexRef.current = 0;

    const progress = getStoredProgress();
    const entry = progress[hash];

    if (entry && entry.position > 0 && entry.position < words.length) {
      setSavedProgress(entry);
      setShowResumeDialog(true);
    } else {
      setSavedProgress(null);
      setShowResumeDialog(false);
    }
  }, [text, words.length]);

  // Эффект: автосохранение каждые 10 слов
  useEffect(() => {
    if (!text || words.length === 0 || !userChoiceMadeRef.current) {
      return;
    }

    // Сохраняем каждые SAVE_INTERVAL слов
    if (currentIndex - lastSavedIndexRef.current >= SAVE_INTERVAL) {
      saveProgress();
    }
  }, [currentIndex, text, words.length, saveProgress]);

  // Эффект: сохранение при паузе
  useEffect(() => {
    if (!isPlaying && text && words.length > 0 && currentIndex > 0 && userChoiceMadeRef.current) {
      saveProgress();
    }
  }, [isPlaying, text, words.length, currentIndex, saveProgress]);

  return {
    savedProgress,
    saveProgress,
    clearProgress,
    resumeFromSaved,
    showResumeDialog,
    dismissResumeDialog,
  };
}
