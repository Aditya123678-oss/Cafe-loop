/**
 * CafeLoop theme catalog — 20 professionally designed presets.
 *
 * Each theme is a pure token set (colors, type, radii, surface treatment) with
 * no global side effects. When applied to a public menu it is scoped to that
 * menu's wrapper element via CSS custom properties, so switching a cafe's
 * theme never leaks into the dashboard or another cafe.
 *
 * Persistence: `cafes.theme_id` + optional `cafes.theme_overrides` (jsonb).
 */

export type HeadingCase = 'normal' | 'italic' | 'uppercase';

export interface ThemeTokens {
  /** Page background color */
  background: string;
  /** Optional layered CSS background-image (pattern / gradient) */
  backgroundImage?: string;
  /** Card surface */
  surface: string;
  /** Card border */
  border: string;
  /** Primary text */
  text: string;
  /** Secondary text */
  muted: string;
  /** Primary button background */
  primary: string;
  /** Primary button text */
  primaryText: string;
  /** Highlight / badge color */
  accent: string;
  /** Text on accent-colored fills */
  accentText: string;
  /** Category chip background */
  chip: string;
  /** Chip text */
  chipText: string;
  /** Price text color */
  price: string;
  /** Decorative header tint */
  headerTint: string;
  /** Base corner radius, in px */
  radius: number;
  /** Border width for cards, in px */
  borderWidth: number;
  /** Card elevation shadow */
  shadow: string;
  /** Display font stack */
  fontDisplay: string;
  /** Body font stack */
  fontBody: string;
  /** Heading weight */
  headingWeight: number;
  /** Heading letter spacing */
  headingTracking: string;
  /** Heading treatment */
  headingCase: HeadingCase;
  /** Uppercase + tracked buttons/eyebrows for editorial themes */
  labelUppercase?: boolean;
}

export type ThemeCategory =
  | 'Minimal'
  | 'Rustic'
  | 'Dark'
  | 'Elegant'
  | 'Playful'
  | 'Bold'
  | 'Organic';

export interface CafeTheme {
  id: string;
  name: string;
  tagline: string;
  category: ThemeCategory;
  /** Short human description used in the theme picker */
  description: string;
  isPremium: boolean;
  tokens: ThemeTokens;
}

const F = {
  instrument: "'Instrument Sans', ui-sans-serif, system-ui, sans-serif",
  fraunces: "'Fraunces', ui-serif, Georgia, serif",
  playfair: "'Playfair Display', ui-serif, Georgia, serif",
  cormorant: "'Cormorant Garamond', ui-serif, Georgia, serif",
  dmSans: "'DM Sans', ui-sans-serif, system-ui, sans-serif",
  space: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif",
  libre: "'Libre Baskerville', ui-serif, Georgia, serif",
  nunito: "'Nunito', ui-sans-serif, system-ui, sans-serif",
  outfit: "'Outfit', ui-sans-serif, system-ui, sans-serif",
  dmSerif: "'DM Serif Display', ui-serif, Georgia, serif",
  shippori: "'Shippori Mincho', ui-serif, Georgia, serif",
  bricolage: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif",
} as const;

const noShadow = '0 1px 2px rgb(0 0 0 / 0.04)';
const softShadow = '0 1px 2px rgb(0 0 0 / 0.04), 0 10px 30px -18px rgb(0 0 0 / 0.18)';

