"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function Hero({
  photo,
  children,
}: {
  photo?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = ref.current;
    const header = document.querySelector("header");
    if (!hero || !header) return;

    let distance = 1;
    const fade = () => {
      const progress = Math.min(1, Math.max(0, window.scrollY / distance));
      hero.style.setProperty("--hero-opacity", String(1 - progress));
    };
    const measure = () => {
      hero.style.setProperty(
        "--header-height",
        header.getBoundingClientRect().height + "px",
      );
      const available =
        document.documentElement.scrollHeight - window.innerHeight;
      distance = Math.max(1, Math.min(hero.clientHeight * 0.75, available));
      fade();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    observer.observe(document.body);
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", fade, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", fade);
    };
  }, []);
  return (
    <section
      ref={ref}
      className={photo ? "hero hero-photo" : "hero"}
      style={photo ? { backgroundImage: `url("${photo}")` } : undefined}
    >
      <div className="frame hero-content">{children}</div>
    </section>
  );
}
