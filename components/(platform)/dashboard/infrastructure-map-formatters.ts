const WORLD_MAP_COUNTRY_ALIASES: Record<string, string> = {
  "united states": "united states of america",
  "usa": "united states of america",
  "czech republic": "czechia",
  "south korea": "south korea",
  "north korea": "north korea",
};

export function normalizeWorldMapCountryName(country: string): string {
  const normalized = country.trim().toLocaleLowerCase("en");
  return WORLD_MAP_COUNTRY_ALIASES[normalized] ?? normalized;
}
