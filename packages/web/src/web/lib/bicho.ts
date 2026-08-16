export type Terno = [number, number, number];

export const MAX_TERNOS = 60;

export const GRUPOS: { grupo: number; bicho: string; dezenas: string }[] = [
  { grupo: 1, bicho: "Avestruz", dezenas: "01-02-03-04" },
  { grupo: 2, bicho: "Águia", dezenas: "05-06-07-08" },
  { grupo: 3, bicho: "Burro", dezenas: "09-10-11-12" },
  { grupo: 4, bicho: "Borboleta", dezenas: "13-14-15-16" },
  { grupo: 5, bicho: "Cachorro", dezenas: "17-18-19-20" },
  { grupo: 6, bicho: "Cabra", dezenas: "21-22-23-24" },
  { grupo: 7, bicho: "Carneiro", dezenas: "25-26-27-28" },
  { grupo: 8, bicho: "Camelo", dezenas: "29-30-31-32" },
  { grupo: 9, bicho: "Cobra", dezenas: "33-34-35-36" },
  { grupo: 10, bicho: "Coelho", dezenas: "37-38-39-40" },
  { grupo: 11, bicho: "Cavalo", dezenas: "41-42-43-44" },
  { grupo: 12, bicho: "Elefante", dezenas: "45-46-47-48" },
  { grupo: 13, bicho: "Galo", dezenas: "49-50-51-52" },
  { grupo: 14, bicho: "Gato", dezenas: "53-54-55-56" },
  { grupo: 15, bicho: "Jacaré", dezenas: "57-58-59-60" },
  { grupo: 16, bicho: "Leão", dezenas: "61-62-63-64" },
  { grupo: 17, bicho: "Macaco", dezenas: "65-66-67-68" },
  { grupo: 18, bicho: "Porco", dezenas: "69-70-71-72" },
  { grupo: 19, bicho: "Pavão", dezenas: "73-74-75-76" },
  { grupo: 20, bicho: "Peru", dezenas: "77-78-79-80" },
  { grupo: 21, bicho: "Touro", dezenas: "81-82-83-84" },
  { grupo: 22, bicho: "Tigre", dezenas: "85-86-87-88" },
  { grupo: 23, bicho: "Urso", dezenas: "89-90-91-92" },
  { grupo: 24, bicho: "Veado", dezenas: "93-94-95-96" },
  { grupo: 25, bicho: "Vaca", dezenas: "97-98-99-00" },
];

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** RNG semeada (mulberry32) — mesma semente gera sempre o mesmo sorteio. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: T[], random: () => number): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}

export function totalCombinacoes(n: number): number {
  if (n < 3) return 0;
  return (n * (n - 1) * (n - 2)) / 6;
}

/**
 * Monta os ternos a partir dos grupos marcados.
 * - Combinações de 3 sem repetição.
 * - Se o total passar do limite, sorteia aleatoriamente até o limite.
 * - A ordem dos ternos e das dezenas dentro de cada terno vem embaralhada.
 */
export function gerarTernos(
  grupos: number[],
  limite: number,
  seed: number,
): Terno[] {
  const base = grupos.slice().sort((a, b) => a - b);
  if (base.length < 3) return [];
  const random = rng(seed);
  const total = totalCombinacoes(base.length);
  const alvo = Math.min(limite, total);

  let combos: Terno[] = [];

  if (total <= 20000) {
    for (let i = 0; i < base.length - 2; i++) {
      for (let j = i + 1; j < base.length - 1; j++) {
        for (let k = j + 1; k < base.length; k++) {
          combos.push([base[i] as number, base[j] as number, base[k] as number]);
        }
      }
    }
    combos = shuffle(combos, random).slice(0, alvo);
  } else {
    const vistos = new Set<string>();
    let guard = 0;
    while (combos.length < alvo && guard < alvo * 500) {
      guard++;
      const pick = shuffle(base, random).slice(0, 3).sort((a, b) => a - b);
      const key = pick.join("-");
      if (vistos.has(key)) continue;
      vistos.add(key);
      combos.push([pick[0] as number, pick[1] as number, pick[2] as number]);
    }
  }

  // embaralha a ordem interna de cada terno (sem sequência)
  return combos.map((t) => {
    const s = shuffle(t as unknown as number[], random);
    return [s[0] as number, s[1] as number, s[2] as number] as Terno;
  });
}

export const SEPARADORES = {
  "traco": { label: "05-12-23", join: "-" },
  "espaco": { label: "05 12 23", join: " " },
  "virgula": { label: "05,12,23", join: "," },
  "ponto": { label: "05.12.23", join: "." },
} as const;

export type SeparadorKey = keyof typeof SEPARADORES;

export function formatTerno(t: Terno, sep: SeparadorKey): string {
  return t.map(pad2).join(SEPARADORES[sep].join);
}

export function formatLista(ternos: Terno[], sep: SeparadorKey): string {
  return ternos.map((t) => formatTerno(t, sep)).join("\n");
}

/** Grupos sorteados válidos (1..25) informados no conferidor. */
export function parseResultado(entradas: string[]): number[] {
  const out: number[] = [];
  for (const e of entradas) {
    const n = Number.parseInt(e, 10);
    if (Number.isFinite(n) && n >= 1 && n <= 25) out.push(n);
  }
  return out;
}

export function acertos(t: Terno, sorteados: number[]): number {
  const set = new Set(sorteados);
  return t.filter((n) => set.has(n)).length;
}
