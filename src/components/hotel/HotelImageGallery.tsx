"use client";

import { useState } from "react";
import Image from "next/image";
import { Maximize2, X, ChevronLeft, ChevronRight } from "lucide-react";

interface HotelImageGalleryProps {
  images: string[];
  hotelName: string;
}

export function HotelImageGallery({ images, hotelName }: HotelImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeImages = images && images.length > 0
    ? images
    : ["https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"];

  const currentImage = safeImages[selectedIndex] || safeImages[0];

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-4">
      {/* Main Hero Photograph */}
      <div className="relative aspect-[16/9] md:aspect-[21/9] w-full rounded-2xl overflow-hidden bg-sandstone-200 border border-sandstone-300 shadow-md group">
        <Image
          src={currentImage}
          alt={`${hotelName} view ${selectedIndex + 1}`}
          fill
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

        {/* Fullscreen Button */}
        <button
          onClick={() => setLightboxOpen(true)}
          aria-label="Open image fullscreen"
          className="absolute top-4 right-4 bg-black/60 hover:bg-sacred-amber text-white p-2.5 rounded-full backdrop-blur-md transition-colors shadow-lg"
        >
          <Maximize2 className="w-5 h-5" />
        </button>

        {/* Counter Pill */}
        <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-full border border-white/20">
          Photo {selectedIndex + 1} of {safeImages.length}
        </div>

        {/* Carousel Arrow Controls (if multi-image) */}
        {safeImages.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              aria-label="Previous photograph"
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-sm transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              aria-label="Next photograph"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-sm transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {safeImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-sandstone-400">
          {safeImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              className={`relative flex-shrink-0 w-24 h-16 md:w-28 md:h-20 rounded-xl overflow-hidden border-2 transition-all ${
                selectedIndex === idx
                  ? "border-sacred-amber ring-2 ring-sacred-amber/30 scale-105"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={img}
                alt={`${hotelName} thumbnail ${idx + 1}`}
                fill
                sizes="112px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            aria-label="Close modal"
            className="absolute top-6 right-6 text-white hover:text-sacred-amber bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-5xl w-full aspect-[16/10] max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={currentImage}
              alt={`${hotelName} high resolution`}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>

          <div className="mt-4 text-white/90 text-sm font-medium">
            {hotelName} — Photo {selectedIndex + 1} of {safeImages.length}
          </div>

          {safeImages.length > 1 && (
            <div className="flex gap-4 mt-3" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={handlePrev}
                className="px-4 py-2 bg-white/15 hover:bg-white/30 text-white rounded-lg flex items-center gap-1.5 transition-colors text-sm"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <button
                onClick={handleNext}
                className="px-4 py-2 bg-white/15 hover:bg-white/30 text-white rounded-lg flex items-center gap-1.5 transition-colors text-sm"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
