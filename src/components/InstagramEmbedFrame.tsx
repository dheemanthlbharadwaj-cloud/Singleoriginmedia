import { useState } from 'react';
import { ExternalLink, Instagram } from 'lucide-react';

interface InstagramEmbedFrameProps {
  shortcode: string;
  embedType?: 'p' | 'reel';
  creatorHandle: string;
  title: string;
}

/**
 * Renders Instagram's native interactive embed iframe (carousel-swipeable!)
 * with a clean graceful fallback link if Instagram blocks framing in the current environment.
 */
export function InstagramEmbedFrame({
  shortcode,
  embedType = 'p',
  creatorHandle,
  title,
}: InstagramEmbedFrameProps) {
  const [loaded, setLoaded] = useState(false);
  const permalink = `https://www.instagram.com/${embedType}/${shortcode}/`;
  const embedSrc = `https://www.instagram.com/${embedType}/${shortcode}/embed/captioned/`;

  return (
    <div className="ig-iframe-wrap">
      {!loaded && (
        <div className="ig-embed-loading">
          <Instagram size={26} color="#9E1B32" />
          <span>Loading @{creatorHandle} post…</span>
          <a
            href={permalink}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.76rem',
              marginTop: 4,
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
        scrolling="no"
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        onLoad={() => setLoaded(true)}
        style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.25s ease' }}
      />
    </div>
  );
}
