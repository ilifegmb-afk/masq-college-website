/** A dashed outline of a leafy sprig, as decoration in a banner's corners (department and event banners). */
export function Sprig({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 220"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="4 5"
      strokeLinecap="round"
      aria-hidden
      className={className}
    >
      <path d="M62 218C56 160 70 100 58 4" />
      {[30, 75, 120, 165].map((y, index) =>
        index % 2 === 0 ? (
          <path key={y} d={`M60 ${y + 30}C30 ${y + 20} 18 ${y - 5} 22 ${y - 20}C42 ${y - 12} 58 ${y + 5} 60 ${y + 30}`} />
        ) : (
          <path key={y} d={`M62 ${y + 30}C92 ${y + 20} 104 ${y - 5} 100 ${y - 20}C80 ${y - 12} 64 ${y + 5} 62 ${y + 30}`} />
        ),
      )}
    </svg>
  )
}
