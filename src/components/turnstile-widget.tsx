"use client";

import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useRef } from "react";

type TurnstileWidgetProps = {
  onSuccess: (token: string) => void;
  onExpire?: () => void;
  onError?: () => void;
};

export function TurnstileWidget({
  onSuccess,
  onExpire,
  onError,
}: TurnstileWidgetProps) {
  const turnstileRef = useRef<TurnstileInstance>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  if (!siteKey) {
    return (
      <p className="text-sm text-destructive">
        Turnstile site key is missing. Set{" "}
        <code className="font-mono text-xs">NEXT_PUBLIC_TURNSTILE_SITE_KEY</code>{" "}
        in <code className="font-mono text-xs">.env.local</code>.
      </p>
    );
  }

  return (
    <Turnstile
      ref={turnstileRef}
      siteKey={siteKey}
      onSuccess={onSuccess}
      onExpire={() => {
        turnstileRef.current?.reset();
        onExpire?.();
      }}
      onError={() => {
        turnstileRef.current?.reset();
        onError?.();
      }}
      options={{
        theme: "auto",
        size: "flexible",
      }}
    />
  );
}
