interface PebbleGlyphProps {
  markup: string;
  className?: string;
}

/**
 * Wraps inner SVG primitives inside a normalized 24x24 <svg> container.
 */
export function PebbleGlyph({ markup, className }: PebbleGlyphProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
