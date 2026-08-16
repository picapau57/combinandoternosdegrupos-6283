import { useEffect, useMemo, useState } from "react";
import { GradeGrupos } from "../components/grade-grupos";
import { ListaTernos } from "../components/lista-ternos";
import { Conferidor } from "../components/conferidor";
import {
  acertos,
  gerarTernos,
  MAX_TERNOS,
  parseResultado,
  SEPARADORES,
  totalCombinacoes,
  type SeparadorKey,
} from "../lib/bicho";
import { copiarTernos, salvarPdf, salvarTxt } from "../lib/exportar";

const STORAGE_KEY = "ternos-grupos-v1";

type Estado = {
  marcados: number[];
  limite: number;
  seed: number;
  separador: SeparadorKey;
  resultado: string[];
};

const inicial: Estado = {
  marcados: [],
  limite: MAX_TERNOS,
  seed: 20260814,
  separador: "traco",
  resultado: ["", "", "", "", ""],
};

function carregar(): Estado {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return inicial;
    const parsed = JSON.parse(raw) as Partial<Estado>;
    return {
      marcados: Array.isArray(parsed.marcados) ? parsed.marcados : [],
      limite:
        typeof parsed.limite === "number" && parsed.limite >= 1 && parsed.limite <= MAX_TERNOS
          ? parsed.limite
          : MAX_TERNOS,
      seed: typeof parsed.seed === "number" ? parsed.seed : inicial.seed,
      separador:
        parsed.separador && parsed.separador in SEPARADORES ? parsed.separador : "traco",
      resultado:
        Array.isArray(parsed.resultado) && parsed.resultado.length === 5
          ? parsed.resultado
          : ["", "", "", "", ""],
    };
  } catch {
    return inicial;
  }
}

