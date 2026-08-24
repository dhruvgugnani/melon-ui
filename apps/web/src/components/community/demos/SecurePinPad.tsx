"use client";

import React, { useState } from "react";
import { SecurePinPad as SecurePinPadBase } from "../../../../../../registry/components/secure-pin-pad";

export function SecurePinPad() {
  const [key, setKey] = useState(0);

  const handleComplete = async (pin: string) => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Accept "1234" or "0000" as valid for demo purposes
    const isValid = pin === "1234" || pin === "0000";

    // Auto reset the component after a success/failure so they can try again
    setTimeout(() => {
      setKey((prev) => prev + 1);
    }, 2000);

    return isValid;
  };

  return (
    <div className="flex flex-col items-center justify-center w-full min-h-[500px] bg-[#050505] p-8 overflow-hidden rounded-xl">
      <SecurePinPadBase
        key={key}
        onComplete={handleComplete}
        title="SECURE ACCESS"
        subtitle="PIN IS 1234"
        theme="dark"
      />
    </div>
  );
}
