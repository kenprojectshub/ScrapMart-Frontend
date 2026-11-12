"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./hero-slideshow.module.css";

const slides = [
  { file: "scrapmart-green-recycling-truck.png", alt: "Green ScrapMart truck carrying recyclable plastic bottles" },
  { file: "discarded-air-conditioners.png", alt: "Discarded air conditioners and cooling units" },
  { file: "used-engines.png", alt: "Used engines and automotive components in a salvage yard" },
];

const slideInterval = 6000;

export function HeroSlideshow() {
  const [active, setActive] = useState(0);
  const [hasAdvanced, setHasAdvanced] = useState(false);
  const [paused, setPaused] = useState(false);
  const loaded = useRef<boolean[]>([]);
  const previous = (active + slides.length - 1) % slides.length;

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

    const next = (active + 1) % slides.length;
    let timer: number | undefined;

    function syncAutoplay() {
      window.clearInterval(timer);
      if (paused || document.hidden || motionPreference.matches) return;

      timer = window.setInterval(() => {
        if (!loaded.current[next]) return;
        setHasAdvanced(true);
        setActive(next);
      }, slideInterval);
    }

    syncAutoplay();
    document.addEventListener("visibilitychange", syncAutoplay);
    motionPreference.addEventListener("change", syncAutoplay);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", syncAutoplay);
      motionPreference.removeEventListener("change", syncAutoplay);
    };
  }, [active, paused]);

  return (
    <div className={styles.slideshow}>
      {slides.map(({ file, alt }, index) => (
        <div
          key={file}
          className={styles.slide}
          data-state={index === active ? "active" : hasAdvanced && index === previous ? "previous" : undefined}
          data-enter={hasAdvanced && index === active ? (index === 2 ? "bottom" : "right") : undefined}
          aria-hidden={index !== active}
        >
          <Image
            src={`/images/hero-slideshow/${file}`}
            alt={alt}
            fill
            preload={index === 0}
            loading={index === 0 ? undefined : "eager"}
            sizes="(min-width: 1280px) 42vw, (min-width: 900px) 48vw, 100vw"
            className="object-cover"
            onLoad={() => { loaded.current[index] = true; }}
          />
        </div>
      ))}
      <button
        type="button"
        className={styles.playback}
        aria-label={paused ? "Play slideshow" : "Pause slideshow"}
        onClick={() => setPaused((current) => !current)}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
          <path d={paused ? "M5 3v10l8-5z" : "M4 3h3v10H4zm5 0h3v10H9z"} />
        </svg>
      </button>
    </div>
  );
}
