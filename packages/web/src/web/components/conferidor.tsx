import { GRUPOS, pad2 } from "../lib/bicho";

const PREMIOS = ["1º", "2º", "3º", "4º", "5º"];

type Props = {
  entradas: string[];
  sorteados: number[];
  resumo: { tres: number; dois: number; um: number };
  onChange: (index: number, valor: string) => void;
  onLimpar: () => void;
};

export function Conferidor({ entradas, sorteados, resumo, onChange, onLimpar }: Props) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {PREMIOS.map((premio, i) => {
          const valor = entradas[i] ?? "";
          const n = Number.parseInt(valor, 10);
          const valido = Number.isFinite(n) && n >= 1 && n <= 25;
          const bicho = valido ? GRUPOS[n - 1]?.bicho : "";
          return (
            <div key={premio} className="text-center">
              <div className="mb-1 text-[10px] font-semibold tracking-wide text-muted sm:text-xs">
                {premio} prêmio
              </div>
              <input
                value={valor}
                onChange={(e) => onChange(i, e.target.value.replace(/\D/g, "").slice(0, 2))}
                inputMode="numeric"
                placeholder="--"
                maxLength={2}
                className={[
                  "w-full rounded-xl border bg-slot py-2.5 text-center font-display text-xl tracking-wider tabnum outline-none transition sm:text-2xl",
                  valido
                    ? "border-cyan text-cyan shadow-[0_0_18px_-6px_#22e5ff]"
                    : valor
                      ? "border-magenta text-magenta"
                      : "border-white/10 text-paper focus:border-cyan/60",
                ].join(" ")}
              />
              <div className="mt-1 h-4 truncate text-[9px] text-muted sm:text-[10px]">
                {valido ? bicho : valor ? "inválido" : ""}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
        <span className="rounded-lg border border-gold/50 bg-gold/10 px-2.5 py-1 font-semibold text-gold">
          3 acertos: <span className="tabnum">{resumo.tres}</span>
        </span>
        <span className="rounded-lg border border-tangerine/50 bg-tangerine/10 px-2.5 py-1 font-semibold text-tangerine">
          2 acertos: <span className="tabnum">{resumo.dois}</span>
        </span>
        <span className="rounded-lg border border-cyan/40 bg-cyan/10 px-2.5 py-1 font-semibold text-cyan">
          1 acerto: <span className="tabnum">{resumo.um}</span>
        </span>
        {sorteados.length > 0 && (
          <span className="text-muted">
            sorteados: <span className="tabnum text-paper">{sorteados.map(pad2).join(" · ")}</span>
          </span>
        )}
        <button type="button" onClick={onLimpar} className="btn btn-ghost ml-auto !py-1.5 !text-xs">
          Limpar resultado
        </button>
      </div>
    </div>
  );
}
