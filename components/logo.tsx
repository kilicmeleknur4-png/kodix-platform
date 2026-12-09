export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="32" height="32" rx="10" fill="url(#paint0_linear)" />
        <path
          d="M10 11L15 16L10 21M17 21H22"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient
            id="paint0_linear"
            x1="0"
            y1="0"
            x2="32"
            y2="32"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#4F46E5" />
            <stop offset="1" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
      </svg>
      <span
        style={{
          fontFamily: "var(--font-geist-sans), monospace, sans-serif",
          fontWeight: 800,
          fontSize: size * 0.65,
          letterSpacing: "-0.5px",
          color: "#ffffff",
        }}
      >
        kod<span style={{ color: "#6366f1" }}>ix</span>
      </span>
    </div>
  );
}