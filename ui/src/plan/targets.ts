import type { ConfigSummary } from "../api";
import { t as translate } from "../i18n";
import type { TFunction } from "i18next";
import type { TargetChoice } from "./TracePanel";

/** Every target of the config, in config order; AI targets are marked. */
export function targetChoices(cfg: ConfigSummary | null, t: TFunction = translate): TargetChoice[] {
  return cfg ? cfg.targets.map((x) => ({ name: x.name, stage: x.ai ? t("stage_ai") : "" })) : [];
}

/** The ids of the sources the files under `roots` came from (a root matches
 * a source's local or server root); `null` when a root is missing or
 * unknown (older plans): then nothing can be ruled out. */
export function sourceIdsOf(cfg: ConfigSummary | null, roots: (string | null | undefined)[]): string[] | null {
  if (!cfg || roots.length === 0) return null;
  const trim = (p: string) => p.replace(/\/+$/, "");
  const ids = new Set<string>();
  for (const r of roots) {
    if (!r) return null;
    const s = cfg.sources.find(
      (x) => (x.root && trim(x.root) === trim(r)) || (x.server_path && trim(x.server_path) === trim(r)),
    );
    if (!s) return null;
    ids.add(s.id);
  }
  return [...ids];
}

/** The targets a file from one of `ids` can go to: those with a filter that
 * takes every source or one of them (a target without filters takes all).
 * Every target when `ids` is `null`. */
export function targetsForSources(cfg: ConfigSummary | null, ids: string[] | null, t: TFunction = translate): TargetChoice[] {
  if (!cfg) return [];
  const fits = (x: ConfigSummary["targets"][number]) =>
    ids === null ||
    x.filters.length === 0 ||
    x.filters.some((f) => f.sources.length === 0 || f.sources.some((s) => ids.includes(s)));
  return targetChoices({ ...cfg, targets: cfg.targets.filter(fits) }, t);
}
