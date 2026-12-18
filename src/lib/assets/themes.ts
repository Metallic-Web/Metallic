const themes = [
  { name: "Metallic" },
  { name: "Space" },
  { name: "Lime" },
  { name: "Sunset" },
  { name: "Catppuccin Mocha" },
  { name: "Catppuccin Macchiato" },
  { name: "Catppuccin Frappé" },
  { name: "Catppuccin Latte" },
] as const;

export type ThemeName = (typeof themes)[number]["name"];

export default themes;
