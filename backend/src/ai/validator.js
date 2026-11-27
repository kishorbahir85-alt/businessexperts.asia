// Business Idea & Location Input Validator
// Detects and rejects keyboard mashing, random gibberish, spam, and non-meaningful inputs.

export function validateBusinessInput(business, location = "", options = {}) {
  const requireLocation = options.requireLocation ?? false;
  const biz = (business || "").trim();
  const loc = (location || "").trim();

  if (!biz) {
    return {
      valid: false,
      error: "Please enter a business idea (e.g., Tea Stall, Software Company, Cafe, Clothing Store)."
    };
  }

  if (biz.length < 3) {
    return {
      valid: false,
      error: "Business name is too short. Please enter a valid business idea."
    };
  }

  if (requireLocation && !loc) {
    return {
      valid: false,
      error: "Please enter a location or city (e.g., Pune, Mumbai, London, Dubai)."
    };
  }

  if (loc && loc.length < 2) {
    return {
      valid: false,
      error: "Location is too short. Please enter a valid city or region."
    };
  }

  // Detect random keyboard mashing / gibberish
  const isGibberish = (text) => {
    const clean = text.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Pure numbers or symbols
    if (/^\d+$/.test(clean)) return true;

    // Repetition of 3+ identical characters (e.g. 'aaaa', 'zzzz')
    if (/(.)\1{3,}/.test(clean)) return true;

    // Common keyboard walk patterns
    if (/asdf|qwer|zxcv|hjkl|qwerty|12345|sjbcjb/.test(clean)) return true;

    // Check individual words for pronouncability and vowel presence
    const words = text.toLowerCase().split(/\s+/).filter(w => w.replace(/[^a-z]/g, '').length >= 3);
    for (const w of words) {
      const letters = w.replace(/[^a-z]/g, '');
      if (letters.length < 3) continue;

      const hasVowel = /[aeiouy]/.test(letters);
      // Words with 4+ letters that have zero vowels (e.g. 'jdbjc', 'bcdfgh')
      if (!hasVowel && letters.length >= 4) return true;

      // 5 or more consecutive consonants (e.g. 'sjbcjb0i' has 'sjbcjb' -> 6 consonants)
      if (/[bcdfghjklmnpqrstvwxyz]{5,}/.test(letters)) return true;

      // Extreme consonant to vowel ratio for longer words
      const vowels = (letters.match(/[aeiouy]/g) || []).length;
      if (letters.length >= 6 && vowels <= 1 && /[bcdfghjklmnpqrstvwxyz]{4,}/.test(letters)) {
        return true;
      }
    }

    return false;
  };

  // Validate Business Idea
  if (isGibberish(biz)) {
    return {
      valid: false,
      error: `"${biz}" does not appear to be a real business idea. Please enter a recognizable business (e.g., Cafe, Tea Shop, IT Services, Clothing Store).`
    };
  }

  // Validate Location if provided
  if (loc && isGibberish(loc)) {
    return {
      valid: false,
      error: `"${loc}" does not appear to be a real city or location. Please enter a valid city (e.g., Pune, Mumbai, London, Dubai).`
    };
  }

  return { valid: true };
}
