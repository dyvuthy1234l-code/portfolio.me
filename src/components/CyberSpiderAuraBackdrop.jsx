/**
 * AAA STARK-TECH ELECTRONIC IRON-SPIDER HOLOGRAPHIC GUARDIAN AURA
 * Layers cleanly BEHIND DY VUTHY's real transparent cutout (`/images/vuthy-cutout.png`)
 * inside `#about`'s 3:4 portrait frame (`viewBox="0 0 420 560"`):
 * - Sculpted faceted Bio-Crimson (left) + Cyber-Titanium Sapphire (right) helmet armor
 * - Fierce angled mechanical Spider-Man HUD lenses with inner shutter blades & digital glow
 * - 4 tapered, beveled titanium Iron-Spider pincer arms with dual-ring servo hubs & live PCB pulses
 * - Holographic micro-scanline sheen & radial spider-web halo synced live to the 3D Heart (`72/96 BPM`)
 * Zero canvas, zero filter:blur() — 100% razor-sharp GPU vector art!
 */
export default function CyberSpiderAuraBackdrop() {
  return (
    <svg
      className="cyber-spider-aura-svg"
      viewBox="0 0 420 560"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        {/* Deep Studio Obsidian Backdrop */}
        <radialGradient id="spBgStudio" cx="50%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#14233d" />
          <stop offset="46%" stopColor="#081122" />
          <stop offset="100%" stopColor="#030711" />
        </radialGradient>

        {/* Volumetric Dual Rim Backlights (Crimson Left / Sapphire Right) */}
        <radialGradient id="spAuraCrimson" cx="22%" cy="32%" r="54%">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.34" />
          <stop offset="52%" stopColor="#9f1239" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#9f1239" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="spAuraSapphire" cx="78%" cy="32%" r="54%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.34" />
          <stop offset="52%" stopColor="#0369a1" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0369a1" stopOpacity="0" />
        </radialGradient>

        {/* Soft Volumetric Separation Halo Directly Behind Vuthy's Shoulders */}
        <radialGradient id="spVuthyRim" cx="50%" cy="52%" r="36%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
          <stop offset="55%" stopColor="#f43f5e" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#040812" stopOpacity="0" />
        </radialGradient>

        {/* Sculpted Metallic Bio-Steel Helmet Armor Gradients */}
        <linearGradient id="spMaskLeft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#be123c" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#580c24" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#1d0815" stopOpacity="0.98" />
        </linearGradient>

        <linearGradient id="spMaskRight" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0284c7" stopOpacity="0.92" />
          <stop offset="48%" stopColor="#0d2a4d" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#071326" stopOpacity="0.98" />
        </linearGradient>

        {/* Specular Metallic Crown Sheen */}
        <linearGradient id="spCrownSpec" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="35%" stopColor="#7dd3fc" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>

        {/* Blazing Cybernetic Iron-Spider Lens Gradient */}
        <linearGradient id="spEyeLens" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="38%" stopColor="#e0f2fe" />
          <stop offset="82%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>

        {/* Tapered Mechanical Armor Plate Gradients */}
        <linearGradient id="spArmCrimsonA" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#881337" />
          <stop offset="45%" stopColor="#2e0a1b" />
          <stop offset="100%" stopColor="#0b1020" />
        </linearGradient>
        <linearGradient id="spArmCrimsonHi" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fb7185" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#2e0a1b" stopOpacity="0.1" />
        </linearGradient>

        <linearGradient id="spArmSteelA" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0369a1" />
          <stop offset="45%" stopColor="#0e2240" />
          <stop offset="100%" stopColor="#070f20" />
        </linearGradient>
        <linearGradient id="spArmSteelHi" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#0e2240" stopOpacity="0.1" />
        </linearGradient>

        {/* Subtle Holographic Horizontal Micro-Scanlines Pattern */}
        <pattern id="spHoloScan" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1" fill="rgba(186, 230, 253, 0.085)" />
        </pattern>

        {/* Mask Clip Path (Sharp Aerodynamic Iron-Spider Helmet Silhouette) */}
        <clipPath id="spMaskClip">
          <path d="M 210 18 C 250 18, 282 44, 280 94 C 278 134, 256 172, 210 192 C 164 172, 142 134, 140 94 C 138 44, 170 18, 210 18 Z" />
        </clipPath>
      </defs>

      {/* 1. STUDIO OBSIDIAN BACKDROP + DUAL CRIMSON/SAPPHIRE BACKLIGHTS */}
      <rect width="420" height="560" fill="url(#spBgStudio)" />
      <rect className="sp-aura-glow" width="420" height="560" fill="url(#spAuraCrimson)" />
      <rect className="sp-aura-glow" width="420" height="560" fill="url(#spAuraSapphire)" />
      <rect width="420" height="560" fill="url(#spVuthyRim)" />

      {/* 2. GOSSAMER ELECTRONIC SPIDER-WEB HALO BEHIND GUARDIAN */}
      <g className="sp-bg-web">
        <path
          className="sp-web-spoke sp-web-crimson"
          d="M 210 108 L 12 18 M 210 108 L 0 108 M 210 108 L 0 210 M 210 108 L 38 320 M 210 108 L 106 0"
        />
        <path
          className="sp-web-spoke sp-web-sapphire"
          d="M 210 108 L 408 18 M 210 108 L 420 108 M 210 108 L 420 210 M 210 108 L 382 320 M 210 108 L 314 0"
        />
        <path className="sp-web-spoke sp-web-sapphire" d="M 210 108 L 210 0" />

        {/* Concentric Segmented Holographic Web Rings */}
        <circle className="sp-web-ring sp-web-crimson" cx="210" cy="108" r="94" strokeDasharray="16 8 4 8" />
        <circle className="sp-web-ring sp-web-sapphire" cx="210" cy="108" r="136" strokeDasharray="24 10" />
        <circle className="sp-web-ring sp-web-crimson" cx="210" cy="108" r="182" strokeDasharray="14 12" />
        <circle className="sp-web-ring sp-web-sapphire" cx="210" cy="108" r="228" strokeDasharray="26 14" />

        {/* Crisp Electronic Spider-Sense Pulse Arcs at Mask Temples */}
        <path className="sp-sense-arc sp-sense-left" d="M 122 56 L 106 50 L 113 64 L 97 60 L 105 74 L 90 74" />
        <path className="sp-sense-arc sp-sense-right" d="M 298 56 L 314 50 L 307 64 L 323 60 L 315 74 L 330 74" />
      </g>

      {/* 3. FOUR TAPERED BEVELED TITANIUM IRON-SPIDER MECHANICAL ARMS */}
      {/* Upper-Left Crimson-Titanium Iron-Spider Arm */}
      <g className="sp-arm sp-arm-ul">
        {/* Main Upper Armored Strut + Metallic Bevel Facet */}
        <path
          d="M 154 246 L 62 126 L 78 112 L 172 228 Z"
          fill="url(#spArmCrimsonA)"
          stroke="rgba(251, 113, 133, 0.72)"
          strokeWidth="1.15"
        />
        <path d="M 154 246 L 62 126 L 70 120 L 162 238 Z" fill="url(#spArmCrimsonHi)" />
        {/* Armored Shoulder Hydraulic Piston */}
        <line x1="146" y1="224" x2="94" y2="156" stroke="rgba(253, 164, 175, 0.55)" strokeWidth="2.2" strokeLinecap="round" />

        {/* Razor-Tapered Outer Pincer Blade */}
        <path
          d="M 60 124 L 14 252 L 32 232 L 76 134 Z"
          fill="url(#spArmCrimsonA)"
          stroke="rgba(251, 113, 133, 0.82)"
          strokeWidth="1.2"
        />
        <path d="M 60 124 L 14 252 L 24 236 L 68 130 Z" fill="url(#spArmCrimsonHi)" />

        {/* Glowing PCB Groove + Animated Pulse */}
        <path className="sp-arm-circuit sp-circuit-bio" d="M 156 236 L 68 124 L 22 240" />
        <path className="sp-arm-pulse sp-pulse-bio" d="M 156 236 L 68 124 L 22 240" />

        {/* Dual-Ring Mechanical Rotary Servo Joint */}
        <circle cx="68" cy="124" r="12.5" fill="#060b18" stroke="rgba(244, 63, 94, 0.85)" strokeWidth="1.5" />
        <circle cx="68" cy="124" r="8.2" fill="none" stroke="rgba(253, 164, 175, 0.65)" strokeWidth="1.1" strokeDasharray="5 3" />
        <circle cx="68" cy="124" r="3.6" fill="#fff1f2" />
        <circle cx="18" cy="245" r="2.2" fill="#fff1f2" />
      </g>

      {/* Upper-Right Sapphire-Titanium Iron-Spider Arm */}
      <g className="sp-arm sp-arm-ur">
        <path
          d="M 266 246 L 358 126 L 342 112 L 248 228 Z"
          fill="url(#spArmSteelA)"
          stroke="rgba(125, 211, 252, 0.72)"
          strokeWidth="1.15"
        />
        <path d="M 266 246 L 358 126 L 350 120 L 258 238 Z" fill="url(#spArmSteelHi)" />
        <line x1="274" y1="224" x2="326" y2="156" stroke="rgba(186, 230, 253, 0.55)" strokeWidth="2.2" strokeLinecap="round" />

        <path
          d="M 360 124 L 406 252 L 388 232 L 344 134 Z"
          fill="url(#spArmSteelA)"
          stroke="rgba(125, 211, 252, 0.82)"
          strokeWidth="1.2"
        />
        <path d="M 360 124 L 406 252 L 396 236 L 352 130 Z" fill="url(#spArmSteelHi)" />

        <path className="sp-arm-circuit sp-circuit-steel" d="M 264 236 L 352 124 L 398 240" />
        <path className="sp-arm-pulse sp-pulse-steel" d="M 264 236 L 352 124 L 398 240" />

        <circle cx="352" cy="124" r="12.5" fill="#060b18" stroke="rgba(56, 189, 248, 0.85)" strokeWidth="1.5" />
        <circle cx="352" cy="124" r="8.2" fill="none" stroke="rgba(186, 230, 253, 0.65)" strokeWidth="1.1" strokeDasharray="5 3" />
        <circle cx="352" cy="124" r="3.6" fill="#f0f9ff" />
        <circle cx="402" cy="245" r="2.2" fill="#f0f9ff" />
      </g>

      {/* Lower-Left Stabilizer Tapered Pincer Arm */}
      <g className="sp-arm sp-arm-ll">
        <path
          d="M 118 326 L 26 286 L 35 270 L 130 308 Z"
          fill="url(#spArmCrimsonA)"
          stroke="rgba(244, 63, 94, 0.65)"
          strokeWidth="1.1"
        />
        <path
          d="M 24 282 L 42 418 L 54 398 L 38 288 Z"
          fill="url(#spArmCrimsonA)"
          stroke="rgba(251, 113, 133, 0.7)"
          strokeWidth="1.1"
        />
        <path className="sp-arm-circuit sp-circuit-bio" d="M 118 316 L 32 280 L 46 404" />
        <path className="sp-arm-pulse sp-pulse-bio" d="M 118 316 L 32 280 L 46 404" />
        <circle cx="32" cy="280" r="9.5" fill="#060b18" stroke="#f43f5e" strokeWidth="1.4" />
        <circle cx="32" cy="280" r="3.2" fill="#fda4af" />
      </g>

      {/* Lower-Right Stabilizer Tapered Pincer Arm */}
      <g className="sp-arm sp-arm-lr">
        <path
          d="M 302 326 L 394 286 L 385 270 L 290 308 Z"
          fill="url(#spArmSteelA)"
          stroke="rgba(56, 189, 248, 0.65)"
          strokeWidth="1.1"
        />
        <path
          d="M 396 282 L 378 418 L 366 398 L 382 288 Z"
          fill="url(#spArmSteelA)"
          stroke="rgba(125, 211, 252, 0.7)"
          strokeWidth="1.1"
        />
        <path className="sp-arm-circuit sp-circuit-steel" d="M 302 316 L 388 280 L 374 404" />
        <path className="sp-arm-pulse sp-pulse-steel" d="M 302 316 L 388 280 L 374 404" />
        <circle cx="388" cy="280" r="9.5" fill="#060b18" stroke="#38bdf8" strokeWidth="1.4" />
        <circle cx="388" cy="280" r="3.2" fill="#bae6fd" />
      </g>

      {/* 4. SLEEK HOLOGRAPHIC SHOULDER ARMOR CHEVRONS (Replaces Flat Collar Trapezoid!) */}
      <g className="sp-shoulder-chevrons" opacity="0.65">
        <path d="M 114 252 L 154 218 L 194 218" stroke="rgba(244, 63, 94, 0.55)" strokeWidth="1.3" />
        <path d="M 104 264 L 148 228 L 184 228" stroke="rgba(244, 63, 94, 0.30)" strokeWidth="1" />
        <path d="M 306 252 L 266 218 L 226 218" stroke="rgba(56, 189, 248, 0.55)" strokeWidth="1.3" />
        <path d="M 316 264 L 272 228 L 236 228" stroke="rgba(56, 189, 248, 0.30)" strokeWidth="1" />
      </g>

      {/* 5. SCULPTED FACETED IRON-SPIDER HELMET & FIERCE MECHANICAL CYBER EYES */}
      <g className="sp-head-group">
        {/* Split Metallic Bio-Crimson (Left) & Cyber-Titanium (Right) Helmet Facets */}
        <g clipPath="url(#spMaskClip)">
          <rect x="130" y="14" width="80" height="186" fill="url(#spMaskLeft)" />
          <rect x="210" y="14" width="80" height="186" fill="url(#spMaskRight)" />

          {/* Sculpted 3D Metallic Brow & Cheekbone Armor Facets */}
          <path d="M 210 18 L 168 42 L 144 82 L 210 72 Z" fill="rgba(255, 255, 255, 0.06)" />
          <path d="M 210 18 L 252 42 L 276 82 L 210 72 Z" fill="rgba(125, 211, 252, 0.08)" />
          <path d="M 210 18 C 250 18, 282 44, 280 94 L 140 94 C 138 44, 170 18, 210 18 Z" fill="url(#spCrownSpec)" />

          {/* Center Titanium Neural Crest Spine */}
          <path d="M 210 16 L 214 48 L 210 98 L 206 48 Z" fill="rgba(224, 242, 254, 0.24)" />
          <line x1="210" y1="16" x2="210" y2="196" stroke="rgba(186, 230, 253, 0.55)" strokeWidth="1.2" />

          {/* Etched Electronic PCB Spider-Webbing across the Helmet */}
          <path
            className="sp-mask-web sp-web-crimson"
            d="M 210 96 L 166 16 M 210 96 L 136 42 M 210 96 L 130 86 M 210 96 L 138 138 M 210 96 L 166 184"
          />
          <path
            className="sp-mask-web sp-web-sapphire"
            d="M 210 96 L 254 16 M 210 96 L 284 42 M 210 96 L 290 86 M 210 96 L 282 138 M 210 96 L 254 184"
          />
          <path
            className="sp-mask-web sp-web-crimson"
            d="M 154 42 Q 182 52, 210 44 M 138 66 Q 174 74, 210 64 M 140 120 Q 174 114, 210 122"
          />
          <path
            className="sp-mask-web sp-web-sapphire"
            d="M 210 44 Q 238 52, 266 42 M 210 64 Q 246 74, 282 66 M 210 122 Q 246 114, 280 120"
          />

          {/* Travelling Electronic Circuit Signals Along Helmet Webbing */}
          <path className="sp-mask-pulse sp-pulse-bio" d="M 210 96 L 166 16" />
          <path className="sp-mask-pulse sp-pulse-steel" d="M 210 96 L 254 16" />

          {/* Holographic Micro-Scanline Overlay Across Mask */}
          <rect x="130" y="14" width="160" height="186" fill="url(#spHoloScan)" />

          {/* Precision Microchip Vias on Mask Web Intersections */}
          <circle cx="210" cy="44" r="2.2" fill="#e0f2fe" />
          <circle cx="182" cy="48" r="1.6" fill="#fda4af" />
          <circle cx="238" cy="48" r="1.6" fill="#bae6fd" />
          <circle cx="210" cy="64" r="1.7" fill="#7dd3fc" />
          <circle cx="210" cy="96" r="2.4" fill="#ffffff" />
        </g>

        {/* Crisp Split Outer Helmet Rim Highlight (Crimson Left / Sapphire Right) */}
        <path
          d="M 210 18 C 170 18, 138 44, 140 94 C 142 134, 164 172, 210 192"
          stroke="rgba(251, 113, 133, 0.72)"
          strokeWidth="1.7"
        />
        <path
          d="M 210 18 C 250 18, 282 44, 280 94 C 278 134, 256 172, 210 192"
          stroke="rgba(125, 211, 252, 0.72)"
          strokeWidth="1.7"
        />

        {/* FIERCE ANGLED MCU / IRON-SPIDER MECHANICAL ELECTRONIC EYES */}
        <g className="sp-eyes-group">
          {/* Left Fierce Narrowed Cyber Lens */}
          <path
            className="sp-eye-halo"
            d="M 148 70 L 178 78 L 201 99 L 176 111 L 154 97 Z"
            stroke="rgba(244, 63, 94, 0.45)"
            strokeWidth="9"
            strokeLinejoin="round"
          />
          <path
            d="M 148 70 C 165 67, 187 77, 201 99 C 185 111, 162 109, 151 94 C 147 86, 146 77, 148 70 Z"
            fill="url(#spEyeLens)"
            stroke="#040814"
            strokeWidth="5.4"
            strokeLinejoin="round"
          />
          {/* Inner Metallic Rim + Mechanical Aperture Shutter Lines */}
          <path
            d="M 152 74 C 167 72, 185 81, 196 98"
            stroke="#ffffff"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M 157 81 L 188 94 M 155 88 L 193 99 M 162 97 L 183 103"
            stroke="rgba(14, 116, 144, 0.48)"
            strokeWidth="0.9"
          />
          <circle cx="176" cy="91" r="2.2" fill="rgba(56, 189, 248, 0.65)" />

          {/* Right Fierce Narrowed Cyber Lens */}
          <path
            className="sp-eye-halo"
            d="M 272 70 L 242 78 L 219 99 L 244 111 L 266 97 Z"
            stroke="rgba(56, 189, 248, 0.52)"
            strokeWidth="9"
            strokeLinejoin="round"
          />
          <path
            d="M 272 70 C 255 67, 233 77, 219 99 C 235 111, 258 109, 269 94 C 273 86, 274 77, 272 70 Z"
            fill="url(#spEyeLens)"
            stroke="#040814"
            strokeWidth="5.4"
            strokeLinejoin="round"
          />
          <path
            d="M 268 74 C 253 72, 235 81, 224 98"
            stroke="#ffffff"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M 263 81 L 232 94 M 265 88 L 227 99 M 258 97 L 237 103"
            stroke="rgba(14, 116, 144, 0.48)"
            strokeWidth="0.9"
          />
          <circle cx="244" cy="91" r="2.2" fill="rgba(56, 189, 248, 0.65)" />
        </g>
      </g>
    </svg>
  );
}
