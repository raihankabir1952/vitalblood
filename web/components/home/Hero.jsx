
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

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? "100%" : "-100%",
  }),
  center: {
    x: 0,
  },
  exit: (direction) => ({
    x: direction > 0 ? "-100%" : "100%",
  }),
};

export default function Hero() {
  const [[activeIndex, direction], setActiveIndex] = useState([0, 1]);

  const nextSlide = () => {
    setActiveIndex(([prev]) => [(prev + 1) % slides.length, 1]);
  };

  const prevSlide = () => {
    setActiveIndex(([prev]) => [
      (prev - 1 + slides.length) % slides.length,
      -1,
    ]);
  };

  const goToSlide = (index) => {
    setActiveIndex(([prev]) => [index, index > prev ? 1 : -1]);
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-screen w-full overflow-hidden">
      {/* Background Image Slider */}
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={activeIndex}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: {
              type: "tween",
              duration: 0.8,
              ease: "easeInOut",
            },
          }}
          className="absolute inset-0"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${slides[activeIndex].image})`,
            }}
          />

          <div className="absolute inset-0 bg-overlay-strong" />
        </motion.div>
      </AnimatePresence>

      {/* Hero Content */}
      <div className="relative z-10 flex min-h-screen items-center pt-20">
        <div className="mx-auto w-full max-w-7xl px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl text-white"
            >
              <h1 className="mb-6 text-4xl font-bold leading-tight md:text-6xl">
                {slides[activeIndex].title}
              </h1>

              <p className="mb-8 text-lg text-white/80 md:text-xl">
                {slides[activeIndex].description}
              </p>

              <div className="flex flex-wrap gap-4">
                <button className="rounded-lg bg-brand-accent-fill px-7 py-3 font-semibold text-white transition hover:bg-brand-fill-strong">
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

      {/* Previous Button */}
      <button
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white transition hover:bg-brand-fill md:left-8"
      >
        &#10094;
      </button>

      {/* Next Button */}
      <button
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white transition hover:bg-brand-fill md:right-8"
      >
        &#10095;
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-3">
        {slides.map((slide, index) => (
          <button
            key={slide.image}
            onClick={() => goToSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              activeIndex === index
                ? "w-8 bg-brand-accent-fill"
                : "w-2.5 bg-white/70"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
