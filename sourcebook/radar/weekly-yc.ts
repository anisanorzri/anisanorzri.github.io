// Finds European Y Combinator companies (Winter 2025 onward) that are not on the radar yet and writes a row for each.
// Usage: npx tsx radar/weekly-yc.ts <db-export-startups-dir> <out-dir> <yyyy-mm-dd>
// <db-export-startups-dir>: the "startups" collection saved with ArtifactData list + out_dir (one <id>.json per company).
// Rows land in <out-dir>/rows/<id>.json, ready for an ArtifactData batch.
import fs from "node:fs";
import path from "node:path";
import { sectorOf, fit } from "./rules";

const [, , existingDir, outDir, today] = process.argv;
if (!existingDir || !outDir || !today) { console.error("usage: npx tsx radar/weekly-yc.ts <existing-dir> <out-dir> <yyyy-mm-dd>"); process.exit(1); }

const BATCHES = new Set(["Winter 2025", "Spring 2025", "Summer 2025", "Fall 2025", "Winter 2026", "Spring 2026", "Summer 2026", "Fall 2026", "Winter 2027", "Spring 2027"]);
// YC slugs that are renames of companies already on the radar (new slug -> existing id).
const RENAMED: Record<string, string> = { elbic: "yc-kugelaudio" };
const CC: Record<string, string> = { GB: "United Kingdom", DE: "Germany", FR: "France", NL: "Netherlands", BE: "Belgium", CH: "Switzerland", SE: "Sweden", NO: "Norway", DK: "Denmark", FI: "Finland", ES: "Spain", PT: "Portugal", IT: "Italy", AT: "Austria", IE: "Ireland", PL: "Poland", EE: "Estonia", CZ: "Czechia", GR: "Greece", LT: "Lithuania", LV: "Latvia", RO: "Romania", HU: "Hungary", UA: "Ukraine", LU: "Luxembourg", IS: "Iceland", BG: "Bulgaria" };

const have = new Set(fs.readdirSync(existingDir).filter((f) => f.endsWith(".json")).map((f) => path.basename(f, ".json")));

async function detail(slug: string) {
  for (let t = 0; t < 3; t++) {
    try {
      const h = await (await fetch(`https://www.ycombinator.com/companies/${slug}`, { headers: { "user-agent": "Mozilla/5.0" } })).text();
      const m = h.match(/data-page="([^"]+)"/);
      if (!m) throw new Error("no data");
      const j = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#39;/g, "'"));
      const k = j.props.company;
      return {
        year: k.year_founded, city: k.city, country: k.country, twitter: k.twitter_url || "",
        founders: (k.founders || []).map((f: any) => ({ name: f.full_name, x: f.twitter_url || "" })),
        launch: (j.props.launches || []).map((l: any) => ({ title: l.title, url: l.url || l.slug, date: l.created_at || l.published_at }))[0],
      };
    } catch { await new Promise((r) => setTimeout(r, 1500)); }
  }
  return null;
}

(async () => {
  const all: any[] = await (await fetch("https://yc-oss.github.io/api/companies/all.json")).json();
  const fresh = all.filter((c) => BATCHES.has(c.batch) && (c.regions || []).includes("Europe") && !have.has("yc-" + c.slug) && !(RENAMED[c.slug] && have.has(RENAMED[c.slug])));
  fs.mkdirSync(path.join(outDir, "rows"), { recursive: true });
  for (const c of fresh) {
    const d = await detail(c.slug);
    if (!d) { console.log(`skip yc-${c.slug}: YC page unreadable`); continue; }
    const loc = String(c.all_locations || "").split(";")[0].split(",").map((s: string) => s.trim());
    const country = CC[d.country] ?? loc[loc.length - 1] ?? "";
    const city = d.city || (loc.length > 2 ? loc[0] : "");
    const tags = (c.tags || []).join(" ");
    const sector = sectorOf(c.one_liner || "", c.industry || "", tags);
    const row = {
      name: String(c.name).replace(/\.$/, ""), website: c.website || "", oneLiner: c.one_liner || "", sector, city, country,
      channel: "Accelerator: YC", batch: c.batch,
      signal: d.launch ? `Launched on YC: “${d.launch.title}”` : `In Y Combinator's ${c.batch} batch`,
      signalDate: d.launch?.date ? String(d.launch.date).slice(0, 10) : null,
      signalUrl: String(d.launch?.url || "").startsWith("http") ? d.launch.url : `https://www.ycombinator.com/companies/${c.slug}`,
      source: "Y Combinator company page", sourceUrl: `https://www.ycombinator.com/companies/${c.slug}`,
      companyX: d.twitter, founders: d.founders, teamSize: c.team_size ?? null, founded: d.year ?? null, stage: "", stageBy: "",
      checks: ["Batch from YC's own listing", "Description written by the company"],
      ...fit(`${c.one_liner || ""} ${tags}`, sector), addedOn: today,
    };
    fs.writeFileSync(path.join(outDir, "rows", `yc-${c.slug}.json`), JSON.stringify(row));
    console.log(`yc-${c.slug} | ${row.name} | ${[city, country].filter(Boolean).join(", ")} | ${sector} | thesis ${(row as any).thesis}`);
  }
  console.log(`${fresh.length} new`);
})();
