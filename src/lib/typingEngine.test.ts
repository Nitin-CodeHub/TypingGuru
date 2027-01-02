import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TypingEngine } from './typingEngine';

describe('TypingEngine', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('computes WPM, accuracy and errors', () => {
    const engine = new TypingEngine();
    engine.startSession('abcdefghij extra', 'english');
    vi.advanceTimersByTime(60_000);
    engine.setTypedText('abcdefghiX');
    expect(engine.getStats()).toMatchObject({ wpm: 2, accuracy: 90, incorrectChars: 1, correctChars: 9 });
  });

  it('excludes paused time', () => {
    const engine = new TypingEngine();
    engine.startSession('hello world', 'english');
    vi.advanceTimersByTime(10_000);
    engine.pause();
    vi.advanceTimersByTime(50_000);
    engine.resume();
    vi.advanceTimersByTime(5_000);
    expect(engine.getStats().timeElapsed).toBe(15);
  });

  it('handles backspace and reset', () => {
    const engine = new TypingEngine();
    engine.startSession('नमस्ते दोस्त', 'hindi');
    engine.setTypedText('नमX');
    engine.backspace();
    expect(engine.getStats()).toMatchObject({ totalChars: 2, incorrectChars: 0 });
    engine.reset();
    expect(engine.getStats().totalChars).toBe(0);
  });
});