export const THEMES: CafeTheme[] = [
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    tagline: 'Quiet confidence',
    category: 'Minimal',
    description: 'Gallery-white surfaces, graphite type and razor-clean spacing.',
    isPremium: false,
    tokens: {
      background: '#ffffff',
      surface: '#ffffff',
      border: '#e8e5e0',
      text: '#111111',
      muted: '#6b6b6b',
      primary: '#111111',
      primaryText: '#ffffff',
      accent: '#111111',
      accentText: '#ffffff',
      chip: '#f4f2ef',
      chipText: '#1b1b1b',
      price: '#111111',
      headerTint: '#faf9f7',
      radius: 14,
      borderWidth: 1,
      shadow: noShadow,
      fontDisplay: F.dmSans,
      fontBody: F.dmSans,
      headingWeight: 600,
      headingTracking: '-0.03em',
      headingCase: 'normal',
    },
  },
  {
    id: 'coffee-house',
    name: 'Coffee House',
    tagline: 'Slow mornings, warm wood',
    category: 'Rustic',
    description: 'Cream paper, roasted browns and a cosy editorial serif.',
    isPremium: false,
    tokens: {
      background: '#f5ebdd',
      backgroundImage: 'radial-gradient(120% 80% at 50% 0%, #fbf4e9 0%, #f5ebdd 55%, #ecdcc6 100%)',
      surface: '#fffbf4',
      border: '#e2d0b8',
      text: '#33231a',
      muted: '#7b644f',
      primary: '#4a2e1f',
      primaryText: '#fff6e9',
      accent: '#b5653a',
      accentText: '#fff8f0',
      chip: '#ebdcc7',
      chipText: '#3f2c1f',
      price: '#4a2e1f',
      headerTint: '#3b2518',
      radius: 12,
      borderWidth: 1,
      shadow: softShadow,
      fontDisplay: F.fraunces,
      fontBody: F.instrument,
      headingWeight: 500,
      headingTracking: '-0.02em',
      headingCase: 'normal',
    },
  },
  {
    id: 'luxury-black',
    name: 'Luxury Black',
    tagline: 'After-dark fine dining',
    category: 'Dark',
    description: 'Obsidian glass with champagne-gold rules and high-contrast serif.',
    isPremium: true,
    tokens: {
      background: '#0b0b0c',
      backgroundImage: 'radial-gradient(90% 60% at 50% -10%, rgb(201 162 39 / 0.22) 0%, transparent 60%)',
      surface: '#16161a',
      border: '#2a2a30',
      text: '#f5f2ea',
      muted: '#a6a196',
      primary: '#c9a227',
      primaryText: '#121212',
      accent: '#d8b65a',
      accentText: '#121212',
      chip: '#1f1f24',
      chipText: '#e6dcc2',
      price: '#d8b65a',
      headerTint: '#111114',
      radius: 4,
      borderWidth: 1,
      shadow: '0 20px 50px -24px rgb(0 0 0 / 0.8)',
      fontDisplay: F.cormorant,
      fontBody: F.dmSans,
      headingWeight: 500,
      headingTracking: '0.01em',
      headingCase: 'normal',
      labelUppercase: true,
    },
  },
  {
    id: 'rustic-cafe',
    name: 'Rustic Cafe',
    tagline: 'Farm tables & linen',
    category: 'Rustic',
    description: 'Sun-bleached terracotta, olive accents and bookish serifs.',
    isPremium: false,
    tokens: {
      background: '#f3e7d6',
      backgroundImage:
        'repeating-linear-gradient(0deg, rgb(120 90 60 / 0.035) 0 1px, transparent 1px 4px), radial-gradient(100% 70% at 0% 0%, #f9f0e2, #f3e7d6 60%, #ead9c1)',
      surface: '#fbf3e6',
      border: '#dcc8ac',
      text: '#3a2a1e',
      muted: '#806b57',
      primary: '#a65a3a',
      primaryText: '#fff8ef',
      accent: '#6b7f4b',
      accentText: '#f6faef',
      chip: '#e9d9c2',
      chipText: '#42311f',
      price: '#8f4a2e',
      headerTint: '#2f4a3a',
      radius: 6,
      borderWidth: 1,
      shadow: '0 2px 0 rgb(120 90 60 / 0.12)',
      fontDisplay: F.libre,
      fontBody: F.instrument,
      headingWeight: 400,
      headingTracking: '-0.01em',
      headingCase: 'normal',
    },
  },
  {
    id: 'italian-trattoria',
    name: 'Italian Trattoria',
    tagline: 'A table in Tuscany',
    category: 'Elegant',
    description: 'Tomato red, basil green and warm parchment with classical roman type.',
    isPremium: false,
    tokens: {
      background: '#fff8ec',
      backgroundImage:
        'radial-gradient(circle at 12px 12px, rgb(185 58 43 / 0.05) 1.5px, transparent 1.6px), radial-gradient(100% 60% at 50% 0%, #fffdf8, #fff8ec 70%)',
      surface: '#ffffff',
      border: '#ead9c4',
      text: '#2a1f1a',
      muted: '#7a6a5e',
      primary: '#b93a2b',
      primaryText: '#fff7f0',
      accent: '#2f6b4f',
      accentText: '#f3faf5',
      chip: '#f6e6d4',
      chipText: '#4a2c1f',
      price: '#b93a2b',
      headerTint: '#2f6b4f',
      radius: 10,
      borderWidth: 1,
      shadow: noShadow,
      fontDisplay: F.playfair,
      fontBody: F.dmSans,
      headingWeight: 600,
      headingTracking: '-0.015em',
      headingCase: 'normal',
    },
  },
  {
    id: 'pastel-bakery',
    name: 'Pastel Bakery',
    tagline: 'Sugar, spice, everything nice',
    category: 'Playful',
    description: 'Strawberry cream, butter-soft shapes and rounded friendly type.',
    isPremium: false,
    tokens: {
      background: '#fff3f6',
      backgroundImage: 'radial-gradient(80% 60% at 100% 0%, #ffe4ee 0%, transparent 70%), radial-gradient(70% 50% at 0% 100%, #eaf4fb 0%, transparent 70%)',
      surface: '#ffffff',
      border: '#ffd9e3',
      text: '#4a2b36',
      muted: '#9b7382',
      primary: '#e8799b',
      primaryText: '#ffffff',
      accent: '#5aa6cf',
      accentText: '#ffffff',
      chip: '#ffe4ec',
      chipText: '#7c3c53',
      price: '#d95783',
      headerTint: '#f9d4e0',
      radius: 24,
      borderWidth: 2,
      shadow: '0 6px 0 rgb(255 205 222 / 0.55)',
      fontDisplay: F.nunito,
      fontBody: F.nunito,
      headingWeight: 800,
      headingTracking: '-0.02em',
      headingCase: 'normal',
    },
  },
  {
    id: 'vintage-coffee',
    name: 'Vintage Coffee',
    tagline: 'Est. 1962',
    category: 'Rustic',
    description: 'Aged paper, sepia inks and letterpress-inspired uppercase headings.',
    isPremium: false,
    tokens: {
      background: '#efe3cc',
      backgroundImage: 'radial-gradient(120% 90% at 50% 10%, #f5ebd8 0%, #efe3cc 55%, #e3d2b3 100%)',
      surface: '#f8efde',
      border: '#d6c2a0',
      text: '#3b2a1a',
      muted: '#7e6a52',
      primary: '#6b4a2f',
      primaryText: '#fbf2e2',
      accent: '#9c6b3f',
      accentText: '#fdf6ea',
      chip: '#e4d3b7',
      chipText: '#46331f',
      price: '#6b4a2f',
      headerTint: '#4b3320',
      radius: 2,
      borderWidth: 1,
      shadow: '2px 2px 0 rgb(107 74 47 / 0.14)',
      fontDisplay: F.playfair,
      fontBody: F.instrument,
      headingWeight: 700,
      headingTracking: '0.04em',
      headingCase: 'uppercase',
      labelUppercase: true,
    },
  },
  {
    id: 'japanese-minimal',
    name: 'Japanese Minimal',
    tagline: 'Ma — intentional space',
    category: 'Minimal',
    description: 'Washi white, ink black, one vermilion accent and generous air.',
    isPremium: true,
    tokens: {
      background: '#f7f5f0',
      backgroundImage: 'linear-gradient(90deg, transparent calc(50% - 0.5px), rgb(35 33 30 / 0.05) 50%, transparent calc(50% + 0.5px))',
      surface: '#ffffff',
      border: '#e5e1d8',
      text: '#23211e',
      muted: '#85817a',
      primary: '#23211e',
      primaryText: '#ffffff',
      accent: '#b4452f',
      accentText: '#fff8f3',
      chip: '#efece4',
      chipText: '#33302b',
      price: '#23211e',
      headerTint: '#efece4',
      radius: 2,
      borderWidth: 1,
      shadow: 'none',
      fontDisplay: F.shippori,
      fontBody: F.outfit,
      headingWeight: 500,
      headingTracking: '0.02em',
      headingCase: 'normal',
    },
  },
  {
    id: 'modern-bistro',
    name: 'Modern Bistro',
    tagline: 'Neighbourhood, elevated',
    category: 'Minimal',
    description: 'Deep forest green, butter amber and contemporary serif headings.',
    isPremium: false,
    tokens: {
      background: '#fafaf7',
      backgroundImage: 'radial-gradient(90% 55% at 50% 0%, #f0f3ea 0%, transparent 65%)',
      surface: '#ffffff',
      border: '#e3e4dc',
      text: '#1c1f1a',
      muted: '#6e7368',
      primary: '#1f3d2b',
      primaryText: '#f7f8f2',
      accent: '#d98e32',
      accentText: '#1c1409',
      chip: '#eef0e7',
      chipText: '#22321f',
      price: '#1f3d2b',
      headerTint: '#1f3d2b',
      radius: 16,
      borderWidth: 1,
      shadow: softShadow,
      fontDisplay: F.fraunces,
      fontBody: F.dmSans,
      headingWeight: 500,
      headingTracking: '-0.02em',
      headingCase: 'normal',
    },
  },
  {
    id: 'green-garden',
    name: 'Green Garden',
    tagline: 'Fresh from the greenhouse',
    category: 'Organic',
    description: 'Morning-mist green, leaf shadows and sunny citrus highlights.',
    isPremium: false,
    tokens: {
      background: '#f1f7ee',
      backgroundImage: 'radial-gradient(80% 50% at 100% 0%, #dff0d8 0%, transparent 65%), radial-gradient(70% 45% at 0% 100%, #eef6e2 0%, transparent 70%)',
      surface: '#ffffff',
      border: '#d5e6ce',
      text: '#1f3324',
      muted: '#62806a',
      primary: '#2f6b3c',
      primaryText: '#f4fbf2',
      accent: '#e39a3b',
      accentText: '#2a1a05',
      chip: '#e1efdb',
      chipText: '#24402b',
      price: '#2f6b3c',
      headerTint: '#2f6b3c',
      radius: 16,
      borderWidth: 1,
      shadow: softShadow,
      fontDisplay: F.dmSerif,
      fontBody: F.dmSans,
      headingWeight: 400,
      headingTracking: '-0.01em',
      headingCase: 'normal',
    },
  },
  {
    id: 'elegant-white',
    name: 'Elegant White',
    tagline: 'Jewelry-box restraint',
    category: 'Elegant',
    description: 'Pure white, hairline borders, sharp corners and antique-gold details.',
    isPremium: false,
    tokens: {
      background: '#ffffff',
      surface: '#ffffff',
      border: '#ece9e3',
      text: '#141414',
      muted: '#767676',
      primary: '#141414',
      primaryText: '#ffffff',
      accent: '#b08d57',
      accentText: '#ffffff',
      chip: '#f7f4ee',
      chipText: '#2a2a2a',
      price: '#141414',
      headerTint: '#faf8f4',
      radius: 0,
      borderWidth: 1,
      shadow: 'none',
      fontDisplay: F.playfair,
      fontBody: F.instrument,
      headingWeight: 500,
      headingTracking: '0.005em',
      headingCase: 'normal',
      labelUppercase: true,
    },
  },
  {
    id: 'dark-roast',
    name: 'Dark Roast',
    tagline: 'Bold, smoky, nocturnal',
    category: 'Dark',
    description: 'Espresso-dark canvas with crema highlights and an amber ember accent.',
    isPremium: false,
    tokens: {
      background: '#17110d',
      backgroundImage: 'radial-gradient(80% 50% at 50% 0%, rgb(217 123 74 / 0.18) 0%, transparent 65%)',
      surface: '#221912',
      border: '#3a2b20',
      text: '#f4e7d8',
      muted: '#b09a86',
      primary: '#e8c9a0',
      primaryText: '#1b130e',
      accent: '#d97b4a',
      accentText: '#1b130e',
      chip: '#2c2018',
      chipText: '#e6d2bb',
      price: '#e8c9a0',
      headerTint: '#120d09',
      radius: 14,
      borderWidth: 1,
      shadow: '0 16px 40px -22px rgb(0 0 0 / 0.7)',
      fontDisplay: F.fraunces,
      fontBody: F.instrument,
      headingWeight: 500,
      headingTracking: '-0.02em',
      headingCase: 'normal',
    },
  },
  {
    id: 'retro-diner',
    name: 'Retro Diner',
    tagline: 'Cherry cola & jukebox',
    category: 'Playful',
    description: 'Butter-yellow walls, cherry red buttons and teal chrome accents.',
    isPremium: false,
    tokens: {
      background: '#fff4d6',
      backgroundImage: 'repeating-linear-gradient(135deg, rgb(226 62 87 / 0.04) 0 14px, transparent 14px 28px)',
      surface: '#ffffff',
      border: '#e8d4a4',
      text: '#29323c',
      muted: '#6f7a85',
      primary: '#e23e57',
      primaryText: '#ffffff',
      accent: '#2ba6a6',
      accentText: '#ffffff',
      chip: '#ffe7b8',
      chipText: '#3b2c12',
      price: '#e23e57',
      headerTint: '#e23e57',
      radius: 18,
      borderWidth: 2,
      shadow: '0 4px 0 rgb(232 212 164 / 0.7)',
      fontDisplay: F.bricolage,
      fontBody: F.outfit,
      headingWeight: 800,
      headingTracking: '-0.01em',
      headingCase: 'uppercase',
      labelUppercase: true,
    },
  },
  {
    id: 'french-bakery',
    name: 'French Bakery',
    tagline: 'Bonjour, Paris',
    category: 'Elegant',
    description: 'Warm croissant crumbs, navy ink and gilded italic flourishes.',
    isPremium: true,
    tokens: {
      background: '#fdf6ec',
      backgroundImage: 'radial-gradient(100% 60% at 50% 0%, #fffaf2 0%, #fdf6ec 60%, #f7ecda 100%)',
      surface: '#fffdf9',
      border: '#eadfcb',
      text: '#232d45',
      muted: '#6f7689',
      primary: '#26365e',
      primaryText: '#fffdf7',
      accent: '#c2914b',
      accentText: '#221605',
      chip: '#f3e8d6',
      chipText: '#2b3550',
      price: '#26365e',
      headerTint: '#26365e',
      radius: 8,
      borderWidth: 1,
      shadow: softShadow,
      fontDisplay: F.playfair,
      fontBody: F.instrument,
      headingWeight: 500,
      headingTracking: '-0.01em',
      headingCase: 'italic',
    },
  },
  {
    id: 'industrial-cafe',
    name: 'Industrial Cafe',
    tagline: 'Concrete & steel',
    category: 'Bold',
    description: 'Raw concrete grey, graphite type, rust accents and square geometry.',
    isPremium: false,
    tokens: {
      background: '#ecece7',
      backgroundImage: 'repeating-linear-gradient(90deg, rgb(30 30 28 / 0.03) 0 1px, transparent 1px 48px)',
      surface: '#f7f7f3',
      border: '#cfcfc6',
      text: '#1e1e1c',
      muted: '#6b6b64',
      primary: '#2b2b29',
      primaryText: '#f7f7f3',
      accent: '#b45309',
      accentText: '#fff9f0',
      chip: '#deded6',
      chipText: '#222220',
      price: '#1e1e1c',
      headerTint: '#222220',
      radius: 2,
      borderWidth: 1,
      shadow: '4px 4px 0 rgb(30 30 28 / 0.1)',
      fontDisplay: F.space,
      fontBody: F.space,
      headingWeight: 700,
      headingTracking: '-0.02em',
      headingCase: 'uppercase',
      labelUppercase: true,
    },
  },
  {
    id: 'warm-earth',
    name: 'Warm Earth',
    tagline: 'Clay, oat & amber',
    category: 'Organic',
    description: 'Soft clay tones, oat-milk surfaces and welcoming serif display.',
    isPremium: false,
    tokens: {
      background: '#f6eee4',
      backgroundImage: 'radial-gradient(90% 60% at 100% 0%, #fbf1e3 0%, transparent 70%), radial-gradient(80% 50% at 0% 100%, #f0e0cd 0%, transparent 70%)',
      surface: '#fffbf5',
      border: '#e4d2bd',
      text: '#3a2a1e',
      muted: '#866f5b',
      primary: '#7c4a2d',
      primaryText: '#fff8ef',
      accent: '#c98a45',
      accentText: '#2a1807',
      chip: '#eedfcb',
      chipText: '#45301f',
      price: '#7c4a2d',
      headerTint: '#7c4a2d',
      radius: 16,
      borderWidth: 1,
      shadow: softShadow,
      fontDisplay: F.dmSerif,
      fontBody: F.dmSans,
      headingWeight: 400,
      headingTracking: '-0.01em',
      headingCase: 'normal',
    },
  },
  {
    id: 'nordic-cafe',
    name: 'Nordic Cafe',
    tagline: 'Hygge, simplified',
    category: 'Minimal',
    description: 'Cool fjord greys, snow-white cards and calm geometric sans type.',
    isPremium: false,
    tokens: {
      background: '#f4f6f8',
      backgroundImage: 'radial-gradient(90% 55% at 50% 0%, #ffffff 0%, #f4f6f8 60%, #e9eef3 100%)',
      surface: '#ffffff',
      border: '#dce2e8',
      text: '#1f2a37',
      muted: '#6b7785',
      primary: '#2b3a4a',
      primaryText: '#f8fafc',
      accent: '#6c8ead',
      accentText: '#ffffff',
      chip: '#e8edf2',
      chipText: '#25303d',
      price: '#2b3a4a',
      headerTint: '#2b3a4a',
      radius: 10,
      borderWidth: 1,
      shadow: noShadow,
      fontDisplay: F.outfit,
      fontBody: F.outfit,
      headingWeight: 500,
      headingTracking: '-0.02em',
      headingCase: 'normal',
    },
  },
  {
    id: 'premium-gold',
    name: 'Premium Gold',
    tagline: 'Members-only aura',
    category: 'Dark',
    description: 'Black-tie palette: matte black, burnished gold and spaced capitals.',
    isPremium: true,
    tokens: {
      background: '#12100e',
      backgroundImage: 'radial-gradient(70% 45% at 50% 0%, rgb(212 175 55 / 0.2) 0%, transparent 65%)',
      surface: '#1b1815',
      border: '#322b22',
      text: '#f4ede2',
      muted: '#b3a693',
      primary: '#d4af37',
      primaryText: '#14110d',
      accent: '#e5c76b',
      accentText: '#14110d',
      chip: '#26201a',
      chipText: '#ebd9a8',
      price: '#e5c76b',
      headerTint: '#0d0b09',
      radius: 2,
      borderWidth: 1,
      shadow: '0 24px 60px -28px rgb(0 0 0 / 0.85)',
      fontDisplay: F.cormorant,
      fontBody: F.outfit,
      headingWeight: 600,
      headingTracking: '0.045em',
      headingCase: 'uppercase',
      labelUppercase: true,
    },
  },
  {
    id: 'fresh-natural',
    name: 'Fresh & Natural',
    tagline: 'Cold-pressed & clean',
    category: 'Organic',
    description: 'Bright leaf green, dewy whites and soft pill-shaped surfaces.',
    isPremium: false,
    tokens: {
      background: '#f7fbf4',
      backgroundImage: 'radial-gradient(80% 50% at 100% 0%, #e6f5dc 0%, transparent 65%)',
      surface: '#ffffff',
      border: '#dcebd3',
      text: '#1e3123',
      muted: '#5f7a66',
      primary: '#4c8c4a',
      primaryText: '#f6fbf3',
      accent: '#7fa82e',
      accentText: '#ffffff',
      chip: '#e9f4e1',
      chipText: '#254029',
      price: '#3f7a40',
      headerTint: '#4c8c4a',
      radius: 20,
      borderWidth: 1,
      shadow: softShadow,
      fontDisplay: F.outfit,
      fontBody: F.outfit,
      headingWeight: 600,
      headingTracking: '-0.02em',
      headingCase: 'normal',
    },
  },
  {
    id: 'urban-street',
    name: 'Urban Street Cafe',
    tagline: 'Loud, late, alive',
    category: 'Bold',
    description: 'Asphalt black, acid-lime highlight and unapologetic grotesque type.',
    isPremium: true,
    tokens: {
      background: '#141414',
      backgroundImage: 'repeating-linear-gradient(-45deg, rgb(255 255 255 / 0.025) 0 2px, transparent 2px 12px)',
      surface: '#1c1c1c',
      border: '#2e2e2e',
      text: '#f5f5f5',
      muted: '#a3a3a3',
      primary: '#e7ff3a',
      primaryText: '#101010',
      accent: '#ff5c36',
      accentText: '#140600',
      chip: '#262626',
      chipText: '#e7ff3a',
      price: '#e7ff3a',
      headerTint: '#0e0e0e',
      radius: 6,
      borderWidth: 1,
      shadow: '0 14px 34px -18px rgb(0 0 0 / 0.9)',
      fontDisplay: F.space,
      fontBody: F.space,
      headingWeight: 700,
      headingTracking: '-0.03em',
      headingCase: 'uppercase',
      labelUppercase: true,
    },
  },
];

