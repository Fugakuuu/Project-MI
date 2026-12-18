import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function BannerSlider({ images = [], className = '' }) {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (images.length <= 1) return;
        const timer = setInterval(() => {
            setIndex((prev) => (prev + 1) % images.length);
        }, 4000);
        return () => clearInterval(timer);
    }, [images.length]);

    if (!images.length) return null;

    const prevSlide = () => setIndex((prev) => (prev - 1 + images.length) % images.length);
    const nextSlide = () => setIndex((prev) => (prev + 1) % images.length);

    return (
        <div className={className}>
            <div className="relative overflow-hidden rounded-3xl border border-black/5 bg-white shadow-sm">
                <div
                    className="flex transition-transform duration-700 ease-in-out"
                    style={{ transform: `translateX(-${index * 100}%)` }}
                >
                    {images.map((src, i) => (
                        <img
                            key={src}
                            src={src}
                            alt={`Banner ${i + 1}`}
                            className="h-28 w-full shrink-0 object-cover sm:h-36 md:h-40"
                        />
                    ))}
                </div>

                {images.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={prevSlide}
                            aria-label="Banner sebelumnya"
                            className="absolute left-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/40"
                        >
                            <ChevronLeft className="size-4" />
                        </button>
                        <button
                            type="button"
                            onClick={nextSlide}
                            aria-label="Banner berikutnya"
                            className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/40"
                        >
                            <ChevronRight className="size-4" />
                        </button>
                    </>
                )}
            </div>

            {images.length > 1 && (
                <div className="mt-2.5 flex justify-center gap-1.5">
                    {images.map((_, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => setIndex(i)}
                            aria-label={`Slide ${i + 1}`}
                            className={`h-2 rounded-full transition-all ${
                                i === index ? 'w-5 bg-primary' : 'w-2 bg-muted-foreground/30'
                            }`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
