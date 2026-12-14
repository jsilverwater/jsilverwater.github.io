"use client";

import Script from "next/script";
import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function Counter() {
  const interactive = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [count, setCount] = useState(0);
  return (
    <button disabled={!interactive} onClick={() => setCount(count + 1)}>
      Count {count}
    </button>
  );
}

export function LiveDiagram({ source }: { source: string }) {
  const [ready, setReady] = useState(false);
  const [svg, setSvg] = useState("");
  useEffect(() => {
    if (!ready) return;
    const media = matchMedia("(prefers-color-scheme: dark)");
    let revision = 0;
    async function draw() {
      const current = ++revision;
      const mermaid = (
        window as Window & { mermaid?: typeof import("mermaid").default }
      ).mermaid!;
      mermaid.initialize({
        theme: media.matches ? "dark" : "default",
        startOnLoad: false,
        flowchart: { htmlLabels: false },
      });
      const result = await mermaid.render("flow", source);
      if (current === revision) setSvg(result.svg);
    }
    void draw();
    media.addEventListener("change", draw);
    return () => {
      revision++;
      media.removeEventListener("change", draw);
    };
  }, [ready, source]);
  return (
    <>
      <Script src="/generated/mermaid.min.js" onReady={() => setReady(true)} />
      {svg ? (
        <Image
          unoptimized
          width={360}
          height={64}
          alt="Input to Output"
          src={"data:image/svg+xml," + encodeURIComponent(svg)}
        />
      ) : (
        <pre>{source}</pre>
      )}
    </>
  );
}
