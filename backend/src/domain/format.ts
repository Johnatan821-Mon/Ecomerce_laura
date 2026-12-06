/** Igual que `frontend/src/utils/format.ts`: compara sin tildes ni mayúsculas. */
export const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
