export function Mark({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/mark.svg" alt="" className={className} draggable={false} />
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`wordmark ${compact ? "wordmark-compact" : ""}`} aria-label="ZYVEN">
      <span>Z</span><span>Y</span><span>V</span><span className="wordmark-e"><i/><i/><i/></span><span>N</span>
    </span>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand-compact" : ""}`}>
      <Mark className="brand-mark" />
      <Wordmark compact={compact} />
    </div>
  );
}
