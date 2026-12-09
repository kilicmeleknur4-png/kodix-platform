// app/lib/adminAuth.ts
// Eski import'lar bozulmasın diye duruyor; asıl iş app/lib/adminOturum.ts'de.
import { adminMi, adminSifresiDogruMu, oturumAc, oturumKapat } from "./adminOturum";

export { adminMi };

export async function girisYap(sifre: string) {
  if (!(await adminSifresiDogruMu(sifre))) return false;
  await oturumAc();
  return true;
}

export async function cikisYap() {
  await oturumKapat();
}