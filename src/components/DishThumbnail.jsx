import { useState } from 'react';
import { Utensils } from 'lucide-react';

export function DishThumbnail({
  src,
  alt,
  sizeClass = 'w-12 h-12',
  dimmed = false,
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <span
        aria-label={alt}
        className={`inline-flex items-center justify-center ${sizeClass} rounded-md bg-disabled-bg text-text-muted border border-border shrink-0`}
      >
        <Utensils className="w-5 h-5" aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={`${sizeClass} rounded-md object-cover border border-border shrink-0 ${
        dimmed ? 'opacity-75' : ''
      }`}
    />
  );
}
