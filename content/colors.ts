// cream is a color of its own in the CRM too since 09.12.2026 (the client's list: «Сливочные» apart from «Белые»)
export type ColorId = "red" | "white" | "cream" | "pink" | "yellow" | "purple" | "orange";
export type TulipType = "classic" | "double";

// Labels live in the dictionaries (content/dict); the order is the catalog's
export const COLOR_HEX: Record<ColorId, string> = {
  red: "#D03A47",
  white: "#F2F2F2",
  cream: "#F2E3B3",
  pink: "#F08CA8",
  yellow: "#F2C53D",
  purple: "#7B4FA3",
  orange: "#F08A3C",
};

export const COLOR_IDS = Object.keys(COLOR_HEX) as ColorId[];

// A flower's own colors (a two-tone variety has two): the same set as the stock lines
export type Shade = ColorId;
export const SHADE_HEX = COLOR_HEX;
export const SHADES = COLOR_IDS;
export const TULIP_TYPES: TulipType[] = ["classic", "double"];
