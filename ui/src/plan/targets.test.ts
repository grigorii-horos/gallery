import { describe, expect, it } from "vitest";
import type { ConfigSummary } from "../api";
import { sourceIdsOf, targetsForSources } from "./targets";

const src = (id: string, root: string, server_path: string | null = null) => ({
  id,
  path: root,
  root,
  server_path,
  recursive: false,
  skip: [],
  ai_prefix: null,
  ai_suffix: null,
});
const filter = (sources: string[]) => ({ sources, match: null, exclude: null, ai: null, conditions: [] });
const cfg: ConfigSummary = {
  path: "/c.toml",
  valid: true,
  error: null,
  warnings: [],
  sources: [src("cam", "/home/u/Camera", "/srv/cam"), src("partner", "/home/u/Partner")],
  targets: [
    { name: "All", kind: "folders", ai: false, filters: [], outputs: [] },
    { name: "Any", kind: "folders", ai: false, filters: [filter([])], outputs: [] },
    { name: "Mine", kind: "folders", ai: false, filters: [filter(["cam"])], outputs: [] },
    { name: "Hers", kind: "folders", ai: false, filters: [filter(["partner"])], outputs: [] },
  ],
  presets: { name: [], content: [], masks: [] },
  ai: { model: "m", effort: "low", jobs: 8 },
};

describe("targets by source", () => {
  it("maps roots (local or server, trailing slash or not) to source ids", () => {
    expect(sourceIdsOf(cfg, ["/home/u/Camera/", "/srv/cam"])).toEqual(["cam"]);
    expect(sourceIdsOf(cfg, ["/home/u/Camera", "/home/u/Partner"])).toEqual(["cam", "partner"]);
  });

  it("rules nothing out for a missing or unknown root", () => {
    expect(sourceIdsOf(cfg, ["/home/u/Camera", null])).toBeNull();
    expect(sourceIdsOf(cfg, ["/elsewhere"])).toBeNull();
    expect(targetsForSources(cfg, null).map((x) => x.name)).toEqual(["All", "Any", "Mine", "Hers"]);
  });

  it("keeps targets without filters, filters for every source and filters for these sources", () => {
    expect(targetsForSources(cfg, ["cam"]).map((x) => x.name)).toEqual(["All", "Any", "Mine"]);
    expect(targetsForSources(cfg, ["cam", "partner"]).map((x) => x.name)).toEqual(["All", "Any", "Mine", "Hers"]);
  });
});
