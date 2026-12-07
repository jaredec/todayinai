/** The hand-drawn star: the site's mark, and beside an entry, a breakthrough. */
export function Star({ className = "star", label = "Breakthrough" }: { className?: string; label?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" role="img" aria-label={label}>
      <title>{label}</title>
      <path d="M12.6 1.8Q15.4 10.8 19.2 21.2Q10.2 16.4 2.2 9.8Q12.4 10.6 22 8.4Q13.2 15.6 4.8 20.6Q8.4 10.4 13.4 1.2" />
    </svg>
  );
}
