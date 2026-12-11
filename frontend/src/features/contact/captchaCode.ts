// The code of the contact form's security check (see Captcha).

/** Letters and digits that cannot be mistaken for each other (no 0/O, 1/I/L). */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const CAPTCHA_LENGTH = 5

/** A new random code for the picture. */
export function newCaptchaCode(): string {
  const values = crypto.getRandomValues(new Uint32Array(CAPTCHA_LENGTH))
  return Array.from(values, (value) => ALPHABET[value % ALPHABET.length]).join('')
}

/** Whether the visitor typed the code in the picture (capitals or small letters both count). */
export function matchesCaptcha(answer: string, code: string): boolean {
  return answer.trim().toUpperCase() === code
}
