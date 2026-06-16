export function normalizeImei(value: string): string {
  return value.replace(/\D/g, "");
}

export function formatImei(imei: string): string {
  if (imei.length !== 15) return imei;
  return `${imei.slice(0, 8)} ${imei.slice(8, 14)} ${imei.slice(14)}`;
}

export function isValidImeiFormat(imei: string): boolean {
  return /^\d{15}$/.test(imei);
}

export function passesLuhnCheck(imei: string): boolean {
  let sum = 0;

  for (let i = 0; i < imei.length; i++) {
    let digit = Number.parseInt(imei[imei.length - 1 - i] ?? "0", 10);

    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
  }

  return sum % 10 === 0;
}

export function validateImei(value: string) {
  const imei = normalizeImei(value);

  if (!imei) {
    return { valid: false, imei, error: "Enter an IMEI number." };
  }

  if (!isValidImeiFormat(imei)) {
    return {
      valid: false,
      imei,
      error: "IMEI must be exactly 15 digits.",
    };
  }

  if (!passesLuhnCheck(imei)) {
    return {
      valid: false,
      imei,
      error: "Check digit failed. The number may be mistyped.",
    };
  }

  return {
    valid: true,
    imei,
    tac: imei.slice(0, 8),
    serialNumber: imei.slice(8, 14),
    checkDigit: imei.slice(14),
  };
}
