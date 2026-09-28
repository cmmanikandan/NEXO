export type SafetyWarningType = 'contact' | 'financial' | 'link';

export interface SafetyCheckResult {
  hasWarning: boolean;
  type?: SafetyWarningType;
  message?: string;
}

// Regex patterns
const PHONE_REGEX = /(\+?\d{1,4}[-.\s]?)?(\(?\d{2,4}\)?[-.\s]?)?\d{3,5}[-.\s]?\d{4,5}\b/;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const LINK_REGEX = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|(\b[a-zA-Z0-9.-]+\.(com|org|net|io|co|in|xyz|me|info|link|top|ru|cn)\b(\/[^\s]*)?)/i;

const FINANCIAL_KEYWORDS = [
  'otp',
  'one time password',
  'password',
  'pin',
  'cvv',
  'cvc',
  'bank account',
  'credit card',
  'debit card',
  'upi pin',
  'atm pin',
  'netbanking',
  'card number',
];

/**
 * Lightweight client-side safety detection for message composer.
 * Non-invasive, private, does not transmit contents to third-party services.
 */
export function detectSafetyConcerns(text: string): SafetyCheckResult {
  if (!text || text.trim().length < 3) {
    return { hasWarning: false };
  }

  const lower = text.toLowerCase();

  // 1. Check for Financial / OTP / Password keywords
  for (const kw of FINANCIAL_KEYWORDS) {
    // Word boundary check
    const regex = new RegExp(`\\b${kw}\\b`, 'i');
    if (regex.test(lower)) {
      return {
        hasWarning: true,
        type: 'financial',
        message: 'Never share OTPs, passwords, PINs, or financial details.',
      };
    }
  }

  // 2. Check for Phone Numbers & Emails (Personal contact info)
  if (EMAIL_REGEX.test(text) || PHONE_REGEX.test(text.replace(/\s+/g, ' '))) {
    // Avoid false positives on small single numbers or time stamps (like 12:30 or 100)
    const digitsOnly = text.replace(/\D/g, '');
    if (EMAIL_REGEX.test(text) || digitsOnly.length >= 10) {
      return {
        hasWarning: true,
        type: 'contact',
        message: 'Never share passwords or personal contact info with strangers.',
      };
    }
  }

  // 3. Check for Suspicious Links
  if (LINK_REGEX.test(text)) {
    return {
      hasWarning: true,
      type: 'link',
      message: 'Be careful with links from people you don’t know.',
    };
  }

  return { hasWarning: false };
}
