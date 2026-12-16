
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const slides = [
  {
    image: "/images/hero/slide-1.jpg",
    title: "Donate Blood, Save Lives",
    description:
      "Your one donation can bring hope and save someone's life.",
  },
  {
    image: "/images/hero/slide-2.jpg",
    title: "Be Someone's Lifeline",
    description:
      "A small act of kindness can make a big difference.",
  },
  {
    image: "/images/hero/slide-3.jpg",
    title: "Every Drop Matters",
    description:
      "Join our community and help people in their time of need.",
  },
  {
    image: "/images/hero/slide-4.jpg",
    title: "Give Blood, Give Hope",
    description:
      "Together, we can build a community that cares for everyone.",
  },
  {
    image: "/images/hero/slide-5.jpg",
    title: "Your Blood Can Save a Life",
    description:
      "Become a donor and make a positive impact on someone's life.",
  },
  {
    image: "/images/hero/slide-6.jpg",
    title: "Be a Hero, Donate Blood",
    description:
      "One donation can make a world of difference.",
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setActiveIndex(
      (prev) => (prev - 1 + slides.length) % slides.length
    );
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative h-[650px] min-h-[550px] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeIndex}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${slides[activeIndex].image})`,
            }}
          />

          <div className="absolute inset-0 bg-black/55" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 flex h-full items-center">
        <div className="mx-auto w-full max-w-7xl px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl text-white"
            >
              <h1 className="mb-6 text-4xl font-bold leading-tight md:text-6xl">
                {slides[activeIndex].title}
              </h1>

              <p className="mb-8 text-lg text-gray-200 md:text-xl">
                {slides[activeIndex].description}
              </p>

              <div className="flex flex-wrap gap-4">
                <button className="rounded-lg bg-[#DC2626] px-7 py-3 font-semibold text-white transition hover:bg-[#B91C1C]">
                  Become a Donor
                </button>

                <button className="rounded-lg border border-white px-7 py-3 font-semibold text-white transition hover:bg-white hover:text-[#7F1D1D]">
                  Find Donors
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <button
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white transition hover:bg-[#7F1D1D] md:left-8"
      >
        &#10094;
      </button>

      <button
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white transition hover:bg-[#7F1D1D] md:right-8"
      >
        &#10095;
      </button>

      <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-3">
        {slides.map((slide, index) => (
          <button
            key={slide.image}
            onClick={() => setActiveIndex(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              activeIndex === index
                ? "w-8 bg-[#DC2626]"
                : "w-2.5 bg-white/70"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
