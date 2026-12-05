"use client";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

export function FormDemo() {
  const id = useId();
  const [checked, setChecked] = useState(false);
  return (
    <div className="form-demo">
      <div className="form-row">
        <div className="field">
          <Label htmlFor={`${id}-name`}>Vorname</Label>
          <Input
            id={`${id}-name`}
            autoComplete="given-name"
            placeholder="Dein Vorname"
          />
          <p>So dürfen wir dich nennen.</p>
        </div>
        <div className="field">
          <Label htmlFor={`${id}-mail`}>E-Mail-Adresse</Label>
          <Input
            id={`${id}-mail`}
            type="email"
            autoComplete="email"
            placeholder="du@beispiel.de"
          />
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <Label htmlFor={`${id}-select`}>Was interessiert dich?</Label>
          <Select
            defaultValue="verein"
            items={{
              verein: "Mitgliedschaft im Verein",
              merch: "Merchandise",
              streuobst: "Streuobst & Apfelwein",
            }}
          >
            <SelectTrigger id={`${id}-select`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="verein">Mitgliedschaft im Verein</SelectItem>
              <SelectItem value="merch">Merchandise</SelectItem>
              <SelectItem value="streuobst">Streuobst & Apfelwein</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="field">
          <Label htmlFor={`${id}-error`}>E-Mail · Fehlerzustand</Label>
          <Input
            id={`${id}-error`}
            type="email"
            defaultValue="hallo@"
            aria-invalid="true"
            aria-describedby={`${id}-error-help`}
          />
          <p id={`${id}-error-help`} className="field-error">
            Bitte gib eine vollständige E-Mail-Adresse ein.
          </p>
        </div>
      </div>
      <div className="checkbox-row">
        <Checkbox
          id={`${id}-consent`}
          checked={checked}
          onCheckedChange={(value) => setChecked(value === true)}
        />
        <Label htmlFor={`${id}-consent`}>
          Ich möchte Neuigkeiten von der Streuobstwiese erhalten.
        </Label>
      </div>
      <p className="demo-note">
        Formularvorschau · Deine Eingaben werden nicht gespeichert.
      </p>
    </div>
  );
}
