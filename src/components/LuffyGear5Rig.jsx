import { forwardRef } from 'react';

const BASE = import.meta.env.BASE_URL || '/';

const POSE_SPRITES = [
  { key: 'idle', src: `${BASE}luffy-gear5/idle.png`, alt: '' },
  { key: 'dash', src: `${BASE}luffy-gear5/dash.png`, alt: '' },
  { key: 'grab', src: `${BASE}luffy-gear5/grab.png`, alt: '' },
  { key: 'punch', src: `${BASE}luffy-gear5/punch.png`, alt: '' },
];

/**
 * Studio-Grade Cel-Shaded Anime Luffy Gear 5 (Sun God Nika) Multi-Pose Sprite Rig
 * Enhanced with Layered Sun God Nika Flame-Aura Vortex + Conqueror's Haki Sparks!
 */
const LuffyGear5Rig = forwardRef(function LuffyGear5Rig({ pose = 'idle' }, ref) {
  const activeSpriteKey = pose === 'scroll' ? 'dash' : pose;

  return (
    <div ref={ref} className={`g5-sprite-stage pose-${pose}`}>
      {/* Layer 1: Spinning Sun God Nika + Conqueror's Haki Energy Vortex */}
      <div className="g5-aura-vortex" aria-hidden="true" />

      {/* Layer 2: Breathing Luminous White-Cyan-Violet Core Halo */}
      <div className="g5-sprite-aura" aria-hidden="true" />

      {/* Layer 3: Rising Sun God Flame Aura Ring */}
      <div className="g5-aura-flame-ring" aria-hidden="true" />

      {/* Layer 4: Manga Comic Impact Starburst on Punch */}
      {pose === 'punch' && (
        <svg
          className="g5-punch-impact-svg"
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 60 L34 48 L22 24 L46 38 L58 10 L66 38 L92 26 L78 50 L108 60 L78 70 L92 94 L66 82 L58 110 L46 82 L22 96 L34 72 Z"
            stroke="#fef08a"
            strokeWidth="3.2"
            fill="rgba(255,255,255,0.26)"
          />
        </svg>
      )}

      {/* Preloaded Studio-Quality Transparent Anime Poses */}
      {POSE_SPRITES.map((item) => (
        <img
          key={item.key}
          src={item.src}
          alt={item.alt}
          draggable={false}
          decoding="async"
          className={`g5-anime-sprite g5-sprite-${item.key} ${
            activeSpriteKey === item.key ? 'is-active' : ''
          }`}
        />
      ))}
    </div>
  );
});

export default LuffyGear5Rig;