export const DEFAULT_THEME_ID = 'coffee-house';

export const THEME_CATEGORIES: Array<ThemeCategory | 'All'> = [
  'All',
  'Minimal',
  'Rustic',
  'Dark',
  'Elegant',
  'Playful',
  'Bold',
  'Organic',
];

const themeIndex = new Map(THEMES.map((theme) => [theme.id, theme]));

export function getTheme(id: string | null | undefined): CafeTheme {
  return (id && themeIndex.get(id)) || THEMES[1]!;
}

/**
 * Convert theme tokens into CSS custom properties.
 * Applied to a scoped wrapper such as `<div style={themeCssVars(theme)}>`.
 */
export function themeCssVars(theme: CafeTheme): Record<string, string> {
  const t = theme.tokens;
  return {
    '--cafe-bg': t.background,
    '--cafe-bg-image': t.backgroundImage ?? 'none',
    '--cafe-surface': t.surface,
    '--cafe-border': t.border,
    '--cafe-text': t.text,
    '--cafe-muted': t.muted,
    '--cafe-primary': t.primary,
    '--cafe-primary-text': t.primaryText,
    '--cafe-accent': t.accent,
    '--cafe-accent-text': t.accentText,
    '--cafe-chip': t.chip,
    '--cafe-chip-text': t.chipText,
    '--cafe-price': t.price,
    '--cafe-header-tint': t.headerTint,
    '--cafe-radius': `${t.radius}px`,
    '--cafe-border-width': `${t.borderWidth}px`,
    '--cafe-shadow': t.shadow,
    '--cafe-font-display': t.fontDisplay,
    '--cafe-font-body': t.fontBody,
    '--cafe-heading-weight': String(t.headingWeight),
    '--cafe-heading-tracking': t.headingTracking,
    '--cafe-heading-transform': t.headingCase === 'uppercase' ? 'uppercase' : 'none',
    '--cafe-heading-style': t.headingCase === 'italic' ? 'italic' : 'normal',
    '--cafe-label-transform': t.labelUppercase ? 'uppercase' : 'none',
    '--cafe-label-tracking': t.labelUppercase ? '0.1em' : '0em',
  };
}

/** Relative luminance (0–1) used to choose readable overlay text. */
export function luminance(hex: string): number {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function isDarkTheme(theme: CafeTheme): boolean {
  return luminance(theme.tokens.background) < 0.35;
}
