"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { useState } from "react";

import { TurnstileWidget } from "@/components/turnstile-widget";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatImei, normalizeImei } from "@/lib/imei";

type CheckResult = {
  valid: boolean;
  imei: string;
  tac?: string;
  serialNumber?: string;
  checkDigit?: string;
  error?: string;
};

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-white/10 py-3 last:border-0">
      <dt className="text-base text-zinc-400">{label}</dt>
      <dd className="font-mono text-base tabular-nums text-zinc-100">{value}</dd>
    </div>
  );
}

export function ImeiCheckForm() {
  const [imei, setImei] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleImeiChange = (value: string) => {
    setImei(normalizeImei(value).slice(0, 15));
    setResult(null);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setResult(null);

    if (!turnstileToken) {
      setError("Complete the verification challenge before submitting.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/check-imei", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imei, turnstileToken }),
      });

      const data = (await response.json()) as CheckResult & {
        message?: string;
      };

      if (!response.ok) {
        setError(data.message ?? data.error ?? "Request failed.");
        setTurnstileToken(null);
        return;
      }

      setResult(data);
    } catch {
      setError("Could not reach the server. Try again in a moment.");
      setTurnstileToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col">
      <div className="space-y-6 px-8 py-8">
        <div className="space-y-2.5">
          <Label htmlFor="imei" className="text-base text-zinc-300">
            IMEI
          </Label>
          <Input
            id="imei"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            placeholder="356938035643809"
            className="h-12 border-white/10 bg-white/5 px-4 font-mono text-base tracking-wide text-zinc-50 placeholder:text-zinc-600"
            value={imei}
            onChange={(event) => handleImeiChange(event.target.value)}
            maxLength={15}
            aria-invalid={Boolean(error && !result)}
          />
          <p className="text-sm text-zinc-500">
            15 digits. On most phones, dial{" "}
            <span className="font-mono text-zinc-400">*#06#</span>.
          </p>
        </div>

        <div className="space-y-2.5">
          <Label className="text-base text-zinc-300">Verification</Label>
          <TurnstileWidget
            onSuccess={setTurnstileToken}
            onExpire={() => setTurnstileToken(null)}
            onError={() => {
              setTurnstileToken(null);
              setError("Verification widget failed to load.");
            }}
          />
        </div>

        {error ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {result?.valid ? (
          <div className="rounded-xl border border-white/10 bg-white/5 px-5 py-2">
            <dl>
              <ResultRow label="IMEI" value={formatImei(result.imei)} />
              <ResultRow label="TAC" value={result.tac ?? ""} />
              <ResultRow label="Serial" value={result.serialNumber ?? ""} />
              <ResultRow label="Check digit" value={result.checkDigit ?? ""} />
            </dl>
          </div>
        ) : null}

        {result && !result.valid ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertDescription>{result.error}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      <div className="border-t border-white/10 px-8 py-6">
        <Button
          type="submit"
          className="h-12 w-full text-base"
          size="lg"
          disabled={isLoading || imei.length !== 15 || !turnstileToken}
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" />
              Checking
            </>
          ) : (
            "Check"
          )}
        </Button>
      </div>
    </form>
  );
}
