export const DEFAULT_ACCENT = "#0F766E";

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function clampChannel(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function normalizeHex(hex: string): string {
  const trimmed = hex.trim();
  const value = trimmed.startsWith("#") ? trimmed.slice(1) : trimmed;
  if (/^[0-9a-fA-F]{3}$/.test(value)) {
    return `#${value.split("").map((char) => `${char}${char}`).join("")}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(value)) return `#${value.toUpperCase()}`;
  return DEFAULT_ACCENT;
}

function hexToRgb(hex: string): Rgb {
  const normalized = normalizeHex(hex).slice(1);
  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((channel) => clampChannel(channel).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function mix(base: Rgb, target: Rgb, amount: number): Rgb {
  return {
    r: base.r + (target.r - base.r) * amount,
    g: base.g + (target.g - base.g) * amount,
    b: base.b + (target.b - base.b) * amount,
  };
}

function luminance({ r, g, b }: Rgb): number {
  const [red, green, blue] = [r, g, b].map((channel) => {
    const next = channel / 255;
    return next <= 0.03928 ? next / 12.92 : ((next + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function buildAccentVariables(accent: string): Record<string, string> {
  const normalized = normalizeHex(accent);
  const rgb = hexToRgb(normalized);
  const white = { r: 255, g: 255, b: 255 };
  const black = { r: 2, g: 6, b: 23 };

  return {
    "--accent": normalized,
    "--accent-rgb": `${rgb.r} ${rgb.g} ${rgb.b}`,
    "--accent-hover": rgbToHex(mix(rgb, black, 0.18)),
    "--accent-soft": `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`,
    "--accent-soft-strong": `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.17)`,
    "--accent-border": `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.34)`,
    "--accent-ring": `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.22)`,
    "--accent-contrast": luminance(rgb) > 0.48 ? "#0F172A" : "#FFFFFF",
    "--app-bg": rgbToHex(mix(rgb, white, 0.9)),
    "--grid-line": `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.18)`,
    "--chart-1": normalized,
    "--chart-2": rgbToHex(mix(rgb, white, 0.3)),
    "--chart-3": rgbToHex(mix(rgb, white, 0.52)),
    "--chart-4": rgbToHex(mix(rgb, black, 0.2)),
    "--chart-5": "#38BDF8",
    "--chart-6": "#F59E0B",
    "--chart-7": "#64748B",
    "--chart-8": "#A855F7",
  };
}

export function applyAccentVariables(root: HTMLElement, accent: string) {
  Object.entries(buildAccentVariables(accent)).forEach(([name, value]) => {
    root.style.setProperty(name, value);
  });
}
