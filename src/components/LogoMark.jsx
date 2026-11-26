export default function LogoMark({
  className = "h-8 w-auto",
  u = "#155EEF",
  c = "#0B1F3A",
  dot = "#0B1F3A",
}) {
  return (
    <svg
      viewBox="0 0 138 80"
      className={className}
      role="img"
      aria-label="UNIQUECO"
    >
      <path
        d="M15 8V46A17 17 0 0 0 49 46V32"
        fill="none"
        stroke={u}
        strokeWidth="18"
      />
      <circle cx="49" cy="17" r="9" fill={dot} />
      <path
        d="M117.62 25.22A23 23 0 1 0 117.62 54.78"
        fill="none"
        stroke={c}
        strokeWidth="18"
      />
    </svg>
  );
}