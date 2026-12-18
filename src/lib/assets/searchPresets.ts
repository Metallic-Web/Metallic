import searchEngines from "chemicaljs/searchEngines";

export interface SearchPreset {
  name: string;
  url: string;
  icon: string;
}

const searchPresets: SearchPreset[] = [
  {
    name: "Google",
    url: searchEngines.google,
    icon: "/assets/searchEngines/google.ico",
  },
  {
    name: "DuckDuckGo",
    url: searchEngines.duckduckgo,
    icon: "/assets/searchEngines/duckduckgo.ico",
  },
  {
    name: "Bing",
    url: searchEngines.bing,
    icon: "/assets/searchEngines/bing.ico",
  },
  {
    name: "Brave",
    url: searchEngines.brave,
    icon: "/assets/searchEngines/brave.png",
  },
  {
    name: "Yahoo",
    url: searchEngines.yahoo,
    icon: "/assets/searchEngines/yahoo.ico",
  },
];

export default searchPresets;
