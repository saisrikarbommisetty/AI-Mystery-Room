/**
 * Interchangeable Media Generation Service.
 * Generates suspect portraits, crime scene photographs, and CCTV frames.
 * When external image/video generation providers are not configured (or fail),
 * gracefully produces high-contrast SVG case-file visual representations
 * encoded as data URIs so every asset renders cleanly without broken links.
 */

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getInitials(name = 'S') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || '?';
}

function stringToPalette(seed = '') {
  const palettes = [
    ['#1B2430', '#E63946', '#2B3A4B'],
    ['#16202A', '#D4AF37', '#263849'],
    ['#1E1B29', '#C84B59', '#342E47'],
    ['#162426', '#4EA8DE', '#253C40'],
    ['#231F20', '#E09F3E', '#3A3134'],
    ['#181F29', '#9B5DE5', '#2B3548'],
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 10000;
  }
  return palettes[Math.abs(hash) % palettes.length];
}

function toDataUri(svg) {
  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf-8').toString('base64')}`;
}

function buildFallbackPortraitSvg(suspect) {
  const [bg, accent, mid] = stringToPalette(suspect.name || suspect.suspectKey);
  const initials = escapeXml(getInitials(suspect.name));
  const safeName = escapeXml((suspect.name || 'Suspect').slice(0, 28));
  const safeRole = escapeXml((suspect.occupation || 'Person of Interest').slice(0, 32));
  const safeKey = escapeXml((suspect.suspectKey || 'S-01').toUpperCase());

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="560" viewBox="0 0 480 560">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0B0F14"/>
      <stop offset="100%" stop-color="${bg}"/>
    </linearGradient>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#303B48" stroke-width="0.6" opacity="0.35"/>
    </pattern>
  </defs>
  <rect width="480" height="560" fill="url(#g)"/>
  <rect width="480" height="560" fill="url(#grid)"/>
  <rect x="20" y="20" width="440" height="520" fill="none" stroke="#303B48" stroke-width="1.5"/>
  <rect x="20" y="20" width="120" height="28" fill="${accent}"/>
  <text x="32" y="39" fill="#F5F5F5" font-family="monospace" font-size="13" font-weight="bold">${safeKey}</text>
  <circle cx="240" cy="215" r="98" fill="${mid}" stroke="${accent}" stroke-width="2" opacity="0.9"/>
  <circle cx="240" cy="190" r="40" fill="#0B0F14" opacity="0.6"/>
  <path d="M168 286 C168 242, 312 242, 312 286" fill="#0B0F14" opacity="0.6"/>
  <text x="240" y="232" text-anchor="middle" fill="#F5F5F5" font-family="sans-serif" font-size="52" font-weight="700" letter-spacing="4">${initials}</text>
  <line x1="60" y1="395" x2="420" y2="395" stroke="#303B48" stroke-width="1"/>
  <text x="240" y="438" text-anchor="middle" fill="#F5F5F5" font-family="sans-serif" font-size="24" font-weight="700">${safeName}</text>
  <text x="240" y="468" text-anchor="middle" fill="#A0AAB5" font-family="monospace" font-size="14">${safeRole}</text>
  <text x="240" y="512" text-anchor="middle" fill="${accent}" font-family="monospace" font-size="11" letter-spacing="3">PERSON OF INTEREST // CASE DOSSIER</text>
</svg>`;
  return toDataUri(svg);
}

function buildFallbackEvidencePhotoSvg(evidence) {
  const safeTitle = escapeXml((evidence.title || 'Evidence Exhibit').slice(0, 38));
  const safeLoc = escapeXml((evidence.location || 'Crime Scene').slice(0, 34));
  const safeTime = escapeXml((evidence.timestamp || 'Timestamp Unknown').slice(0, 34));
  const safeKey = escapeXml((evidence.evidenceKey || 'EV-00').toUpperCase());
  const objectLabel = escapeXml((evidence.content?.objectFound || 'Photographic Exhibit').slice(0, 38));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="480" viewBox="0 0 800 480">
  <defs>
    <radialGradient id="spot" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#263344"/>
      <stop offset="100%" stop-color="#0B0F14"/>
    </radialGradient>
  </defs>
  <rect width="800" height="480" fill="url(#spot)"/>
  <rect x="24" y="24" width="752" height="432" fill="none" stroke="#303B48" stroke-width="2" stroke-dasharray="8 4"/>
  <path d="M24 58 L24 24 L58 24 M742 24 L776 24 L776 58 M24 422 L24 456 L58 456 M742 456 L776 456 L776 422" fill="none" stroke="#D4AF37" stroke-width="3"/>
  <rect x="44" y="42" width="160" height="30" fill="#D4AF37"/>
  <text x="58" y="62" fill="#0B0F14" font-family="monospace" font-size="14" font-weight="bold">EXHIBIT ${safeKey}</text>
  <rect x="295" y="130" width="210" height="150" rx="8" fill="#141B24" stroke="#E63946" stroke-width="2"/>
  <circle cx="400" cy="205" r="38" fill="none" stroke="#D4AF37" stroke-width="2" stroke-dasharray="6 4"/>
  <line x1="350" y1="205" x2="450" y2="205" stroke="#E63946" stroke-width="1.2" opacity="0.6"/>
  <line x1="400" y1="155" x2="400" y2="255" stroke="#E63946" stroke-width="1.2" opacity="0.6"/>
  <text x="400" y="318" text-anchor="middle" fill="#F5F5F5" font-family="sans-serif" font-size="24" font-weight="700">${safeTitle}</text>
  <text x="400" y="348" text-anchor="middle" fill="#D4AF37" font-family="monospace" font-size="14">${objectLabel}</text>
  <text x="400" y="395" text-anchor="middle" fill="#A0AAB5" font-family="monospace" font-size="13">LOC: ${safeLoc}  |  TIME: ${safeTime}</text>
  <text x="400" y="432" text-anchor="middle" fill="#A0AAB5" font-family="monospace" font-size="11" letter-spacing="2" opacity="0.7">FICTIONAL FORENSIC RECONSTRUCTION // CASE PHOTO ARCHIVE</text>
</svg>`;
  return toDataUri(svg);
}

