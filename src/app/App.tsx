export default function App() {
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(ellipse at center, #0f2e1f 0%, #040e08 100%)",
      }}
    >
      <svg
        viewBox="0 0 1024 1024"
        style={{ width: "min(80vmin, 480px)", height: "min(80vmin, 480px)" }}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="BioCampus icon"
      >
        <defs>
          {/* Tile background gradient: deep forest bottom-left → vibrant eco-green top-right */}
          <linearGradient id="bg" x1="0.1" y1="0.95" x2="0.9" y2="0.05">
            <stop offset="0%" stopColor="#081a11" />
            <stop offset="60%" stopColor="#163f28" />
            <stop offset="100%" stopColor="#2d7a4f" />
          </linearGradient>

          {/* Atmospheric inner glow — soft verdant light from above */}
          <radialGradient id="innerGlow" cx="52%" cy="35%" r="52%">
            <stop offset="0%" stopColor="#52b788" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#52b788" stopOpacity="0" />
          </radialGradient>

          {/* Left leaf: base eco-green → tip mint white */}
          <linearGradient id="leafL" x1="1" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#40a070" />
            <stop offset="100%" stopColor="#c8eedd" />
          </linearGradient>

          {/* Right leaf: slightly brighter, tips toward near-white */}
          <linearGradient id="leafR" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#48b07a" />
            <stop offset="100%" stopColor="#ddf5e8" />
          </linearGradient>

          {/* Stem gradient: muted green at root → bright white at tip */}
          <linearGradient id="stemGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#7fc9a0" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.88)" />
          </linearGradient>

          {/* Hex glass fill */}
          <linearGradient id="hexFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.09)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
          </linearGradient>

          {/* Subtle tile edge highlight */}
          <linearGradient id="tileEdge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(82,183,136,0.35)" />
            <stop offset="100%" stopColor="rgba(82,183,136,0.0)" />
          </linearGradient>

          <clipPath id="tileClip">
            <rect width="1024" height="1024" rx="220" ry="220" />
          </clipPath>
        </defs>

        {/* ── Tile ── */}
        <rect width="1024" height="1024" rx="220" ry="220" fill="url(#bg)" />

        {/* Tile edge highlight (top-left quarter catches imaginary light) */}
        <rect
          width="1024"
          height="1024"
          rx="220"
          ry="220"
          fill="none"
          stroke="url(#tileEdge)"
          strokeWidth="3"
        />

        {/* Atmospheric glow — punches through the dark floor */}
        <ellipse cx="515" cy="385" rx="370" ry="305" fill="url(#innerGlow)" clipPath="url(#tileClip)" />

        {/* ── Hexagonal badge ──
              Pointy-top, center (512, 505), circumradius 256
              Top        (512, 249)
              UpperRight (733, 377)
              LowerRight (733, 633)
              Bottom     (512, 761)
              LowerLeft  (291, 633)
              UpperLeft  (291, 377)
        */}
        <path
          d="M512 249 L733 377 L733 633 L512 761 L291 633 L291 377 Z"
          fill="url(#hexFill)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />

        {/* ── Left leaf ──
              Attached at stem ~(508, 545)
              Tip at (342, 385) — upper-left, pushing slightly past hex edge
              Outer arc bulges leftward, inner arc tucks back tight to stem
        */}
        <path
          d="
            M 508 545
            C 452 522, 322 462, 342 385
            C 360 332, 476 432, 508 545
            Z
          "
          fill="url(#leafL)"
          opacity="0.93"
        />
        {/* Left leaf midrib */}
        <path
          d="M 508 545 C 468 488, 375 428, 346 387"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="5.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* ── Right leaf ──
              Attached at stem ~(514, 450)
              Tip at (672, 298) — upper-right, slightly outside hex
              Larger and brighter to balance the asymmetry
        */}
        <path
          d="
            M 514 450
            C 570 425, 702 370, 672 298
            C 650 246, 538 358, 514 450
            Z
          "
          fill="url(#leafR)"
          opacity="0.96"
        />
        {/* Right leaf midrib */}
        <path
          d="M 514 450 C 555 403, 658 344, 669 300"
          stroke="rgba(255,255,255,0.38)"
          strokeWidth="5.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* ── Main stem ──
              S-curve from ground level up to crown — organic, not mechanical
        */}
        <path
          d="M 512 675 C 512 628, 509 588, 512 540 C 515 490, 513 440, 512 292"
          stroke="url(#stemGrad)"
          strokeWidth="17"
          strokeLinecap="round"
          fill="none"
        />

        {/* ── Ground arc — subtle earth line at hex base ── */}
        <path
          d="M 428 678 Q 512 650, 596 678"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="7.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* ── XP star — 5-pointed, outer R=34 inner R=14, center (694, 310) ── */}
        <path
          d="M694 276 L702 299 L726 300 L707 314 L714 338 L694 324 L674 338 L681 314 L662 300 L686 299 Z"
          fill="rgba(255,215,80,0.85)"
        />
      </svg>
    </div>
  );
}
