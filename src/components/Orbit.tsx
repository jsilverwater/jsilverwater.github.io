export function Orbit() {
  return (
    <svg
      className="orbit"
      aria-hidden="true"
      viewBox="-210 -180 420 360"
      fill="none"
    >
      <g transform="rotate(-27)">
        {Array.from({ length: 64 }, (_, i) => {
          const t = (i * Math.PI) / 32;
          return (
            <ellipse
              key={i}
              rx="83"
              ry="51"
              transform={`translate(${(109 * Math.cos(t)).toFixed(3)} ${(71 * Math.sin(t)).toFixed(3)}) rotate(${(i * 360) / 64})`}
              stroke="currentColor"
              strokeOpacity=".64"
              strokeWidth=".85"
            />
          );
        })}
        <ellipse rx="109" ry="71" stroke="var(--accent)" strokeWidth="3" />
        <circle cx="109" r="6" fill="var(--accent)" />
      </g>
    </svg>
  );
}
