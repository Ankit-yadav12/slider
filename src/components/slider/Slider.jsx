import { useState, useRef, useEffect, useCallback } from "react";
import useSlider from "../../hooks/useSlider";

const Slider = ({ images }) => {
    // Clone first and last slides
    const clonedSlides = [
        images[images.length - 1],
        ...images,
        images[0],
    ];

    const [index, setIndex] = useState(1);
    const [isTransitioning, setIsTransitioning] = useState(true);

    const sliderRef = useRef(null);
    const touchStartX = useRef(0);
    const touchEndX = useRef(0);

    // Navigation
    const nextSlide = useCallback(() => {
        setIndex((prev) => prev + 1);
    }, []);

    const prevSlide = useCallback(() => {
        setIndex((prev) => prev - 1);
    }, []);

    const goToSlide = (slideIndex) => {
        setIndex(slideIndex + 1); // +1 because of clone at start
    };

    // Autoplay (only timer logic in hook)
    const { startAutoPlay, stopAutoPlay } = useSlider({
        autoPlay: true,
        interval: 2000,
        next: nextSlide,
    });

    useEffect(() => {
        startAutoPlay();
        return stopAutoPlay;
    }, [startAutoPlay, stopAutoPlay]);

    // Infinite loop reset logic
    useEffect(() => {
        const slider = sliderRef.current;

        const handleTransitionEnd = () => {
            if (index === clonedSlides.length - 1) {
                setIsTransitioning(false);
                setIndex(1);
            }

            if (index === 0) {
                setIsTransitioning(false);
                setIndex(clonedSlides.length - 2);
            }
        };

        slider.addEventListener("transitionend", handleTransitionEnd);

        return () =>
            slider.removeEventListener("transitionend", handleTransitionEnd);
    }, [index, clonedSlides.length]);

    // Re-enable transition after instant jump
    useEffect(() => {
        if (!isTransitioning) {
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setIsTransitioning(true);
                });
            });
        }
    }, [isTransitioning]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "ArrowRight") {
                stopAutoPlay();
                nextSlide();
                startAutoPlay();
            }

            if (e.key === "ArrowLeft") {
                stopAutoPlay();
                prevSlide();
                startAutoPlay();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [nextSlide, prevSlide, stopAutoPlay, startAutoPlay]);

    // Touch handlers
    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX;
    };

    const handleTouchMove = (e) => {
        touchEndX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = () => {
        const distance = touchStartX.current - touchEndX.current;
        const threshold = 50;

        if (distance > threshold) {
            stopAutoPlay();
            nextSlide();
            startAutoPlay();
        }

        if (distance < -threshold) {
            stopAutoPlay();
            prevSlide();
            startAutoPlay();
        }
    };

    // Calculate real active slide (for dots)
    const realIndex =
        index === 0
            ? images.length - 1
            : index === clonedSlides.length - 1
                ? 0
                : index - 1;

    return (
        <div
            className="relative w-full max-w-4xl mx-auto overflow-hidden rounded-2xl shadow-xl group"
            onMouseEnter={stopAutoPlay}
            onMouseLeave={startAutoPlay}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Slides */}
            <div
                ref={sliderRef}
                className="flex"
                style={{
                    transform: `translateX(-${index * 100}%)`,
                    transition: isTransitioning
                        ? "transform 700ms ease-in-out"
                        : "none",
                }}
            >
                {clonedSlides.map((image, i) => (
                    <div key={i} className="min-w-full h-[450px]">
                        <img
                            src={image}
                            alt={`Slide ${i}`}
                            className="w-full h-full object-cover"
                        />
                    </div>
                ))}
            </div>

            {/* Prev Button */}
            <button
                onClick={() => {
                    stopAutoPlay();
                    prevSlide();
                    startAutoPlay();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white px-4 py-2 rounded-full opacity-0 group-hover:opacity-100 transition"
            >
                ‹
            </button>

            {/* Next Button */}
            <button
                onClick={() => {
                    stopAutoPlay();
                    nextSlide();
                    startAutoPlay();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white px-4 py-2 rounded-full opacity-0 group-hover:opacity-100 transition"
            >
                ›
            </button>

            {/* Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {images.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => {
                            stopAutoPlay();
                            goToSlide(i);
                            startAutoPlay();
                        }}
                        className={`h-3 w-3 rounded-full transition-all duration-300 ${realIndex === i
                                ? "bg-white scale-110"
                                : "bg-white/50"
                            }`}
                    />
                ))}
            </div>
        </div>
    );
};

export default Slider;
