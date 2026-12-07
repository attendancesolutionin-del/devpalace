import React from 'react';

export function PaletteSwatches({
  accentHex,
  surfaceHex,
  detailHex,
  borderHex,
}: {
  accentHex: string;
  surfaceHex: string;
  detailHex: string;
  borderHex: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 shrink-0" aria-hidden="true">
      {[accentHex, surfaceHex, detailHex].map((hex, i) => (
        <span
          key={`${hex}-${i}`}
          className="w-2.5 h-2.5 rounded-full border"
          style={{ backgroundColor: hex, borderColor: borderHex }}
        />
      ))}
    </span>
  );
}
