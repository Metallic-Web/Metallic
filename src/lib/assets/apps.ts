import type { App } from "#lib/types.ts";

const apps: Omit<App, "id">[] = [
  {
    name: "Google",
    url: "https://www.google.com",
  },
  {
    name: "Youtube",
    url: "https://www.youtube.com",
  },
  {
    name: "Spotify",
    url: "https://open.spotify.com",
  },
  {
    name: "Discord",
    url: "https://discord.com/app",
  },
  {
    name: "TikTok",
    url: "https://www.tiktok.com",
  },
  {
    name: "ChatGPT",
    url: "https://chatgpt.com/",
  },
];

export default apps;
