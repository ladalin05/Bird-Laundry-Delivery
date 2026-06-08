/**
 * Global Validation Patterns
 */

// Basic email validation pattern
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

// Flexible phone validation pattern
// Allows:
// - Optional leading +
// - Digits, spaces, dots, dashes, parentheses
// - Length check (approx 7-20 characters)
export const PHONE_REGEX = /^[+]?[(]?[0-9]{3}[)]?[-s.]?[0-9]{3}[-s.]?[0-9]{3,8}$/
