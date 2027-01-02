// Unicode to KrutiDev and vice versa conversion utilities

// KrutiDev to Unicode mapping (simplified)
const krutiToUnicodeMap: Record<string, string> = {
  'd': 'अ', 'D': 'आ', 'p': 'इ', 'P': 'ई',
  '[': 'उ', '{': 'ऊ', 'k': 'ए', 'K': 'ऐ',
  ']': 'ओ', '}': 'औ', '´': 'अं', '¨': 'अः',
  'a': 'क', 's': 'ख', 'w': 'ग', 'W': 'घ',
  'q': 'ङ', 'l': 'च', 'L': 'छ', 'u': 'ज',
  'U': 'झ', '`': 'ञ', 'f': 'ट', 'F': 'ठ',
  'T': 'ड', 't': 'ढ', 'r': 'ण', 'n': 'त',
  'N': 'थ', 'j': 'द', 'J': 'ध', 'b': 'न',
  'v': 'प', 'V': 'फ', 'm': 'ब', 'M': 'भ',
  '<': 'म', 'h': 'य', 'H': 'र', 'c': 'ल',
  'C': 'व', 'i': 'श', 'I': 'ष', 'x': 'स',
  'X': 'ह', 'e': 'ा', 'E': 'ी', 'o': 'ु',
  'O': 'ू', 'g': 'े', 'G': 'ै', '\\': 'ो',
  '|': 'ौ', 'z': 'ं', 'Z': 'ँ', 'Y': '्',
  'S': 'ृ', 'A': 'क्ष', 'Q': 'त्र', 'R': 'ज्ञ'
};

// Unicode to KrutiDev mapping
const unicodeToKrutiMap: Record<string, string> = {};
Object.entries(krutiToUnicodeMap).forEach(([kruti, unicode]) => {
  unicodeToKrutiMap[unicode] = kruti;
});

// Convert KrutiDev text to Unicode
export function krutiDevToUnicode(text: string): string {
  let result = '';
  let i = 0;
  
  while (i < text.length) {
    const char = text[i];
    const nextChar = text[i + 1] || '';
    
    // Check for combined characters
    const combined = char + nextChar;
    if (krutiToUnicodeMap[combined]) {
      result += krutiToUnicodeMap[combined];
      i += 2;
      continue;
    }
    
    // Single character
    if (krutiToUnicodeMap[char]) {
      result += krutiToUnicodeMap[char];
    } else {
      result += char;
    }
    i++;
  }
  
  return result;
}

// Convert Unicode text to KrutiDev
export function unicodeToKrutiDev(text: string): string {
  let result = '';
  
  for (const char of text) {
    if (unicodeToKrutiMap[char]) {
      result += unicodeToKrutiMap[char];
    } else {
      result += char;
    }
  }
  
  return result;
}

// Transliteration mapping (English to Hindi)
const transliterationMap: Record<string, string> = {
  'a': 'अ', 'aa': 'आ', 'A': 'अ', 'Aa': 'आ', 'AA': 'आ',
  'i': 'इ', 'ii': 'ई', 'I': 'ई', 'ee': 'ई', 'EE': 'ई',
  'u': 'उ', 'uu': 'ऊ', 'U': 'ऊ', 'oo': 'ऊ', 'OO': 'ऊ',
  'e': 'ए', 'E': 'ए', 'ai': 'ऐ', 'AI': 'ऐ', 'ei': 'ऐ',
  'o': 'ओ', 'O': 'ओ', 'au': 'औ', 'AU': 'औ', 'ou': 'औ',
  'am': 'अं', 'AM': 'अं', 'ah': 'अः', 'AH': 'अः',
  'an': 'अं', 'AN': 'अं',
  
  'k': 'क', 'K': 'क', 'kh': 'ख', 'Kh': 'ख', 'KH': 'ख',
  'g': 'ग', 'G': 'ग', 'gh': 'घ', 'Gh': 'घ', 'GH': 'घ',
  'ng': 'ङ', 'NG': 'ङ',
  
  'ch': 'च', 'Ch': 'च', 'CH': 'च', 'c': 'च', 'C': 'च',
  'chh': 'छ', 'Chh': 'छ', 'CHH': 'छ', 'ch\'': 'छ',
  'j': 'ज', 'J': 'ज', 'jh': 'झ', 'Jh': 'झ', 'JH': 'झ',
  'ny': 'ञ', 'NY': 'ञ', 'gy': 'ज्ञ', 'GY': 'ज्ञ', 'dny': 'ज्ञ',
  
  'T': 'ट', 'Th': 'ठ', 'TH': 'ठ',
  'D': 'ड', 'Dh': 'ढ', 'DH': 'ढ',
  'N': 'ण',
  
  't': 'त', 'th': 'थ',
  'd': 'द', 'dh': 'ध',
  'n': 'न',
  
  'p': 'प', 'P': 'प', 'ph': 'फ', 'Ph': 'फ', 'PH': 'फ', 'f': 'फ', 'F': 'फ',
  'b': 'ब', 'B': 'ब', 'bh': 'भ', 'Bh': 'भ', 'BH': 'भ',
  'm': 'म', 'M': 'म',
  
  'y': 'य', 'Y': 'य',
  'r': 'र', 'R': 'र', 'ri': 'ऋ', 'RI': 'ऋ',
  'l': 'ल', 'L': 'ल',
  'v': 'व', 'V': 'व', 'w': 'व',
  
  'sh': 'श', 'Sh': 'श', 'SH': 'श',
  'Shh': 'ष', 'SHH': 'ष', 'S': 'ष',
  's': 'स',
  'h': 'ह', 'H': 'ह',
  
  'ksh': 'क्ष', 'KSH': 'क्ष', 'Ksh': 'क्ष',
  'tr': 'त्र', 'TR': 'त्र',
  'gya': 'ज्ञ', 'GYA': 'ज्ञ',
  
  '0': '०', '1': '१', '2': '२', '3': '३', '4': '४',
  '5': '५', '6': '६', '7': '७', '8': '८', '9': '९',
  
  '.': '.', ',': ',', '?': '?', '!': '!',
  ' ': ' ', '\n': '\n'
};

