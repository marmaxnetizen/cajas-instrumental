import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

// Enlace para compartir (como el de un Google Drive): en la base solo se guarda el hash del token, nunca el token.
export interface ConfigAcceso {
  hash: string;
  version: number;
  creado_en?: string;
  creado_por?: string;
}

export const hashDeToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const nuevoToken = () => randomBytes(32).toString("base64url");

export function tokenCoincide(token: string, hashGuardado: string): boolean {
  const a = Buffer.from(hashDeToken(token));
  const b = Buffer.from(hashGuardado);
  return a.length === b.length && timingSafeEqual(a, b);
}
