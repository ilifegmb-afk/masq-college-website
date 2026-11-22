/** "Dr. R. Senthil Kumar" -> "SK": skips titles and initials, keeps the first letters of the last two names. */
export function initialsOf(name: string): string {
  const words = name.split(/\s+/).filter((word) => word.length > 0 && !word.endsWith('.'))
  return words
    .slice(-2)
    .map((word) => word[0].toUpperCase())
    .join('')
}