function buildFallbackCctvFrameSvg(evidence) {
  const camId = escapeXml(evidence.content?.cameraId || 'CAM-01');
  const safeTitle = escapeXml((evidence.title || 'Security Feed').slice(0, 38));
  const safeLoc = escapeXml((evidence.location || 'Monitored Corridor').slice(0, 34));
  const safeTime = escapeXml((evidence.timestamp || '00:00:00').slice(0, 34));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="4" y2="0" stroke="#000000" stroke-width="1.5" opacity="0.45"/>
    </pattern>
  </defs>
  <rect width="800" height="450" fill="#0D1512"/>
  <polygon points="160,450 320,170 480,170 640,450" fill="#17241E" opacity="0.8"/>
  <rect x="330" y="130" width="140" height="190" fill="#111A16" stroke="#2D473A" stroke-width="2"/>
  <rect width="800" height="450" fill="url(#scan)"/>
  <circle cx="52" cy="44" r="7" fill="#E63946"/>
  <text x="68" y="50" fill="#E63946" font-family="monospace" font-size="18" font-weight="bold">REC ●  ${camId}</text>
  <text x="752" y="50" text-anchor="end" fill="#9BD1B5" font-family="monospace" font-size="15">${safeTime}</text>
  <text x="400" y="218" text-anchor="middle" fill="#D5F2E3" font-family="monospace" font-size="20" font-weight="bold">[ ARCHIVED CCTV STILL ]</text>
  <text x="400" y="250" text-anchor="middle" fill="#9BD1B5" font-family="monospace" font-size="14">${safeTitle}</text>
  <text x="46" y="416" fill="#9BD1B5" font-family="monospace" font-size="14">ZONE: ${safeLoc}</text>
  <text x="754" y="416" text-anchor="end" fill="#9BD1B5" font-family="monospace" font-size="13">STATIC FRAME // NO VIDEO STREAM</text>
  <rect x="20" y="20" width="760" height="410" fill="none" stroke="#2D473A" stroke-width="1.5"/>
</svg>`;
  return toDataUri(svg);
}

/**
 * Generates or fetches a suspect portrait URL using the configured provider.
 */
async function generateSuspectPortrait(suspect) {
  const provider = (process.env.IMAGE_PROVIDER || 'none').toLowerCase();
  const apiKey = process.env.IMAGE_API_KEY || '';

  // Placeholder hook for external provider adapters (OpenAI, Imagen, custom)
  if (provider !== 'none' && apiKey) {
    try {
      // External provider calls can be plugged in here without changing callers.
    } catch (err) {
      console.warn(`Portrait generation failed for ${suspect.name}; using fallback:`, err.message);
    }
  }

  return buildFallbackPortraitSvg(suspect);
}

/**
 * Generates or fetches an evidence image or CCTV frame URL.
 */
async function generateEvidenceMedia(evidence) {
  const provider = (evidence.evidenceType === 'cctv'
    ? process.env.VIDEO_PROVIDER || 'none'
    : process.env.IMAGE_PROVIDER || 'none'
  ).toLowerCase();

  if (provider !== 'none') {
    try {
      // External image/video provider adapter hook.
    } catch (err) {
      console.warn(`Media generation failed for ${evidence.evidenceKey}; using fallback:`, err.message);
    }
  }

  if (evidence.evidenceType === 'image') {
    return buildFallbackEvidencePhotoSvg(evidence);
  }
  if (evidence.evidenceType === 'cctv') {
    return buildFallbackCctvFrameSvg(evidence);
  }
  return '';
}

module.exports = {
  generateSuspectPortrait,
  generateEvidenceMedia,
  buildFallbackPortraitSvg,
  buildFallbackEvidencePhotoSvg,
  buildFallbackCctvFrameSvg,
};
