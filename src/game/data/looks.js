// Gender-neutral character looks. Players pick a preset, then tweak hair and clothing.
export const DEFAULT_LOOK = {
  skin: '#c68a5c',
  hair: '#2b1b17',
  hairStyle: 'short',
  top: 'hoodie',
  topColor: '#0ea5e9',
  bottomColor: '#1f2937',
};

export const LOOK_PRESETS = [
  {
    id: 'alex',
    label: 'Alex',
    subtitle: 'Casual',
    look: { skin: '#f1c7a5', hair: '#3b2a20', hairStyle: 'side', top: 'hoodie', topColor: '#0ea5e9', bottomColor: '#1f2937' },
  },
  {
    id: 'sam',
    label: 'Sam',
    subtitle: 'Smart casual',
    look: { skin: '#c68a5c', hair: '#1b1412', hairStyle: 'short', top: 'blazer', topColor: '#334155', bottomColor: '#111827' },
  },
  {
    id: 'riya',
    label: 'Riya',
    subtitle: 'Creative',
    look: { skin: '#8d5524', hair: '#120c0a', hairStyle: 'long', top: 'shirt', topColor: '#f472b6', bottomColor: '#1e293b' },
  },
  {
    id: 'jordan',
    label: 'Jordan',
    subtitle: 'Relaxed',
    look: { skin: '#e0ac69', hair: '#6b4423', hairStyle: 'bun', top: 'shirt', topColor: '#fbbf24', bottomColor: '#374151' },
  },
];

export const HAIR_STYLES = [
  { id: 'short', label: 'Short' },
  { id: 'side', label: 'Side part' },
  { id: 'long', label: 'Long' },
  { id: 'bun', label: 'Bun' },
];

export const TOP_TYPES = [
  { id: 'hoodie', label: 'Hoodie' },
  { id: 'shirt', label: 'Shirt' },
  { id: 'blazer', label: 'Blazer' },
  { id: 'polo', label: 'Polo' },
];

export const TOP_COLORS = ['#0ea5e9', '#334155', '#f472b6', '#fbbf24', '#22c55e', '#a78bfa'];
