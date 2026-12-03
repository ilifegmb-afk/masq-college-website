/** Chip colours for tags. Each tag always gets the same colour (picked from its text). */
const chipColours = [
  'bg-sky-50 text-sky-700 ring-sky-200',
  'bg-violet-50 text-violet-700 ring-violet-200',
  'bg-amber-50 text-amber-800 ring-amber-200',
  'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'bg-rose-50 text-rose-700 ring-rose-200',
  'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'bg-teal-50 text-teal-700 ring-teal-200',
  'bg-orange-50 text-orange-700 ring-orange-200',
]

export function chipColour(tag: string) {
  let hash = 0
  for (const char of tag.toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return chipColours[Math.abs(hash) % chipColours.length]
}
