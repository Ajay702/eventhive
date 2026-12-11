"use client";

import { Printer } from "lucide-react";
import { buttonClass } from "./ui";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={buttonClass({ variant: "secondary" })}
    >
      <Printer aria-hidden /> Print / Save as PDF
    </button>
  );
}
