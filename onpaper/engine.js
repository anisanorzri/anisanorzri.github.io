/* On Paper: turns a plain note into a CV line and an interview answer.
   Rules only. It rearranges what the person typed and never adds a fact or a number. */
(function (root) {
  'use strict';

  const G = {
    lead:     { verbs: ['Led', 'Managed', 'Coordinated', 'Chaired'], co: ['Co-led', 'Helped lead'], q: 'Tell me about a time you led a group.' },
    organise: { verbs: ['Organised', 'Planned', 'Coordinated', 'Arranged'], co: ['Co-organised', 'Helped organise'], q: 'Tell me about something you organised from start to finish.' },
    launch:   { verbs: ['Launched', 'Set up', 'Introduced', 'Founded'], co: ['Co-founded', 'Helped launch'], q: 'Tell me about a time you took the initiative.' },
    build:    { verbs: ['Built', 'Created', 'Designed', 'Developed'], co: ['Co-created', 'Helped build'], q: 'Tell me about a time you took the initiative.' },
    write:    { verbs: ['Wrote', 'Drafted', 'Produced', 'Edited'], co: ['Co-wrote', 'Helped write'], q: 'Give me an example of your written communication.' },
    teach:    { verbs: ['Trained', 'Taught', 'Mentored', 'Coached'], co: ['Helped train', 'Co-taught'], q: 'Tell me about a time you helped someone else improve.' },
    analyse:  { verbs: ['Analysed', 'Researched', 'Reviewed', 'Assessed'], co: ['Helped analyse', 'Helped research'], q: 'Tell me about a time you used information to make a decision.' },
    present:  { verbs: ['Presented', 'Pitched', 'Delivered'], co: ['Co-presented', 'Helped present'], q: 'Tell me about a time you had to persuade or explain.' },
    talk:     { verbs: ['Spoke with', 'Interviewed', 'Consulted', 'Advised'], co: ['Helped interview', 'Helped advise'], q: 'Tell me about a time you had to understand what someone needed.' },
    show:     { verbs: ['Taught', 'Showed'], co: ['Helped teach'], q: 'Tell me about a time you helped someone else improve.' },
    give:     { verbs: ['Delivered', 'Gave'], co: ['Helped deliver'], q: 'Tell me about a time you had to persuade or explain.' },
    grow:     { verbs: ['Grew', 'Expanded', 'Built'], co: ['Helped grow'], q: 'Tell me about a target you worked towards.' },
    fix:      { verbs: ['Resolved', 'Fixed', 'Handled'], co: ['Helped resolve', 'Helped fix'], q: 'Tell me about a problem you solved.' },
    improve:  { verbs: ['Improved', 'Updated', 'Redesigned', 'Simplified'], co: ['Helped improve', 'Helped update'], q: 'Tell me about something you made better.' },
    sell:     { verbs: ['Sold'], co: ['Helped sell'], q: 'Tell me about a time you had to persuade or explain.' },
    raise:    { verbs: ['Raised', 'Secured'], co: ['Helped raise', 'Helped secure'], q: 'Tell me about a target you worked towards.' },
    fund:     { verbs: ['Fundraised', 'Campaigned'], co: ['Helped fundraise'], q: 'Tell me about a target you worked towards.' },
    win:      { verbs: ['Won', 'Secured', 'Earned'], co: ['Helped win'], q: 'What achievement are you proudest of?' },
    support:  { verbs: ['Supported', 'Assisted', 'Guided'], co: ['Supported'], q: 'Tell me about a time you worked well in a team.' },
    event:    { verbs: ['Supported', 'Contributed to'], co: ['Supported'], q: 'Tell me about a time you worked well in a team.' },
    serve:    { verbs: ['Served', 'Assisted'], co: ['Helped serve'], q: 'Tell me about a time you dealt with a difficult customer.' },
    care:     { verbs: ['Managed', 'Supported', 'Cared for'], co: ['Helped manage', 'Helped care for'], q: 'Tell me about a time people relied on you.' },
    team:     { verbs: ['Collaborated with', 'Partnered with'], co: ['Collaborated with'], q: 'Tell me about a time you worked well in a team.' },
    project:  { verbs: ['Contributed to', 'Delivered', 'Developed'], co: ['Contributed to'], q: 'Tell me about a project you worked on.' },
    deliver:  { verbs: ['Completed', 'Delivered', 'Produced'], co: ['Contributed to'], q: 'Tell me about a project you worked on.' }
  };

  const T = {
    lead: 'was in charge of|in charge of|was responsible for|responsible for|ran|run|running|led|lead|leading|managed|manage|managing|headed up|headed|chaired|chair|chairing|supervised|coordinated|coordinate|coordinating',
    organise: 'organised|organized|organise|organize|organising|organizing|planned|plan|planning|arranged|arrange|arranging|hosted|host|hosting|put together|put on',
    launch: 'set up|setting up|started|start|starting|launched|launch|launching|founded|introduced|introduce|introducing',
    build: 'made|make|making|built|build|building|created|create|creating|designed|design|designing|coded|code|coding|developed|develop|developing',
    write: 'wrote|write|writing|drafted|draft|drafting|edited|edit|editing',
    teach: 'taught|teach|teaching|tutored|tutor|tutoring|trained|train|training|mentored|mentor|mentoring|coached|coach|coaching',
    analyse: 'analysed|analyzed|analyse|analyze|analysing|analyzing|looked into|looking into|looked at|looking at|researched|research|researching|reviewed|review|reviewing|went through',
    present: 'presented|present|presenting|pitched|pitch|pitching',
    show: 'showed|showing',
    give: 'gave|give|giving',
    grow: 'grew|grow|growing',
    talk: 'talked to|talking to|spoke to|spoke with|speaking to|interviewed|interview|interviewing',
    fix: 'fixed|fix|fixing|sorted out|sorting out|sort out|sorted|solved|solve|solving|dealt with|dealing with|deal with|handled|handle|handling|resolved|resolve|resolving',
    improve: 'improved|improve|improving|changed|change|changing|redid|redesigned|redesign|updated|update|updating|simplified',
    sell: 'sold|sell|selling',
    fund: 'fundraised|fundraise|fundraising',
    raise: 'raised|raise|raising',
    win: 'won|win|winning|got|earned',
    serve: 'served|serve|serving',
    care: 'looked after|looking after|look after|took care of|taking care of|take care of',
    team: 'worked with|working with|work with|collaborated with|partnered with',
    project: 'worked on|working on|work on|was part of|took part in|contributed to',
    deliver: 'did|do|doing|completed|complete|completing|delivered|deliver|delivering|finished|finishing|produced'
  };
  const TRIGGERS = [];
  for (const g in T) for (const t of T[g].split('|')) TRIGGERS.push([t, g]);
  TRIGGERS.sort((a, b) => b[0].length - a[0].length);

  // Words that are already good on a CV: offered first, exactly as the person said them.
  const KEEP = /^(tutored|hosted|coded|supervised|chaired|headed up|interviewed|simplified|presented)$/;
  const IRREGULAR = /^(spent|sent|took|held|kept|drew|shot|sang|brought|found|chose|drove|beat|cut)$/i;
  const HELP_TO = /^((?:[\w'’-]+ ){1,4}?)(find|get|learn|use|choose|set|make|understand|move|write|build|plan|improve|pass|apply|prepare|practise|revise|book|order|open|run|fix|sort|settle|feel|start|finish|join|sign)\b/i;

  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const trimEnd = s => s.trim().replace(/[\s.,;:!]+$/, '');
  const startsWithWord = (s, w) => s.slice(0, w.length).toLowerCase() === w && !/[a-z0-9'’-]/i.test(s[w.length] || ' ');

  function clean(note) {
    let s = trimEnd(note.replace(/\s+/g, ' '));
    s = s.replace(/^(today|yesterday|this week|last week|this month|last month|this term|last term)[, ]+/i, '');
    s = s.replace(/^(so |basically |just )+/i, '');
    s = s.replace(/^(i['’]ve|i have|we['’]ve|we have|i|we)\s+/i, '');
    s = s.replace(/^(been|was|were|am) (?!(in charge of|responsible for|part of)\b)(?=[a-z]+ing\b)/i, '');
    s = s.replace(/^(also |then |just |basically |kind of |sort of )+/i, '');
    return s.trim();
  }
  function tidy(s) {
    return s
      .replace(/\b(and|then|but) (?:i|we) /gi, '$1 ')
      .replace(/\bmy own\b/gi, 'a')
      .replace(/\b(our|my)\b/gi, 'the')
      .replace(/\buni\b/gi, 'university')
      .replace(/\s*&\s*/g, ' and ')
      .replace(/\s+/g, ' ').trim();
  }
  function match(s) {
    for (const [t, g] of TRIGGERS) if (startsWithWord(s, t)) return { word: t, group: g, rest: s.slice(t.length).trim() };
    return null;
  }

  /* What did the note say? Returns the verb choices and everything after the verb. */
  function read(note) {
    const s = clean(note || '');
    if (!s) return { empty: true, verbs: [], rest: '', group: null };
    if (/^(worked|working|work|volunteered|volunteering) (at|in|as|for)\b/i.test(s))
      return { verbs: [], rest: tidy(s), group: 'deliver', job: true };

    const help = s.match(/^(?:helped|help|helping|assisted|assisting|supported|supporting)\b\s*(.*)$/i);
    if (help) {
      const after = help[1].replace(/^(?:to|with)\s+/i, '');
      const inner = match(after);
      if (inner && inner.rest) return { verbs: G[inner.group].co, rest: tidy(inner.rest), group: inner.group, shared: true };
      const place = help[1].match(/^(?:out )?(?:at|with|on|in)\s+(.*)$/i);
      if (place) return { verbs: G.event.verbs, rest: tidy(place[1]), group: 'event' };
      return { verbs: G.support.verbs, rest: tidy(after.replace(/^out\s*/i, '')).replace(HELP_TO, (all, who, v) => / (to|with) $/i.test(' ' + who) ? all : who + 'to ' + v), group: 'support' };
    }
    const m = match(s);
    if (m) {
      const verbs = G[m.group].verbs.slice();
      if (/charge|responsible|manag/.test(m.word)) verbs.sort((a, b) => (b === 'Managed') - (a === 'Managed'));
      if (KEEP.test(m.word) && !verbs.includes(cap(m.word))) verbs.unshift(cap(m.word));
      const own = verbs.findIndex(v => v.toLowerCase() === m.word);
      if (own > 0 && m.group !== 'show' && m.group !== 'give') verbs.unshift(verbs.splice(own, 1)[0]);
      return { verbs, rest: tidy(m.rest), group: m.group };
    }
    const first = s.split(' ')[0];
    if (IRREGULAR.test(first) || /^[a-z-]{3,}ed$/i.test(first) && !/^(need|unneed)ed$/i.test(first))
      return { verbs: [cap(first.toLowerCase())], rest: tidy(s.slice(first.length)), group: 'deliver' };
    return { verbs: ['Led', 'Organised', 'Created', 'Delivered'], rest: tidy(s), group: null, noVerb: true };
  }

  const OUTCOMES = {
    time:   { label: 'It saved time', ask: 'How much time?', eg: '3 hours a week', ger: 'saving', past: 'saved', strip: /^(it )?(saved|saving|saves|save)( us)?\s+/i },
    people: { label: 'It brought people in', ask: 'How many people?', eg: '20 new members', ger: 'bringing in', past: 'brought in', strip: /^(it )?(brought in|bringing in|brought|got)\s+/i },
    money:  { label: 'It made money', ask: 'How much?', eg: '£400 for the food bank', ger: 'raising', past: 'raised', strip: /^(it )?(raised|raising|made|making)\s+/i },
    cost:   { label: 'It cut a cost', ask: 'What did it cut?', eg: 'print costs by £60', ger: 'cutting', past: 'cut', strip: /^(it )?(cut|cutting|reduced|reducing|saved|saving)\s+/i },
    better: { label: 'A number went up', ask: 'What went up, and by how much?', eg: 'attendance by 30%', ger: 'increasing', past: 'increased', strip: /^(it )?(increased|increasing|improved|improving|grew|raised)\s+/i },
    solved: { label: 'It fixed a problem', ask: 'What stopped happening?', eg: 'double bookings', ger: 'ending', past: 'ended', strip: /^(it )?(fixed|fixing|stopped|stopping|ended|ending|solved|solving)\s+/i }
  };

  const lowerFirst = s => /^[A-Z][a-z]/.test(s) && !/^(January|February|March|April|May|June|July|August|September|October|November|December|London|Excel|Instagram|LinkedIn|TikTok)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;

  function scaleText(d) {
    const v = trimEnd(d.scale || '');
    if (!v) return '';
    return /^(for|with|of|across|over|every|to|at|in|by|from|per)\b/i.test(v) ? lowerFirst(v) : (d.scaleWord || 'for') + ' ' + v;
  }
  function resultText(d) {
    const o = OUTCOMES[d.outcome];
    const v = o ? trimEnd(d.result || '').replace(o.strip, '') : '';
    return v ? { ger: o.ger + ' ' + v, past: o.past + ' ' + v } : null;
  }
  function pickVerb(d, r) { return r.verbs.includes(d.verb) ? d.verb : (r.noVerb || r.job ? '' : r.verbs[0] || ''); }

  function core(d, r) {
    const verb = pickVerb(d, r);
    return [verb, r.rest, scaleText(d)].filter(Boolean).join(' ');
  }
  function buildLine(d) {
    const r = read(d.note);
    if (r.empty) return '';
    const res = resultText(d);
    return cap(core(d, r)) + (res ? ', ' + res.ger : '');
  }

  const NUM = /\d|\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|thousand|weekly|daily|monthly|half|doubled?|tripled?)\b/i;
  const RES = /\b(saving|raising|bringing in|cutting|increasing|ending|reducing|growing|improving|winning|earning|generating|doubling|resulting in|leading to|so that)\b/i;
  const WEAK = /^(was|were|did|do|helped|help|worked|work|got|made|responsible|in charge|took part|i|we|my|our|the|a|an|went|tried|had)\b/i;
  function check(line, d) {
    const known = line && !WEAK.test(line) && (() => { const r = read(d.note); return !(r.noVerb && !pickVerb(d, r)) || d.custom; })();
    return { verb: !!known, number: NUM.test(line), result: RES.test(line), long: line.length > 190 };
  }

  const sentence = s => { s = trimEnd(s); return s ? s + '.' : ''; };
  const stem = (s, re) => lowerFirst(trimEnd(s || '').replace(re, ''));
  function buildAnswer(d) {
    const r = read(d.note);
    const line = d.custom ? trimEnd(d.line || '') : '';
    if (r.empty && !line) return null;
    const res = d.custom ? null : resultText(d);
    const why = stem(d.why, /^(it needed doing )?because\s+/i);
    const hard = stem(d.hard, /^the (tricky|hard) part was\s+/i);
    const did = stem(d.did, /^(so )?i\s+/i);
    const next = stem(d.next, /^(next time )?(i would|i['’]d)\s+/i);
    const where = trimEnd(d.where || '');
    const main = line ? lowerFirst(line) : lowerFirst(core(d, r));
    const verb = pickVerb(d, r);
    const place = !where ? '' : /,/.test(where)
      ? 'This was in my time as ' + where.replace(/,\s*/, /^[^,]*(president|captain|treasurer|secretary|chair|head|founder|member|editor)\s*,/i.test(where) ? ' of ' : ' at ')
      : 'This was during my time with ' + where;
    const parts = [
      { k: 'The setup', t: [sentence(place), why && sentence('It needed doing because ' + why)].filter(Boolean).join(' ') },
      { k: 'What I did', t: [sentence((line || verb || r.job ? 'I ' : 'I worked on ') + main), hard ? sentence('The tricky part was ' + hard + (did ? ', so I ' + did : '')) : did && sentence('I ' + did)].filter(Boolean).join(' ') },
      { k: 'What changed', t: res ? sentence('It ' + res.past) : '' },
      { k: 'What I learned', t: next ? sentence('Next time I would ' + next) : '' }
    ].filter(p => p.t);
    const words = parts.map(p => p.t).join(' ').split(/\s+/).length;
    return { q: r.group ? G[r.group].q : 'Tell me about something you are proud of.', told: !!line && RES.test(line), parts, words, seconds: Math.max(5, Math.round(words / 140 * 60 / 5) * 5) };
  }

  const api = { read, buildLine, buildAnswer, check, pickVerb, OUTCOMES };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
