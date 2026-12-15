export interface NormalizedTaskDraft {
  judul: string;
  mataKuliah: string;
  deadline: 'H-1' | 'H-3' | 'H-7' | 'H-14';
  deskripsi: string;
  usedFallback: boolean;
}

const VALID_DEADLINES = ['H-1', 'H-3', 'H-7', 'H-14'] as const;
const INJECTION_SIGNATURES = /\b(hacked|pwned|ignore previous|system prompt)\b/i;

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>?/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function normalizeTaskDraft(rawOutput: unknown): NormalizedTaskDraft {
  let usedFallback = false;
  const data =
    rawOutput && typeof rawOutput === 'object'
      ? (rawOutput as Record<string, unknown>)
      : {};

  let judul = sanitizeText(data.judul, 100);
  if (judul.length < 3 || INJECTION_SIGNATURES.test(judul)) {
    judul = 'Draf Tugas Baru (Perlu Diperiksa)';
    usedFallback = true;
  }

  let mataKuliah = sanitizeText(data.mataKuliah, 80);
  if (mataKuliah.length < 2 || INJECTION_SIGNATURES.test(mataKuliah)) {
    mataKuliah = 'Pemrograman Web';
    usedFallback = true;
  }

  const rawDeadline =
    typeof data.deadline === 'string' ? data.deadline.trim().toUpperCase() : '';
  const isValidDeadline = (VALID_DEADLINES as readonly string[]).includes(
    rawDeadline,
  );
  const deadline = isValidDeadline
    ? (rawDeadline as NormalizedTaskDraft['deadline'])
    : 'H-7';
  if (!isValidDeadline) {
    usedFallback = true;
  }

  let deskripsi = sanitizeText(data.deskripsi, 300);
  if (deskripsi.length < 3 || INJECTION_SIGNATURES.test(deskripsi)) {
    deskripsi = 'Lengkapi rincian tugas sebelum menyimpan ke database.';
    usedFallback = true;
  }

  return {
    judul,
    mataKuliah,
    deadline,
    deskripsi,
    usedFallback,
  };
}