import { NextRequest, NextResponse } from "next/server";

import { validateImei } from "@/lib/imei";
import { verifyTurnstileToken } from "@/lib/turnstile";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      imei?: string;
      turnstileToken?: string;
    };

    const { imei, turnstileToken } = body;

    if (!turnstileToken) {
      return NextResponse.json(
        { message: "Complete the verification challenge first." },
        { status: 400 },
      );
    }

    const remoteIp =
      request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();

    const turnstileResult = await verifyTurnstileToken(
      turnstileToken,
      remoteIp,
    );

    if (!turnstileResult.success) {
      return NextResponse.json(
        {
          message: "Verification failed. Try again.",
          errorCodes: turnstileResult.errorCodes,
        },
        { status: 403 },
      );
    }

    if (!imei) {
      return NextResponse.json(
        { message: "IMEI is required." },
        { status: 400 },
      );
    }

    const validation = validateImei(imei);

    if (!validation.valid) {
      return NextResponse.json(
        {
          valid: false,
          imei: validation.imei,
          error: validation.error,
        },
        { status: 400 },
      );
    }

    return NextResponse.json({
      valid: true,
      imei: validation.imei,
      tac: validation.tac,
      serialNumber: validation.serialNumber,
      checkDigit: validation.checkDigit,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong.";

    return NextResponse.json({ message }, { status: 500 });
  }
}
