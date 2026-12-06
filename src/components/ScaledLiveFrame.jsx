import { useState } from 'react';

/**
 * Chromium/WebGL-safe native responsive live website frame.
 * Avoids CSS transform: scale() and 3D preserve-3d ancestors on cross-origin
 * iframes so GPU compositor clipping and z-index stacking always stay 100% clean.
 */
export default function ScaledLiveFrame({
  src,
  title,
  fallbackImage,
  interactive = true,
  className = '',
}) {
  const [loaded, setLoaded] = useState(false);

  const notifyIframeHover = (active) => {
    window.dispatchEvent(new CustomEvent('gear5:iframe-hover', { detail: active }));
  };

  return (
    <div
      className={`native-live-wrap ${className}`.trim()}
      onMouseEnter={() => interactive && notifyIframeHover(true)}
      onMouseLeave={() => notifyIframeHover(false)}
    >
      {fallbackImage && !loaded && (
        <img
          src={fallbackImage}
          alt={title}
          className="native-live-poster"
        />
      )}

      {src && (
        <iframe
          src={src}
          aria-label={title}
          onLoad={() => setLoaded(true)}
          onMouseEnter={() => interactive && notifyIframeHover(true)}
          onMouseLeave={() => notifyIframeHover(false)}
          className={`native-live-iframe ${loaded ? 'is-loaded' : ''}`}
          style={{ pointerEvents: interactive ? 'auto' : 'none' }}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          loading="lazy"
        />
      )}
    </div>
  );
}
