import { useEffect, useState } from 'react';
import { FiCompass, FiCpu, FiGlobe, FiSun, FiVolume2, FiVolumeX } from 'react-icons/fi';
import { sciFiSound } from '../utils/sciFiSoundEngine';

const PLANET_LABELS = {
  earth: 'Earth',
  mars: 'Mars',
  saturn: 'Saturn',
  jupiter: 'Jupiter',
  neptune: 'Neptune',
};

export default function WebGL3DHud({
  telemetry: externalTelemetry,
  shapeMode,
  onCycleShape,
  auraMaxEnabled = false,
  onToggleAuraMax,
}) {
  const [liveTelemetry, setLiveTelemetry] = useState({
    z: 8.6,
    progress: 0,
    sectorPlanet: 'Earth',
  });
  const [soundState, setSoundState] = useState(() => sciFiSound.getState());

  useEffect(() => {
    const onTelemetryEvent = (event) => {
      if (event?.detail) {
        setLiveTelemetry(event.detail);
      }
    };
    window.addEventListener('solar3d:telemetry', onTelemetryEvent);
    const unsubSound = sciFiSound.subscribe(setSoundState);
    return () => {
      window.removeEventListener('solar3d:telemetry', onTelemetryEvent);
      unsubSound();
    };
  }, []);

  const telemetry = externalTelemetry || liveTelemetry;
  const pct = telemetry?.progress ?? telemetry?.pct ?? 0;
  const sector = String(telemetry?.sectorPlanet || PLANET_LABELS[shapeMode] || 'Earth');

  return (
    <div
      className="webgl-hud-dock d-none d-lg-flex"
      aria-label="3D Solar System WebGL telemetry"
    >
      <span className="webgl-hud-chip">
        <span className="hud-live-dot" aria-hidden="true" />
        <span>SOLAR 3D</span>
      </span>

      <span className="webgl-hud-metric font-mono-code text-cyan">
        {sector.toUpperCase()}
      </span>

      <span className="webgl-hud-metric font-mono-code">
        Z {telemetry?.z ?? 8.6}
      </span>

      <span className="webgl-hud-metric font-mono-code">
        {String(pct).padStart(2, '0')}%
      </span>

      <button
        type="button"
        className="webgl-morph-btn"
        onClick={() => {
          sciFiSound.unlock();
          onCycleShape();
        }}
        title="Hyper-Space Warp Jump to the next 3D Planet (Earth, Mars, Saturn, Jupiter, Neptune)"
        aria-label="Hyper-Space Warp Jump to Next Planet"
      >
        <FiGlobe size={13} aria-hidden="true" />
        <span>Planet: {PLANET_LABELS[shapeMode] || 'Earth'}</span>
      </button>

      <button
        type="button"
        className="webgl-morph-btn"
        onClick={() => {
          sciFiSound.unlock();
          window.dispatchEvent(new CustomEvent('solar3d:warp'));
        }}
        title="Trigger 3D Hyper-Space Starfield Warp Pulse"
        aria-label="Trigger Hyper-Space Warp Pulse"
      >
        <FiCompass size={13} aria-hidden="true" />
        <span>Warp</span>
      </button>

      <button
        type="button"
        className="webgl-morph-btn"
        onClick={() => window.dispatchEvent(new CustomEvent('orbital:assemble'))}
        title="Replay Sci-Fi Mechanical Component Docking with Servo SFX"
        aria-label="Replay Sci-Fi Mechanical Assembly"
      >
        <FiCpu size={13} aria-hidden="true" />
        <span>Assemble</span>
      </button>

      <button
        type="button"
        className={`webgl-morph-btn ${soundState.enabled ? 'is-sound-armed' : ''}`}
        onClick={() => sciFiSound.toggle()}
        aria-pressed={soundState.enabled}
        title={
          soundState.enabled
            ? 'Mechanical Sci-Fi SFX Enabled (Click to Mute)'
            : 'Mechanical Sci-Fi SFX Muted (Click to Enable)'
        }
        aria-label="Toggle Sci-Fi Mechanical Sound Effects"
      >
        {soundState.enabled ? (
          <FiVolume2 size={13} aria-hidden="true" />
        ) : (
          <FiVolumeX size={13} aria-hidden="true" />
        )}
        <span>{soundState.enabled ? 'SFX' : 'Muted'}</span>
      </button>

      {onToggleAuraMax && (
        <button
          type="button"
          className={`aura-hud-toggle ${auraMaxEnabled ? 'is-active' : ''}`}
          onClick={() => {
            sciFiSound.unlock();
            sciFiSound.playUiClick(true);
            onToggleAuraMax();
          }}
          aria-pressed={auraMaxEnabled}
          title="Toggle Cosmic Ambient Plasma FX"
        >
          <FiSun size={13} aria-hidden="true" />
          <span>Cosmic FX</span>
        </button>
      )}
    </div>
  );
}
