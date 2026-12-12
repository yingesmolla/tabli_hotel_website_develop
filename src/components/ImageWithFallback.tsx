import { useState } from 'react';
import { Hotel } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
}

export function ImageWithFallback({ src, alt, className = '' }: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#113224] text-[#FAF8F3] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Hotel className="w-8 h-8 text-[#C59B38] mb-2" />
        <span className="font-display text-sm tracking-wide">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
