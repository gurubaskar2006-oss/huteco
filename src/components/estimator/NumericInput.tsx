"use client";

import { useState, useEffect } from "react";

interface NumericInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  allowDecimal?: boolean;
  placeholder?: string;
  className?: string;
}

/**
 * Controlled numeric input that allows clearing and typing multi-digit numbers
 * naturally without snapping back to defaults mid-keystroke.
 */
export function NumericInput({
  value,
  onChange,
  min = 0,
  max,
  allowDecimal = false,
  placeholder,
  className = "",
}: NumericInputProps) {
  const [text, setText] = useState<string>(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setText(String(value));
    }
  }, [value, focused]);

  const handleChange = (raw: string) => {
    const pattern = allowDecimal ? /^\d*\.?\d*$/ : /^\d*$/;
    if (!pattern.test(raw)) return;

    setText(raw);

    if (raw === "" || raw === ".") {
      return;
    }

    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      const clamped = max !== undefined ? Math.min(max, parsed) : parsed;
      onChange(clamped);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    if (text === "" || text === ".") {
      const fallback = Math.max(min, 0);
      setText(String(fallback));
      onChange(fallback);
      return;
    }
    let parsed = Number(text);
    if (Number.isNaN(parsed)) parsed = min;
    if (parsed < min) parsed = min;
    if (max !== undefined && parsed > max) parsed = max;
    setText(String(parsed));
    onChange(parsed);
  };

  return (
    <input
      type="text"
      inputMode={allowDecimal ? "decimal" : "numeric"}
      value={text}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      onChange={(e) => handleChange(e.target.value)}
      className={className}
    />
  );
}
