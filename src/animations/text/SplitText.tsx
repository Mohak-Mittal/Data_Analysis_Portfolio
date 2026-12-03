/** Letter-by-letter reveal. Screen readers receive the plain string. */
export function SplitText({ text, delay = 0, step = 45, className = '' }: { text: string; delay?: number; step?: number; className?: string }) {
  let i = 0;
  return (
    <span className={`split ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, w) => (
          <span key={w}>
            {w > 0 && ' '}
            <span className="split-word">
              {[...word].map((ch, c) => (
                <span key={c} className="split-char" style={{ animationDelay: `${delay + i++ * step}ms` }}>{ch}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
