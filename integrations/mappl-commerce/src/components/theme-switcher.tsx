"use client";

import { useId } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { setTheme, useTheme } from "@/components/theme-provider";

const options = [
  { value: "light", label: "Hell", icon: Sun },
  { value: "dark", label: "Dunkel", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export function ThemeSwitcher() {
  const theme = useTheme();
  const name = useId();

  return (
    <fieldset className="theme-switcher" role="radiogroup">
      <legend className="sr-only">Farbschema</legend>
      {options.map(({ value, label, icon: Icon }) => (
        <label className="theme-option" title={label} key={value}>
          <input
            type="radio"
            name={name}
            value={value}
            checked={theme === value}
            onChange={() => setTheme(value)}
          />
          <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
