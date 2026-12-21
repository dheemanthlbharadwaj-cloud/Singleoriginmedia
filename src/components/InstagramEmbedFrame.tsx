import { useState } from 'react';
import { ExternalLink, Instagram } from 'lucide-react';

interface InstagramEmbedFrameProps {
  shortcode: string;
  embedType?: 'p' | 'reel';
  creatorHandle: string;
  title: string;
}

/**
 * Renders Instagram's native interactive embed iframe.
 * Uses the clean /embed/ endpoint (no bloated caption block) so carousel
 * swipe arrows and video play controls stay fully visible.
 * Note: Instagram blocks forced video autoplay inside cross-origin iframes.
 */
export function InstagramEmbedFrame({
  shortcode,
  embedType = 'p',
  creatorHandle,
  title,
}: InstagramEmbedFrameProps) {
  const [loaded, setLoaded] = useState(false);
  const permalink = `https://www.instagram.com/${embedType}/${shortcode}/`;
  const embedSrc = `https://www.instagram.com/${embedType}/${shortcode}/embed/`;

  return (
    <div className="ig-iframe-wrap">
      {!loaded && (
        <div className="ig-embed-loading">
          <Instagram size={24} color="#9E1B32" />
          <span>@{creatorHandle}</span>
          <a
            href={permalink}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.76rem',
              marginTop: 2,
            }}
          >
            Open on Instagram <ExternalLink size={12} />
          </a>
        </div>
      )}
      <iframe
        src={embedSrc}
        title={`${title} by @${creatorHandle}`}
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        allowFullScreen
        onLoad={() => setLoaded(true)}
        style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.2s ease' }}
      />
    </div>
  );
}
