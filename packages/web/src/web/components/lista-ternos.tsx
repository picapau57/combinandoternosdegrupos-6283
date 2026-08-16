import { acertos, pad2, SEPARADORES, type SeparadorKey, type Terno } from "../lib/bicho";

type Props = {
  ternos: Terno[];
  sorteados: number[];
  separador: SeparadorKey;
};

export function ListaTernos({ ternos, sorteados, separador }: Props) {
  const set = new Set(sorteados);
  const sep = SEPARADORES[separador].join;

  if (ternos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/15 bg-black/20 p-8 text-center text-sm text-muted">
        Marque pelo menos <strong className="text-paper">3 grupos</strong> na grade
        para gerar os ternos.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {ternos.map((t, i) => {
        const hits = acertos(t, sorteados);
        const border =
          hits === 3
            ? "border-gold premiado"
            : hits === 2
              ? "border-tangerine/80 shadow-[0_0_16px_-6px_#ff7a2f]"
              : hits === 1
                ? "border-cyan/40"
                : "border-white/10";
        return (
          <div
            key={`${t.join("-")}-${i}`}
            className={`relative rounded-xl border bg-slot/80 px-2 py-2.5 text-center ${border}`}
          >
            {hits === 3 && (
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-gold px-2 py-[1px] text-[9px] font-bold tracking-wide text-[#2b1d00]">
                PREMIADO
              </span>
            )}
            <div className="flex items-center justify-center gap-0.5 font-display text-lg tracking-wider tabnum sm:text-xl">
              {t.map((n, idx) => (
                <span key={`${n}-${idx}`} className="flex items-center">
                  <span
                    className={
                      set.has(n)
                        ? "rounded-md bg-cyan px-1.5 text-[#04222b] shadow-[0_0_14px_-2px_#22e5ff]"
                        : "px-1"
                    }
                  >
                    {pad2(n)}
                  </span>
                  {idx < 2 && <span className="text-muted">{sep === " " ? " " : sep}</span>}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
