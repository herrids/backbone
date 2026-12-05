"use client";
import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function SizeSelector({
  sizes = ["XS", "S", "M", "L", "XL"],
  value,
  onValueChange,
  unavailable = [],
  name = "size",
}: {
  sizes?: readonly string[];
  value?: string;
  onValueChange?: (size: string) => void;
  unavailable?: readonly string[];
  name?: string;
}) {
  return (
    <fieldset className="size-selector">
      <legend>Größe{value && <span> · {value}</span>}</legend>
      <div>
        {sizes.map((size) => (
          <label
            key={size}
            className={cn(
              "size-option",
              value === size && "selected",
              unavailable.includes(size) && "unavailable",
            )}
          >
            <input
              type="radio"
              name={name}
              value={size}
              checked={value === size}
              disabled={unavailable.includes(size)}
              onChange={() => onValueChange?.(size)}
            />
            <span>{size}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function QuantitySelector({
  value,
  onValueChange,
  min = 1,
  max = 10,
  id = "quantity",
}: {
  value: number;
  onValueChange: (quantity: number) => void;
  min?: number;
  max?: number;
  id?: string;
}) {
  return (
    <div className="quantity-control" role="group" aria-label="Menge wählen">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Menge verringern"
        disabled={value <= min}
        onClick={() => onValueChange(Math.max(min, value - 1))}
      >
        <Minus size={15} />
      </Button>
      <output id={id} aria-live="polite" aria-label="Gewählte Menge">
        {value}
      </output>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Menge erhöhen"
        disabled={value >= max}
        onClick={() => onValueChange(Math.min(max, value + 1))}
      >
        <Plus size={15} />
      </Button>
    </div>
  );
}

export function ProductOptionsDemo() {
  const [size, setSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  return (
    <div className="product-options-demo">
      <SizeSelector value={size} onValueChange={setSize} unavailable={["XS"]} />
      <div className="option-bottom">
        <div>
          <Label htmlFor="demo-quantity">Anzahl</Label>
          <QuantitySelector
            id="demo-quantity"
            value={quantity}
            onValueChange={setQuantity}
          />
        </div>
        <Button disabled>
          <ShoppingBag size={16} />
          In den Warenkorb
        </Button>
      </div>
      <p className="demo-note">
        Interaktive Auswahl · Warenkorb als Designvorschau
      </p>
    </div>
  );
}
