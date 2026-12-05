/** Semantic tokens consumed by a site's own templates and components. */
export const colorKeys = ["background", "surface", "text", "muted", "accent", "onAccent"] as const;
export type ColorKey = typeof colorKeys[number];

export interface DesignSystem {
  id: string;
  name: string;
  colors: Record<ColorKey, string>;
  typography: { heading: string; body: string };
  radius: number;
  spacing: number;
}

export interface SiteConfig {
  id: string;
  name: string;
  designSystemId: string;
  modules: Readonly<Record<string, boolean>>;
}

export interface SiteContent {
  heading: string;
  description: string;
  actionLabel: string;
}

export interface SiteModule<Backend> {
  id: string;
  label: string;
  backend: Backend;
}

export function enabledModules<Backend>(
  site: SiteConfig,
  available: readonly SiteModule<Backend>[],
): SiteModule<Backend>[] {
  return available.filter(({ id }) =>
    Object.hasOwn(site.modules, id) && site.modules[id] === true,
  );
}

export function resolveDesignSystem(
  site: SiteConfig,
  systems: readonly DesignSystem[],
): DesignSystem {
  const match = systems.find(({ id }) => id === site.designSystemId);
  if (!match) throw new Error(`Designsystem "${site.designSystemId}" fehlt für "${site.name}".`);
  return match;
}

export function designVariables(system: DesignSystem): Record<`--site-${string}`, string> {
  const variables: Record<`--site-${string}`, string> = {};
  for (const key of colorKeys) {
    const color = system.colors[key];
    if (!/^#[a-f\d]{6}$/i.test(color)) throw new Error(`Ungültiger Farbwert für "${key}".`);
    const token = key === "onAccent" ? "on-accent" : key;
    variables[`--site-${token}`] = color;
  }

  for (const key of ["heading", "body"] as const) {
    const family = system.typography[key];
    if (!/^[\p{L}\p{N} ,"'_-]+$/u.test(family) || family.trim().length === 0) {
      throw new Error(`Ungültige Schriftfamilie für "${key}".`);
    }
    variables[`--site-font-${key}`] = family;
  }

  for (const [key, min, max] of [["radius", 0, 40], ["spacing", 4, 24]] as const) {
    const value = system[key];
    if (!Number.isInteger(value) || value < min || value > max) {
      throw new Error(`"${key}" muss zwischen ${min} und ${max} liegen.`);
    }
    variables[`--site-${key}`] = `${value}px`;
  }
  return variables;
}