// Matras (vowel signs) that follow a consonant. A lone "a" is the inherent vowel.
const matraMap: Record<string, string> = {
  'a': '', 'aa': 'ा', 'A': '', 'i': 'ि', 'I': 'ी', 'ii': 'ी', 'ee': 'ी',
  'u': 'ु', 'U': 'ू', 'uu': 'ू', 'oo': 'ू', 'e': 'े', 'E': 'े',
  'ai': 'ै', 'ei': 'ै', 'o': 'ो', 'O': 'ो', 'au': 'ौ', 'ou': 'ौ'
};

const independentVowels: Record<string, string> = {
  'a': 'अ', 'A': 'अ', 'aa': 'आ', 'i': 'इ', 'I': 'ई', 'ii': 'ई', 'ee': 'ई',
  'u': 'उ', 'U': 'ऊ', 'uu': 'ऊ', 'oo': 'ऊ', 'e': 'ए', 'E': 'ए',
  'ai': 'ऐ', 'ei': 'ऐ', 'o': 'ओ', 'O': 'ओ', 'au': 'औ', 'ou': 'औ'
};

// Sequences in the raw map that are really a consonant plus vowel, or two sounds.
const ambiguous = new Set(['ny', 'NY', 'ri', 'RI', 'am', 'AM', 'an', 'AN', 'ah', 'AH']);
const consonant = /^[क-ह]/;

// Longest match at position i, preferring the typed case over lowercase.
function match(map: Record<string, string>, text: string, i: number): [string, number] | null {
  for (let len = 3; len >= 1; len--) {
    const part = text.slice(i, i + len);
    if (part.length < len || ambiguous.has(part)) continue;
    const value = map[part] ?? map[part.toLowerCase()];
    if (value !== undefined) return [value, len];
  }
  return null;
}

// Basic approximation of English-to-Hindi transliteration; output needs proofreading.
export function transliterateToHindi(text: string): string {
  let result = '';
  let afterConsonant = false;
  let i = 0;

  while (i < text.length) {
    if (afterConsonant) {
      // A word-final "a" is written as a long vowel (aapka -> आपका).
      if (text[i].toLowerCase() === 'a' && !/[a-z]/i.test(text[i + 1] ?? '')) {
        result += 'ा';
        afterConsonant = false;
        i++;
        continue;
      }
      const matra = match(matraMap, text, i);
      if (matra) {
        result += matra[0];
        i += matra[1];
        afterConsonant = false;
        continue;
      }
    }
    const found = match(independentVowels, text, i) ?? match(transliterationMap, text, i);
    const value = found ? found[0] : text[i];
    const isConsonant = consonant.test(value);
    if (afterConsonant && isConsonant) result += '्';
    result += value;
    afterConsonant = isConsonant;
    i += found ? found[1] : 1;
  }

  return result;
}

export type FontType = 'unicode' | 'krutidev-010' | 'krutidev-016' | 'devlys';

export const fontNames: Record<FontType, string> = {
  'unicode': 'Unicode (Mangal)',
  'krutidev-010': 'KrutiDev 010',
  'krutidev-016': 'KrutiDev 016',
  'devlys': 'DevLys'
};

export const fontNamesHindi: Record<FontType, string> = {
  'unicode': 'यूनिकोड (मंगल)',
  'krutidev-010': 'कृतिदेव 010',
  'krutidev-016': 'कृतिदेव 016',
  'devlys': 'देवलिस'
};

// Detect font type
export function detectFontType(text: string): FontType {
  // Check if text contains Unicode Hindi characters
  const unicodeRange = /[\u0900-\u097F]/;
  if (unicodeRange.test(text)) {
    return 'unicode';
  }
  return 'krutidev-010';
}