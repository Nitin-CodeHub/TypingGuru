import { describe, expect, it } from 'vitest';
import {
  detectFontType,
  krutiDevToUnicode,
  transliterateToHindi,
  unicodeToKrutiDev,
} from './fontConverter';

describe('font conversion utilities', () => {
  it('detects Unicode Hindi text', () => {
    expect(detectFontType('नमस्ते')).toBe('unicode');
  });

  it('defaults non-Unicode text to the documented KrutiDev detection result', () => {
    expect(detectFontType('hello')).toBe('krutidev-010');
  });

  it('maps supported single KrutiDev characters to Unicode', () => {
    expect(krutiDevToUnicode('a')).toBe('क');
  });

  it('maps supported Unicode characters to KrutiDev', () => {
    expect(unicodeToKrutiDev('क')).toBe('a');
  });

  it('transliterates supported basic consonant sequences', () => {
    expect(transliterateToHindi('kh')).toBe('ख');
    expect(transliterateToHindi('k')).toBe('क');
  });

  it('preserves unsupported text rather than silently dropping it', () => {
    expect(transliterateToHindi('xyz!')).toContain('!');
  });
});

describe('transliterateToHindi words', () => {
  it.each([
    ['namaste', 'नमस्ते'],
    ['kaise ho', 'कैसे हो'],
    ['dhanyavaad', 'धन्यवाद'],
    ['mera naam', 'मेरा नाम'],
    ['hari', 'हरि'],
  ])('%s -> %s', (input, expected) => expect(transliterateToHindi(input)).toBe(expected));
});
