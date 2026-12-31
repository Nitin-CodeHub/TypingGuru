// Reliable typing session engine. Input is synchronized from the textarea so
// paste, backspace, selection replacement and IME composition are measured correctly.

export interface TypingSession {
  id: string;
  startTime: number;
  endTime: number | null;
  language: 'english' | 'hindi';
  originalText: string;
  typedText: string;
  keyEvents: KeyEvent[];
  isComplete: boolean;
}
export interface KeyEvent {
  key: string;
  timestamp: number;
  isCorrect: boolean;
  expectedChar: string;
  position: number;
}
export interface TypingStats {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errorRate: number;
  correctChars: number;
  incorrectChars: number;
  totalChars: number;
  totalKeystrokes: number;
  timeElapsed: number;
  consistency: number;
  burstSpeed: number[];
  averageBurstSpeed: number;
}
export interface CharacterStats {
  char: string;
  correct: number;
  incorrect: number;
  averageTime: number;
}

export class TypingEngine {
  private session: TypingSession | null = null;
  private isPaused = false;
  private pauseTime = 0;
  private totalPauseTime = 0;

  startSession(text: string, language: 'english' | 'hindi'): void {
    this.session = {
      id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
      startTime: Date.now(),
      endTime: null,
      language,
      originalText: text,
      typedText: '',
      keyEvents: [],
      isComplete: false
    };
    this.isPaused = false;
    this.pauseTime = 0;
    this.totalPauseTime = 0;
  }

  appendText(text: string): void {
    if (!this.session || this.isPaused || this.session.isComplete || !text) return;
    this.session.originalText += text;
  }

  // Reconcile the complete controlled-input value. This avoids counting a
  // backspace as a character and correctly handles paste/selection/IME input.
  setTypedText(value: string): void {
    if (!this.session || this.isPaused || this.session.isComplete) return;
    const next = value.slice(0, this.session.originalText.length);
    const previous = this.session.typedText;
    let commonPrefix = 0;
    while (
      commonPrefix < previous.length &&
      commonPrefix < next.length &&
      previous[commonPrefix] === next[commonPrefix]
    ) commonPrefix++;

    const events = this.session.keyEvents.slice(0, commonPrefix);
    const now = Date.now();
    for (let position = commonPrefix; position < next.length; position++) {
      const key = next[position];
      const expectedChar = this.session.originalText[position] ?? '';
      events.push({
        key,
        timestamp: now,
        isCorrect: key === expectedChar,
        expectedChar,
        position
      });
    }

    this.session.typedText = next;
    this.session.keyEvents = events;
    if (next.length >= this.session.originalText.length) this.finish();
  }

  processKey(key: string): { isCorrect: boolean; expectedChar: string | null; isComplete: boolean } {
    if (!this.session || this.isPaused || this.session.isComplete) {
      return { isCorrect: false, expectedChar: null, isComplete: false };
    }
    const position = this.session.typedText.length;
    const expectedChar = this.session.originalText[position] ?? '';
    this.setTypedText(this.session.typedText + key);
    return {
      isCorrect: key === expectedChar,
      expectedChar,
      isComplete: Boolean(this.session?.isComplete)
    };
  }

  backspace(): void {
    if (this.session && !this.isPaused && !this.session.isComplete) {
      this.setTypedText(this.session.typedText.slice(0, -1));
    }
  }

  pause(): void {
    if (this.session && !this.isPaused && !this.session.isComplete) {
      this.isPaused = true;
      this.pauseTime = Date.now();
    }
  }

  resume(): void {
    if (this.session && this.isPaused) {
      this.isPaused = false;
      this.totalPauseTime += Date.now() - this.pauseTime;
    }
  }

  finish(): void {
    if (!this.session || this.session.endTime !== null) return;
    this.session.endTime = Date.now();
    this.session.isComplete = true;
  }

  reset(): void {
    this.session = null;
    this.isPaused = false;
    this.pauseTime = 0;
    this.totalPauseTime = 0;
  }

  getTypedText(): string {
    return this.session?.typedText ?? '';
  }

  getStats(): TypingStats {
    if (!this.session) return this.getEmptyStats();

    const now = this.session.endTime ?? (this.isPaused ? this.pauseTime : Date.now());
    const elapsedMs = Math.max(0, now - this.session.startTime - this.totalPauseTime);
    const minutes = elapsedMs / 60000;
    const events = this.session.keyEvents;
    const correctChars = events.filter(event => event.isCorrect).length;
    const incorrectChars = events.length - correctChars;
    const totalChars = events.length;
    const rawWpm = minutes > 0 ? Math.round((totalChars / 5) / minutes) : 0;
    const wpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 0;
    const errorRate = totalChars > 0 ? Math.round((incorrectChars / totalChars) * 100) : 0;

    const windows = new Map<number, number>();
    for (const event of events) {
      const bucket = Math.floor((event.timestamp - this.session.startTime) / 5000);
      windows.set(bucket, (windows.get(bucket) ?? 0) + 1);
    }
    const burstSpeed = [...windows.values()].map(count => Math.round((count / 5) * 12));
    const averageBurstSpeed = burstSpeed.length
      ? Math.round(burstSpeed.reduce((sum, speed) => sum + speed, 0) / burstSpeed.length)
      : wpm;
    const mean = averageBurstSpeed;
    const variance = burstSpeed.length > 1
      ? burstSpeed.reduce((sum, speed) => sum + (speed - mean) ** 2, 0) / burstSpeed.length
      : 0;
    const consistency = burstSpeed.length > 1 && mean > 0
      ? Math.max(0, Math.min(100, Math.round(100 - (Math.sqrt(variance) / mean) * 100)))
      : 100;

    return {
      wpm, rawWpm, accuracy, errorRate, correctChars, incorrectChars,
      totalChars, totalKeystrokes: totalChars, timeElapsed: Math.floor(elapsedMs / 1000),
      consistency, burstSpeed, averageBurstSpeed
    };
  }

  getCharacterStats(): CharacterStats[] {
    if (!this.session) return [];
    const stats: Record<string, CharacterStats> = {};
    for (const event of this.session.keyEvents) {
      const item = stats[event.expectedChar] ??= {
        char: event.expectedChar, correct: 0, incorrect: 0, averageTime: 0
      };
      if (event.isCorrect) item.correct++;
      else item.incorrect++;
    }
    return Object.values(stats);
  }

  isSessionActive(): boolean {
    return Boolean(this.session && !this.session.isComplete);
  }

  isPausedSession(): boolean {
    return this.isPaused;
  }

  private getEmptyStats(): TypingStats {
    return {
      wpm: 0, rawWpm: 0, accuracy: 0, errorRate: 0, correctChars: 0,
      incorrectChars: 0, totalChars: 0, totalKeystrokes: 0, timeElapsed: 0,
      consistency: 100, burstSpeed: [], averageBurstSpeed: 0
    };
  }
}

export const typingEngine = new TypingEngine();
