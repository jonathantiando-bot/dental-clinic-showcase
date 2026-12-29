"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyAddressButton({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback discret
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-2 rounded-full border border-[#D8C9AE] bg-white px-4 py-2 text-xs font-semibold text-[#213A36] transition-colors hover:bg-[#F1EFE8]"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#567C72]" />
          Adresse copiée
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-[#B69A76]" />
          Copier l&apos;adresse
        </>
      )}
    </button>
  );
}
