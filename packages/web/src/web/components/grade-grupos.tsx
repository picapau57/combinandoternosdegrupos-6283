import { GRUPOS, pad2 } from "../lib/bicho";

type Props = {
  marcados: number[];
  sorteados: number[];
  onToggle: (grupo: number) => void;
};

export function GradeGrupos({ marcados, sorteados, onToggle }: Props) {
  const setMarcados = new Set(marcados);
  const setSorteados = new Set(sorteados);

  return (
    <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 sm:gap-2.5 md:grid-cols-10">
      {GRUPOS.map(({ grupo, bicho, dezenas }) => {
        const on = setMarcados.has(grupo);
        const premiado = setSorteados.has(grupo);
        return (
          <button
            type="button"
            key={grupo}
            onClick={() => onToggle(grupo)}
            title={`Grupo ${pad2(grupo)} — ${bicho} (${dezenas})`}
            className={[
              "relative flex h-[62px] flex-col items-center justify-center rounded-xl border transition sm:h-[70px]",
              "select-none",
              on
                ? "border-lime/60 bg-lime text-[#10160a] shadow-[0_0_22px_-6px_#c6ff3d]"
                : "border-white/10 bg-slot text-paper hover:border-white/30 hover:bg-white/10",
            ].join(" ")}
          >
            {premiado && (
              <span className="absolute -top-1.5 -right-1.5 rounded-full bg-cyan px-1.5 text-[9px] font-bold text-[#04222b] shadow-[0_0_12px_0_#22e5ff]">
                ★
              </span>
            )}
            <span className="font-display text-xl leading-none tracking-wide tabnum sm:text-2xl">
              {pad2(grupo)}
            </span>
            <span
              className={[
                "mt-1 max-w-full truncate px-1 text-[9px] font-medium sm:text-[10px]",
                on ? "text-[#2c3a12]" : "text-muted",
              ].join(" ")}
            >
              {bicho}
            </span>
          </button>
        );
      })}
    </div>
  );
}
