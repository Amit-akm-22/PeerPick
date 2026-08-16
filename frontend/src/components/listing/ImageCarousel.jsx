import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ImageCarousel({ images, altText }) {
  const [idx, setIdx] = useState(0);

  if (!images || images.length === 0) return null;

  const next = () => setIdx((i) => (i + 1) % images.length);
  const prev = () => setIdx((i) => (i - 1 + images.length) % images.length);

  return (
    <div className="relative bg-[#efe9dd] aspect-square w-full overflow-hidden">
      {/* Top Blur/Fade */}
      <div className="absolute top-0 left-0 right-0 h-12 sm:h-16 bg-gradient-to-b from-[#efe9dd] via-[#efe9dd]/70 to-transparent z-10 pointer-events-none" />
      
      {/* Bottom Blur/Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-12 sm:h-16 bg-gradient-to-t from-[#efe9dd] via-[#efe9dd]/70 to-transparent z-10 pointer-events-none" />

      <img
        src={images[idx]}
        alt={`${altText} — photo ${idx + 1} of ${images.length}`}
        className="w-full h-full object-contain relative z-0"
      />
      
      {images.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous photo"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 bg-paper/90 rounded-[7px] flex items-center justify-center text-ink hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
          >
            <ChevronLeft size={24} />
          </button>
          
          <button
            onClick={next}
            aria-label="Next photo"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 bg-paper/90 rounded-[7px] flex items-center justify-center text-ink hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
          >
            <ChevronRight size={24} />
          </button>
          
          <div className="absolute bottom-2.5 left-0 right-0 flex justify-center gap-1.5">
            {images.map((_, i) => (
              <span
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${i === idx ? 'bg-moss' : 'bg-paper/60'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