function Index() {
  const [estado, setEstado] = useState<Estado>(inicial);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    setEstado(carregar());
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch {
      /* ignora */
    }
  }, [estado]);

  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(""), 2600);
    return () => clearTimeout(id);
  }, [aviso]);

  const { marcados, limite, seed, separador, resultado } = estado;

  const ternos = useMemo(
    () => gerarTernos(marcados, limite, seed),
    [marcados, limite, seed],
  );
  const sorteados = useMemo(() => parseResultado(resultado), [resultado]);
  const combinacoes = totalCombinacoes(marcados.length);

  const resumo = useMemo(() => {
    let tres = 0;
    let dois = 0;
    let um = 0;
    if (sorteados.length > 0) {
      for (const t of ternos) {
        const h = acertos(t, sorteados);
        if (h === 3) tres++;
        else if (h === 2) dois++;
        else if (h === 1) um++;
      }
    }
    return { tres, dois, um };
  }, [ternos, sorteados]);

  const toggle = (grupo: number) =>
    setEstado((s) => ({
      ...s,
      marcados: s.marcados.includes(grupo)
        ? s.marcados.filter((g) => g !== grupo)
        : [...s.marcados, grupo].sort((a, b) => a - b),
    }));

  const gerarTodos = () =>
    setEstado((s) => ({
      ...s,
      marcados: Array.from({ length: 25 }, (_, i) => i + 1),
      seed: Math.floor(Math.random() * 2 ** 31),
    }));

  const embaralhar = () =>
    setEstado((s) => ({ ...s, seed: Math.floor(Math.random() * 2 ** 31) }));

  const limparTudo = () => setEstado({ ...inicial, seed: Math.floor(Math.random() * 2 ** 31) });

  const limparResultado = () =>
    setEstado((s) => ({ ...s, resultado: ["", "", "", "", ""] }));

  const setResultado = (index: number, valor: string) =>
    setEstado((s) => {
      const r = s.resultado.slice();
      r[index] = valor;
      return { ...s, resultado: r };
    });

  const semTernos = ternos.length === 0;

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 pt-6 pb-24 sm:px-6">
      <header className="rise mb-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl leading-none tracking-wide sm:text-5xl">
              <span className="text-lime">TERNOS</span>{" "}
              <span className="text-paper">DE</span>{" "}
              <span className="text-magenta">GRUPOS</span>
            </h1>
            <p className="mt-2 text-xs text-muted sm:text-sm">
              Marque os grupos de 01 a 25, gere até {MAX_TERNOS} ternos e confira o
              resultado dos 5 prêmios.
            </p>
          </div>
          <div className="flex gap-2 text-center">
            <div className="rounded-xl border border-white/10 bg-panel px-3 py-2">
              <div className="font-display text-2xl leading-none text-lime tabnum">
                {marcados.length}
              </div>
              <div className="text-[10px] text-muted">grupos</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-panel px-3 py-2">
              <div className="font-display text-2xl leading-none text-cyan tabnum">
                {ternos.length}
              </div>
              <div className="text-[10px] text-muted">ternos</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-panel px-3 py-2">
              <div className="font-display text-2xl leading-none text-gold tabnum">
                {combinacoes}
              </div>
              <div className="text-[10px] text-muted">possíveis</div>
            </div>
          </div>
        </div>
      </header>

      <section className="panel rise mb-4 p-4 sm:p-5" style={{ animationDelay: "60ms" }}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg tracking-wide text-paper sm:text-xl">
            GRADE DE GRUPOS
          </h2>
          <span className="text-[11px] text-muted">toque para marcar / desmarcar</span>
        </div>

        <GradeGrupos marcados={marcados} sorteados={sorteados} onToggle={toggle} />

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" onClick={gerarTodos} className="btn btn-lime">
            Gerar 25 grupos embaralhados
          </button>
          <button
            type="button"
            onClick={embaralhar}
            disabled={semTernos}
            className="btn btn-cyan"
          >
            Embaralhar ternos
          </button>
          <button type="button" onClick={limparTudo} className="btn btn-magenta">
            Limpar tudo
          </button>

          <label className="ml-auto flex items-center gap-2 text-xs text-muted">
            Máx. de ternos
            <input
              type="number"
              min={1}
              max={MAX_TERNOS}
              value={limite}
              onChange={(e) => {
                const v = Number.parseInt(e.target.value, 10);
                setEstado((s) => ({
                  ...s,
                  limite: Number.isFinite(v) ? Math.min(MAX_TERNOS, Math.max(1, v)) : MAX_TERNOS,
                }));
              }}
              className="w-16 rounded-lg border border-white/15 bg-slot px-2 py-1.5 text-center font-semibold text-paper tabnum outline-none focus:border-lime/60"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-muted">
            Formato
            <select
              value={separador}
              onChange={(e) =>
                setEstado((s) => ({ ...s, separador: e.target.value as SeparadorKey }))
              }
              className="rounded-lg border border-white/15 bg-slot px-2 py-1.5 font-semibold text-paper outline-none focus:border-lime/60"
            >
              {Object.entries(SEPARADORES).map(([key, cfg]) => (
                <option key={key} value={key} className="bg-panel">
                  {cfg.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {combinacoes > limite && (
          <p className="mt-3 text-[11px] text-gold">
            {combinacoes} combinações possíveis — sorteando {limite} ternos aleatórios. Use
            “Embaralhar ternos” para um novo sorteio.
          </p>
        )}
      </section>

      <section className="panel rise mb-4 p-4 sm:p-5" style={{ animationDelay: "120ms" }}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg tracking-wide text-cyan sm:text-xl">
            CONFERIDOR
          </h2>
          <span className="text-[11px] text-muted">digite o grupo (01 a 25) de cada prêmio</span>
        </div>
        <Conferidor
          entradas={resultado}
          sorteados={sorteados}
          resumo={resumo}
          onChange={setResultado}
          onLimpar={limparResultado}
        />
      </section>

      <section className="panel rise p-4 sm:p-5" style={{ animationDelay: "180ms" }}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg tracking-wide text-lime sm:text-xl">
            MEUS TERNOS
          </h2>
          <span className="text-[11px] text-muted">
            {ternos.length > 0 ? `${ternos.length} jogos prontos` : "nenhum jogo ainda"}
          </span>
          <div className="ml-auto flex flex-wrap gap-2">
            <button
              type="button"
              disabled={semTernos}
              onClick={() => {
                void copiarTernos(ternos, separador).then((ok) =>
                  setAviso(ok ? "Ternos copiados!" : "Não foi possível copiar"),
                );
              }}
              className="btn btn-ghost"
            >
              Copiar
            </button>
            <button
              type="button"
              disabled={semTernos}
              onClick={() => {
                salvarTxt(ternos, separador);
                setAviso("Arquivo TXT salvo");
              }}
              className="btn btn-cyan"
            >
              Salvar TXT
            </button>
            <button
              type="button"
              disabled={semTernos}
              onClick={() => {
                void salvarPdf(ternos, separador).then(() => setAviso("PDF salvo"));
              }}
              className="btn btn-gold"
            >
              Salvar PDF
            </button>
          </div>
        </div>

        <ListaTernos ternos={ternos} sorteados={sorteados} separador={separador} />
      </section>

      {aviso && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-lime/50 bg-panel px-4 py-2.5 text-sm font-semibold text-lime shadow-[0_10px_40px_-12px_#000]">
          {aviso}
        </div>
      )}
    </div>
  );
}

export default Index;
