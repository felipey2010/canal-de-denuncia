import "server-only";

import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function generateAccessPassword() {
  return randomBytes(6).toString("hex").slice(0, 8).toUpperCase();
}

export function hashSecret(secret: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(secret, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifySecret(secret: string, storedValue: string) {
  const [algorithm, salt, storedHash] = storedValue.split("$");

  if (algorithm !== "scrypt" || !salt || !storedHash) {
    return false;
  }

  const calculatedHash = scryptSync(secret, salt, 64);
  const storedBuffer = Buffer.from(storedHash, "hex");

  return calculatedHash.length === storedBuffer.length && timingSafeEqual(calculatedHash, storedBuffer);
}
