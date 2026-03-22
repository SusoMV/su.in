import { Input } from "@/components/ui/input";
import { formatCurrency, parseCurrencyInput } from "@/lib/format";
import { useState, useEffect } from "react";

interface Props {
  value: number;
  onChange: (n: number) => void;
}

export default function CurrencyInput({ value, onChange }: Props) {
  const [raw, setRaw] = useState<string>(value ? formatCurrency(value) : "");

  useEffect(() => {
    setRaw(value ? formatCurrency(value) : "");
  }, [value]);

  return (
    <Input
      value={raw}
      inputMode="decimal"
      onChange={(e) => setRaw(e.target.value)}
      onBlur={() => {
        const n = parseCurrencyInput(raw);
        onChange(n);
        setRaw(n ? formatCurrency(n) : "");
      }}
      placeholder="0,00 €"
    />
  );
}
