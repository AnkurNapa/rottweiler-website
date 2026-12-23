// Prefixes a public file with the deploy base, so paths work on a GitHub Pages project URL and on a custom domain.
export const asset = (path) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;

// Dog portraits come in two WebP sizes; the JPG in public/img is the master they are made from.
export const dogImg = (name) => ({
  src: asset(`img/${name}-1136.webp`),
  srcset: `${asset(`img/${name}-640.webp`)} 640w, ${asset(`img/${name}-1136.webp`)} 1136w`,
  sizes: '(max-width: 680px) 82vw, 480px',
});

export const contact = {
  phone: '+91 83909 69155',
  office: "G-12 Ground Floor, Gera's Greenville, Viman Nagar, Pune 411014",
  legalName: 'Rottweiler Brew and Pub Private Limited',
  cin: 'U11031PN2026PTC259804',
};

// Google Analytics 4 measurement ID, for example 'G-ABC123XYZ'. Leave empty to switch analytics off.
export const gaId = 'G-1ZHW47YJDC';

// The brand's YouTube channel: footer link and the site's sameAs data.
export const YOUTUBE = 'https://www.youtube.com/@rottweilerbeer';

export const sections = [
  { id: 'pack', label: 'The pack' },
  { id: 'finder', label: 'Pick your dog' },
  { id: 'story', label: 'Our story' },
  { id: 'taste', label: 'Taste map' },
  { id: 'trade', label: 'Trade' },
];

// WhatsApp click-to-chat with a ready message, so each action is one tap.
export const wa = (text) => `https://wa.me/${contact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

// Every call to action on the site, in one place. Components render these through Cta.astro,
// which tags each link with data-cta so analytics logs one cta_click event per key.
// Change a label or link here and every button that uses it updates.
export const ctas = {
  youtube: { label: 'YouTube', href: YOUTUBE },
};
