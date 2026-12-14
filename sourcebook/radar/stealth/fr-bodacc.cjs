// Trial: new French tech companies from the official gazette (BODACC), free, no key.
// Usage: node radar/stealth/fr-bodacc.cjs <since yyyy-mm-dd> <out.csv>
// Output holds people's names from a public register: keep it PRIVATE (not in git, not on the public site).
const fs = require("fs");

const [since, out] = process.argv.slice(2);
if (!since || !out) { console.error("usage: fr-bodacc.cjs <since> <out.csv>"); process.exit(1); }

const API = "https://bodacc-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/annonces-commerciales/records";
// Tech-ish activity words (French). Each is one gazette query.
const WORDS = ["intelligence artificielle", "plateforme", "saas", "logiciel", "cybersécurité", "robotique", "biotechnologie", "fintech"];
const STRONG = /intelligence artificielle|\bia\b|saas|machine learning|robotique|biotech|cybers[ée]curit|quantique|deep ?tech|fintech|blockchain|batterie|hydrog[eè]ne/i;
const NOISE = /restaurant|coiffure|immobili|holding|participations|conseil en gestion|formation professionnelle|nettoyage|b[âa]timent|recrutement|placement/i;
const COMPANYISH = /\b(sas|sasu|sarl|sa|holding|capital|invest|investissements?|partners|groupe?|group|conseil|management|ventures?|ltd|inc|gmbh)\b/i;
const MAX_PAGES = 5; // 100 rows each, per word: keeps the trial small

async function get(params) {
  const url = API + "?" + new URLSearchParams(params);
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch(url); if (r.ok) return r.json(); } catch {}
    await new Promise((s) => setTimeout(s, 1500 * (i + 1)));
  }
  throw new Error("gazette not answering");
}

const pick = (s) => { try { return JSON.parse(s || "{}"); } catch { return {}; } };
const one = (x) => (Array.isArray(x) ? x[0] : x) || {};

(async () => {
  const seen = new Map();
  for (const w of WORDS) {
    for (let p = 0; p < MAX_PAGES; p++) {
      const d = await get({
        where: `familleavis='creation' and dateparution>='${since}' and search(listeetablissements,'${w}') and search(listepersonnes,'actions simplifiée')`,
        limit: "100", offset: String(p * 100), order_by: "dateparution desc",
      });
      for (const r of d.results || []) {
        const who = one(pick(r.listepersonnes).personne);
        const est = one(pick(r.listeetablissements).etablissement);
        const siren = (r.registre || [""])[0];
        if (!siren || seen.has(siren) || who.typePersonne !== "pm") continue;
        const activity = (est.activite || "").replace(/\s+/g, " ").trim();
        const boss = (who.administration || "").replace(/\s+/g, " ").trim();
        const capital = Number(who.capital?.montantCapital || 0);
        // Rough score, not a judgement: tech words, capital, a named person (not a holding) in charge.
        // President named as a person ("Surname, First name"), not another company.
        const pres = (boss.match(/Pr[ée]sident\s*:\s*([^;]*?)(?:,?\s*(?:Directeur|Commissaire|Administrateur)|;|$)/i) || [])[1] || "";
        const personInCharge = /,/.test(pres) && !COMPANYISH.test(pres);
        const name = who.denomination || "";
        if (!STRONG.test(activity) || NOISE.test(activity) || !personInCharge || /\b(france|europe)(\s+sas[u]?)?$/i.test(name.trim())) continue;
        let score = 2;
        if (capital >= 10000) score += 1;
        if (/^(75|92|69|13|31|33|44|59|06|35|38)/.test(r.cp || "")) score += 1;
        seen.set(siren, {
          date: r.dateparution, name: who.denomination || r.commercant || "", city: r.ville || "",
          capital, directors: boss, activity: activity.slice(0, 220), score,
          register: `https://annuaire-entreprises.data.gouv.fr/entreprise/${siren}`,
        });
      }
      if ((p + 1) * 100 >= (d.total_count || 0)) break;
    }
  }
  const rows = [...seen.values()].sort((a, b) => b.score - a.score || b.date.localeCompare(a.date));
  const cols = ["score", "date", "name", "city", "capital", "directors", "activity", "register"];
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  fs.writeFileSync(out, [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n"));
  console.log(`${rows.length} new French AI/deep-tech companies run by a named person since ${since} -> ${out}`);
})();
