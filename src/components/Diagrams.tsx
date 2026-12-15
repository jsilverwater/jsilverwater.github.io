"use client";
import { useEffect, useState } from "react";
import Script from "next/script";

export function Diagrams() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const mermaid = (
      window as Window & { mermaid?: typeof import("mermaid").default }
    ).mermaid;
    if (!mermaid) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const root = document.documentElement;
    const items = Array.from(
      document.querySelectorAll<HTMLPreElement>(".prose pre.diagram-source"),
      (pre) => {
        const image = document.createElement("img");
        image.alt = pre.textContent ?? "Mermaid";
        image.hidden = true;
        pre.after(image);
        return { pre, image };
      },
    );
    let revision = 0;
    const draw = async () => {
      const current = ++revision;
      const dark = root.dataset.theme
        ? root.dataset.theme === "dark"
        : media.matches;
      mermaid.initialize({
        startOnLoad: false,
        theme: dark ? "dark" : "default",
        flowchart: { htmlLabels: false },
        suppressErrorRendering: true,
      });
      for (const [i, { image, pre }] of items.entries()) {
        try {
          const { svg } = await mermaid.render(
            "diagram-" + current + "-" + i,
            pre.textContent ?? "",
          );
          if (revision !== current) return;
          image.src = "data:image/svg+xml," + encodeURIComponent(svg);
          image.hidden = false;
          pre.hidden = true;
        } catch (error) {
          console.warn("Mermaid", error);
        }
      }
    };
    const observer = new MutationObserver(() => void draw());
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    media.addEventListener("change", draw);
    void draw();
    return () => {
      revision++;
      observer.disconnect();
      media.removeEventListener("change", draw);
      items.forEach(({ image, pre }) => {
        image.remove();
        pre.hidden = false;
      });
    };
  }, [ready]);
  return (
    <Script src="/generated/mermaid.min.js" onReady={() => setReady(true)} />
  );
}
