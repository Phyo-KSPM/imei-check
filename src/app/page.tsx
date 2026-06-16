"use client";

import dynamic from "next/dynamic";

import BorderGlow from "@/components/border-glow/BorderGlow";
import { ImeiCheckForm } from "@/components/imei-check-form";

const SideRays = dynamic(() => import("@/components/side-rays/SideRays"), {
  ssr: false,
});

export default function Home() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black">
      <div className="pointer-events-none fixed inset-0 z-0">
        <SideRays
          speed={2.5}
          rayColor1="#EAB308"
          rayColor2="#96c8ff"
          intensity={2}
          spread={2}
          origin="top-right"
          tilt={0}
          saturation={1.5}
          blend={0.75}
          falloff={1.6}
          opacity={1.0}
        />
      </div>

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center gap-8 px-6">
        <header className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
            Device lookup
          </p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight text-zinc-50">
            Verify your{" "}
            <span className="font-mono text-violet-300">IMEI</span>
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-500">
            Enter a 15-digit number to check format and checksum.
          </p>
        </header>

        <BorderGlow
          edgeSensitivity={30}
          glowColor="220 70 70"
          backgroundColor="#0a0a0a"
          borderRadius={24}
          glowRadius={48}
          glowIntensity={1.0}
          coneSpread={25}
          animated
          colors={["#6366f1", "#8b5cf6", "#38bdf8"]}
          className="w-full shadow-2xl shadow-black/40"
        >
          <ImeiCheckForm />
        </BorderGlow>
      </div>
    </div>
  );
}
