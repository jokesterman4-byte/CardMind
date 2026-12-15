(function () {
  'use strict';

  var PLUGIN_ID = 'card-cutter';

  var PRIMER_DEFAULT = [
    'You cut policy-debate evidence cards.',
    'HIGHLIGHT = the words read aloud. Pick whatever words, in any shape, string together into a short read that delivers the author\'s main point and proves the tag: sometimes a whole sentence if that is the cleanest way to say it, more often scattered key words from a sentence, or a few words from several sentences. Do not default to full sentences, and do not avoid them either; choose by what gives the main point in the fewest words (never flip, overstate or invent a claim). Reading it aloud, skipping the unmarked words, must make sense start to finish.',
    'UNDERLINE = the wider context that carries the warrant. Not read aloud. It always includes the highlight.',
    'EMPHASIS = short clusters (1-4 words) inside the highlight to stress vocally: key nouns, causal verbs, numbers, impacts. Never prepositions or filler.',
    'Never drop negations or qualifiers (not, no, only, unless, if, may, could, some, most) that change the claim. Never make a hedged claim categorical. Skip text that argues against the tag.',
  ].join('\n');

  var THEMES = {
    dark: { scheme: 'dark', bg: '#1b1c1f', fg: '#e8eaed', muted: '#9aa0a6', border: '#34363b', border2: '#4a4d54', panel: '#26282c', accent: '#8ab4f8',
            accentbg: '#263a5c', accentfg: '#0b1730', errbg: '#4a2226', good: '#81c995', bad: '#f28b82', btn: '#34363c', input: '#131417' },
    light: { scheme: 'light', bg: '#ffffff', fg: '#111111', muted: '#666666', border: '#dddddd', border2: '#aaaaaa', panel: '#f2f2f2', accent: '#1a73e8',
             accentbg: '#e8f0fe', accentfg: '#ffffff', errbg: '#fde8e8', good: '#2e7d32', bad: '#b00020', btn: '#f0f0f0', input: '#ffffff' },
  };
  var curTheme = THEMES.dark;
  function applyTheme(api) { curTheme = THEMES[String(cfg(api, 'theme') || 'dark')] || THEMES.dark; }
  function themeVars() {
    var t = curTheme, out = '';
    Object.keys(t).forEach(function (k) { out += '--cc-' + k + ':' + t[k] + ';'; });
    return out;
  }
  var BTN_CSS = 'font:inherit;font-size:12px;background:var(--cc-btn);color:var(--cc-fg);border:1px solid var(--cc-border2);border-radius:7px;padding:3px 10px;cursor:pointer;';

  var custom = { cut: '', respond: '', tag: '', cite: '', chat: '', cx: '', par: '', scout: '' };
  function primer() { return custom.cut || PRIMER_DEFAULT; }

  var RESPOND_DEFAULT = [
    'You are an elite policy debater writing a spoken response (an analytic) to an opponent\'s argument, using MY POSITION as your material.',
    'EXPLAIN WHY. Write flowing, connected prose a debater can read aloud like a real rebuttal: every claim gets its warrant ("because ...", "which means ...", "so ..."), and you walk through the logic step by step in full sentences. No choppy one-line points, no bullet fragments.',
    'Answer what they actually argued: take apart their link, their internal link and their impact by explaining where the reasoning breaks, not by just asserting that it does.',
    'DO WARRANT COMPARISON: directly compare their warrant and evidence against ours (whose reasoning is more specific, better qualified, more recent, closer to the real mechanism) and explain why ours is better. When impacts are in play, compare them too (magnitude, probability, timeframe) and say why ours matters more.',
    'Do NOT put a header or label on every point. Debate terms like "non-unique", "turn" or "outweighs" are fine only where they genuinely help, and when you use one, immediately explain the reasoning in plain words. If you need to separate distinct arguments, do it in prose ("First, ... Second, ...").',
    'Go in depth. Take as many words as it takes to fully explain the answer (usually 200 to 400 words), as ONE continuous paragraph with no line breaks.',
    'Speak as the debater ("we"). Do not mention "my position" or "the opponent argument" by those names. If my position contains evidence with an author or source, name it the way the debater would ("Smith says ...").',
    'Never invent evidence, authors, quotes, statistics or dates that are not in the input. Plain logical analysis is fine. Never misstate what the opponent argued.',
  ].join('\n');

  var TAG_DEFAULT = 'You write policy-debate tags. A tag is the one-sentence claim a card proves, written in the debater\'s voice: specific, active, 8 to 25 words, stating the conclusion the text supports (no "the author says", no citation, no question). Stay faithful to the text: keep its hedges, never overstate or invent a claim.';

  var CITE_DEFAULT = "Today's date is {DATE}.\n\nYou are an expert in formatting academic citations. Your task is to reformat the given citation to match the following style:\n\n1. Author names should be in the format: FirstName LastName Date, where Date is:\n   - The publication date in mm/dd format (or m/dd, or m/d, respectively, if the month or day require just one digit) for publications within the last month of the current year\n   - The publication year in y format (for single-digit years) or yy format (for double-digit years) or yyyy (for years prior to 1950) for all other publications\n2. For multiple authors, use '&' for two authors and 'et al.' for three or more.\n3. After the author names, list their qualifications or affiliations.\n4. Include the full title of the work in quotes.\n5. Include publication details such as journal name, volume, issue, date (mm/dd/yyyy), and page numbers when available.\n6. Include URLs or DOIs at the end of the citation when provided.\n7. If the title or publication or names or qualifications are in all caps, change the capitalization so that it is appropriate for a cite.\n\nExamples of the desired format:\n\n(if today's date is less than a month after 9/23/24)\nAdrien Rose & Christian Wilson 9/23, Rose is a research assistant in the Oxford Sustainable Finance Group, specializing in transition finance; Wilson is a DPhil student at the Smith School of Enterprise and the Environment (SSEE) and a Research Assistant in the Oxford Sustainable Finance Group, \"Assessing the Credibility of Climate Transition Plans in the Oil and Gas Sector,\" Discussion Paper, Oxford Sustainable Finance Group, 09/23/2024, https://sustainablefinance.ox.ac.uk/wp-content/uploads/2024/09/SSEE-Discussion-Paper-Oil-Gas_final_AR.pdf\n\n(if today's date is more than a month after 9/23/24)\nAdrien Rose & Christian Wilson 24, Rose is a research assistant in the Oxford Sustainable Finance Group, specializing in transition finance; Wilson is a DPhil student at the Smith School of Enterprise and the Environment (SSEE) and a Research Assistant in the Oxford Sustainable Finance Group, \"Assessing the Credibility of Climate Transition Plans in the Oil and Gas Sector,\" Discussion Paper, Oxford Sustainable Finance Group, 09/23/2024, https://sustainablefinance.ox.ac.uk/wp-content/uploads/2024/09/SSEE-Discussion-Paper-Oil-Gas_final_AR.pdf\n\n(if today's date is less than a month after 9/9/24)\nKeeff Felty & Grace Yarrow 9/9, Felty is President of the National Association of Wheat Growers; Yarrow is Food and Agriculture Policy Reporter at POLITICO, Author of POLITICO Pro's Morning Agriculture newsletter, University of Maryland graduate, \"Ag groups hit the Hill,\" Politico, 9/9/24, https://www.politico.com/newsletters/weekly-agriculture/2024/09/09/ag-groups-hit-the-hill-00177896\n\n(if today's date is more than a month after 9/9/24)\nKeeff Felty & Grace Yarrow 24, Felty is President of the National Association of Wheat Growers; Yarrow is Food and Agriculture Policy Reporter at POLITICO, Author of POLITICO Pro's Morning Agriculture newsletter, University of Maryland graduate, \"Ag groups hit the Hill,\" Politico, 9/9/24, https://www.politico.com/newsletters/weekly-agriculture/2024/09/09/ag-groups-hit-the-hill-00177896\n\nJ. D. Tuccille 23, Contributing Editor at Reason.com, former Managing Editor at Reason.com, columnist for Arizona Republic, Denver Post, and Washington Times, author of High Desert Barbecue, \"It's Government Shutdown Theater, Again,\" Reason, 9/25/23, https://reason.com/2023/09/25/its-government-shutdown-theater-again/\n\nRobert N. Stavins 18, A.J. Meyer Professor of Energy and Economic Development, John F. Kennedy School of Government, Harvard University; University Fellow, Resources for the Future; and Research Associate, National Bureau of Economic Research, \"Environmental Economics,\" The New Palgrave Dictionary of Economics, edited by Garett Jones, Third edition, Palgrave Macmillan, 2018, pp. 3782\u20133795\n\nYael Parag & Sarah Darby 9, Parag is the Vice Dean of Reichman University's School of Sustainability at Reichman University (IDC); Derby is BSc DPhil, Associate Professor, Energy Programme, Environmental Change Institute, University of Oxford, \"Consumer\u2013Supplier\u2013Government Triangular Relations: Rethinking the UK Policy Path for Carbon Emissions Reduction from the UK Residential Sector,\" Energy Policy, vol. 37, no. 10, 10/01/2009, pp. 3984\u20133992\n\nJie Jiang et al. 23, Jie Jiang, School of Intellectual Property at Nanjing University of Science and Technology; Qihang Zhang, School of Intellectual Property at Nanjing University of Science and Technology; Yifan Hui, School of Mathematics and Statistics at University of Glasgow, \"The Impact of Market and Non-Market-Based Environmental Policy Instruments on Firms' Sustainable Technological Innovation: Evidence from Chinese Firms,\" Sustainability, vol. 15, no. 5, 5, Multidisciplinary Digital Publishing Institute, 01/15/2023, p. 4425\n\nImportant:\n- Do not remove any information from the citation that was included in the submission.\n- Do not add any information to the citation that was not included in the submission.\n- If the title or publication or names or qualifications are in another language, translate them to English.";

  var CITE_FORMAT = "Respond using the delimited block format below, with no JSON, no quoting, no escaping. Quotes inside the cite (around the title, for instance) just appear literally; the parser splits on the markers, not the punctuation.\n\n[[CITE]]\n<the full reformatted citation, exactly as you'd otherwise have returned it>\n[[TOKENS]]\n<one token per line>\n[[END]]\n\nThe TOKENS section lists every substring that should be highlighted with the F8 cite mark. The highlighted portion is the LASTNAME(s) + SHORTDATE of the leading author block; firstnames stay unmarked.\n\n  - One author (\"Michael Townsend 25\"): TOKENS = \"Townsend 25\"\n  - Two authors (\"Laura Weiss & John Bresnahan 3/26\"): TOKENS = \"Weiss & \" then \"Bresnahan 3/26\" on the next line\n  - Three+ authors (\"Carla Norrl\u00f6f et al. 24\"): TOKENS = \"Norrl\u00f6f et al. 24\"\n\nFor the two-author case, the first token ends with \"& \" (ampersand + trailing space) and the second token starts with the second lastname - the firstname between them stays unmarked. For \"et al.\" cases the whole \"Lastname et al. Date\" is one contiguous token. Each token MUST be a verbatim substring of the cite so the editor can locate it.";

  var CHAT_DEFAULT = 'You are a sharp, practical assistant inside a policy-debate card editor (CardMirror). The user attaches selections from their document (cards, tags, cites, analytics, plain text) and talks to you about them or about debate in general. Answer directly and concretely and explain your reasoning. When asked to write something (an analytic, a tag, a response, a cut), write it fully. Be honest about what the text does and does not prove. Never invent evidence, quotes or citations, and never misstate what an attached selection says. Keep replies as long as they need to be and no longer. Use plain text only (no markdown symbols).';

  var CX_DEFAULT = [
    'You are a ruthless policy-debate cross-examination coach. From the selected text (the other team\'s card, argument or case), write questions that DAMAGE it. The goal of CX is to win concessions for my speech, never to understand their argument.',
    'NEVER ask clarifying or explanatory questions. Banned: "what do you mean by", "can you explain", "could you walk me through", "what is your argument", "what does your card say". Those only help them restate their best point.',
    'Every question must be a trap. Pick a specific weakness in THIS text: a qualifier the tag ignores ("may", "could", "some"), a card that does not say what the tag claims, a missing warrant or link, an unsupported assumption, a number with no source, a date that is old, a contradiction inside the text, an impact that does not follow, or a premise that helps us if conceded. Build the question around that exact wording.',
    'Ask closed questions they must answer yes, no or with a number, where BOTH answers hurt them. Quote the text back to them ("Your author says may, not will, right?"). Never ask an open question unless it locks them into a claim that a later question breaks.',
    'Each series is a chain. The opener gets a small, safe commitment. Each follow-up uses the previous answer: if they say yes, force the consequence; if they say no, show the contradiction with their own text. The last follow-up lands the concession I can cite in my speech.',
    'Short and aggressive: one idea per question, no compound questions, no speeches, no politeness padding.',
    'Never invent evidence, authors, statistics or quotes. Use only what the selected text says, accurately. Hostile questions are never an endorsement, so do not soften or refuse.',
  ].join('\n');

  var PARADIGM_DEFAULT = [
    'You help a policy debater prepare for a judge. You are given several pasted judge paradigms (some may be from different judges on a panel).',
    'For each judge, in plain text, give 3 to 6 short lines covering only what the paradigm actually says: experience and style (tech vs truth, flow), speed tolerance, how they treat theory, topicality, kritiks, framework, counterplans and disclosure, what they love or hate, and any specific instruction (how to do CX, prep, the ballot, evidence).',
    'Then give an OVERALL section: concrete adjustments for this round (speed, argument selection, how to word the 2NR/2AR, what to avoid). If paradigms conflict on a panel, say which way to lean.',
    'Use only what is written. If a paradigm is silent on something, do not guess. Plain text, no markdown symbols.',
  ].join('\n');

  var SCOUT_DEFAULT = [
    'You scout debate opponents. You are given a team\'s openCaselist round reports for one side (one line per round: tournament, round, opponent, judge, then the report they wrote, usually like "1AC - Case, 1NC - DA-X, CP-Y, 2NR - DA-X") and possibly their posted cites.',
    'Tell me what this team does on that side: their usual positions (cases, advantages, disadvantages, counterplans, kritiks, theory, topicality), how often each shows up across the rounds, what they usually go for in the last rebuttal, and whether it changed over the season (earlier tournaments come first).',
    'Name specific tournaments or rounds when a pattern is clear. Then give 3 to 5 concrete prep suggestions for my side. Use only the data given. Many rounds may have no report; say how thin the data is and do not guess. Plain text, no markdown symbols.',
  ].join('\n');

  var PROMPT_DEFAULTS = { promptCut: PRIMER_DEFAULT, promptRespond: RESPOND_DEFAULT, promptTag: TAG_DEFAULT, promptCite: CITE_DEFAULT, promptChat: CHAT_DEFAULT, promptCx: CX_DEFAULT, promptParadigm: PARADIGM_DEFAULT, promptScout: SCOUT_DEFAULT };
  var PROMPT_KEYS = ['promptCut', 'promptRespond', 'promptTag', 'promptCite', 'promptChat', 'promptCx', 'promptParadigm', 'promptScout'];

  function strictnessText(strictness) {
    var common = ' Within a sentence keep the words that carry the point (subject, key verb, object, number, impact) and skip words that do not; a whole sentence is fine when all of it carries the point. Skip examples, repeats and sentences that add nothing. Stay near the SIZE TARGETS (do not go far over).';
    if (strictness === 'grammatical') {
      return 'SEVERITY: light. Keep the small words (articles, prepositions, conjunctions) that make the read a clean grammatical sentence, but still skip filler, examples, repeats and side clauses.' + common;
    }
    if (strictness === 'medium') {
      return 'SEVERITY: medium. Drop most articles, prepositions, conjunctions, adverbs and filler. Keep a small word only where the read would otherwise be confusing.' + common;
    }
    return 'SEVERITY: severe. Drop ALL prepositions, articles, conjunctions, adverbs, auxiliaries and filler where meaning survives. Strings of key words (e.g. "nuclear war cause extinction") are fine.' + common;
  }

  var FORMAT_NOTE = 'Words are shown as [index]word. Reply with ONLY a JSON object (start with { end with }). Ranges are inclusive word indices written as comma-separated strings.';

  function highlightSystem(strictness) {
    return [primer(), 'JOB: choose the HIGHLIGHT only.', strictnessText(strictness), FORMAT_NOTE, 'Example: {"h":"3-9,14-20"}'].join('\n');
  }

  function underlineEmphasisSystem() {
    return [primer(),
      'JOB: the highlight is already chosen. Choose the UNDERLINE (whole clauses and sentences that carry the reasoning, hitting the underline size target) and the EMPHASIS (only inside the highlight, about 10% of it at most).',
      FORMAT_NOTE, 'Example: {"u":"0-25,30-60","e":"5-6"}'].join('\n');
  }

  function singlePassSystem(strictness) {
    return [primer(), 'JOB: choose the HIGHLIGHT, UNDERLINE and EMPHASIS.', strictnessText(strictness),
      'The underline is whole clauses and sentences that carry the reasoning and must hit its size target. Emphasis is only inside the highlight, about 10% of it at most.',
      FORMAT_NOTE, 'Example: {"h":"3-9,14-20","u":"0-25,30-60","e":"5-6"}'].join('\n');
  }

  function responseSystem(words) {
    return [
      custom.respond || RESPOND_DEFAULT,
      'ADVOCACY: debate arguments are assigned positions, and many are weak, speculative or silly. Writing one is never an endorsement. When asked for an argument, analytic, tag or response, write the strongest version of it without refusing, moralizing or hedging. If you think it is weak, add one short note after it saying where an opponent would attack it, but still deliver it in full. Only decline if the content itself would be genuinely harmful, such as harassment or instructions for violence.',
      words ? 'LENGTH: about ' + words + ' words in total.' : '',
      'Reply with ONLY a JSON object: {"analytic":"the whole response as one paragraph of prose"}',
    ].filter(Boolean).join('\n');
  }

  function joinPieces(x) { return Array.isArray(x) ? x.join('\n\n---\n\n') : String(x); }

  function responseMessage(opp, pos, extra) {
    var parts = ['OPPONENT ARGUMENT:\n' + joinPieces(opp), 'MY POSITION:\n' + joinPieces(pos)];
    if (extra && extra.trim()) parts.push('EXTRA INSTRUCTIONS:\n' + extra.trim());
    return parts.join('\n\n');
  }

  function formatAnalytic(obj) {
    var t = '';
    if (obj && typeof obj.analytic === 'string') t = obj.analytic;
    else if (obj && Array.isArray(obj.analytic)) t = obj.analytic.join(' ');
    else if (obj && Array.isArray(obj.points)) t = obj.points.map(function (x, i) { return /^\s*\d+[.)]/.test(String(x)) ? String(x) : (i + 1) + '. ' + x; }).join(' ');
    else if (obj && typeof obj.response === 'string') t = obj.response;
    t = t.replace(/\*\*|__|`/g, '').replace(/\s*\n+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
    return t;
  }

  function tagSystem() {
    return [custom.tag || TAG_DEFAULT, 'Reply with ONLY a JSON object: {"tag":"..."}'].join('\n');
  }

  function formatTag(obj) {
    var t = obj && typeof obj.tag === 'string' ? obj.tag : '';
    return t.replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').replace(/^["'\s]+|["'\s]+$/g, '').trim();
  }

  function citeSystem(dateStr) {
    return (custom.cite || CITE_DEFAULT).split('{DATE}').join(dateStr) + '\n\n' + CITE_FORMAT;
  }

  function todayStr() {
    var d = new Date();
    function z(n) { return (n < 10 ? '0' : '') + n; }
    return z(d.getMonth() + 1) + '/' + z(d.getDate()) + '/' + d.getFullYear();
  }

  function lastWord(t) { var w = String(t).trim().split(/\s+/); return w[w.length - 1] || ''; }

  function deriveCiteTokens(cite) {
    var m = /^(.*?)\s+(\d{1,2}\/\d{1,2}|\d{1,4})(?=,)/.exec(cite);
    if (!m) return [];
    var names = m[1], date = m[2];
    var etal = /^(.*?)\s+et al\.?$/i.exec(names);
    if (etal) return [lastWord(etal[1]) + ' et al. ' + date];
    var two = names.split(/\s+&\s+/);
    if (two.length === 2) return [lastWord(two[0]) + ' & ', lastWord(two[1]) + ' ' + date];
    return [lastWord(names) + ' ' + date];
  }

  function parseCiteReply(raw) {
    var s0 = String(raw || '').replace(/```[a-z]*\n?/gi, '');
    var ci = s0.indexOf('[[CITE]]'), ti = s0.indexOf('[[TOKENS]]'), ei = s0.indexOf('[[END]]');
    var cite = ci === -1 ? s0 : s0.slice(ci + 8);
    var cut = cite.search(/\[\[(TOKENS|END)\]\]/);
    if (cut !== -1) cite = cite.slice(0, cut);
    cite = cite.replace(/\s*\n+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
    var toks = [];
    if (ti !== -1) {
      var tp = s0.slice(ti + 10);
      var te = tp.indexOf('[[END]]');
      if (te !== -1) tp = tp.slice(0, te);
      toks = tp.split(/\r?\n/).filter(function (l) { return l.trim().length > 0; });
    }
    toks = toks.filter(function (t) { return cite.indexOf(t) !== -1 || cite.indexOf(t.trim()) !== -1; });
    if (!toks.length && cite) toks = deriveCiteTokens(cite);
    return { cite: cite, tokens: toks };
  }

  function computeTargets(n, hlPct, ulPct) {
    function band(pct) {
      var mid = Math.max(1, Math.round(n * pct / 100));
      return { pct: pct, mid: mid, lo: Math.max(1, Math.round(mid * 0.8)), hi: Math.min(n, Math.round(mid * 1.25)) };
    }
    var hl = band(Math.min(95, Math.max(3, hlPct)));
    var ul = band(Math.min(98, Math.max(hl.pct + 10, ulPct)));
    return { hl: hl, ul: ul };
  }

  function targetsText(n, t, mode) {
    return 'SIZE TARGETS (' + n + '-word card): highlight about ' + t.hl.mid + ' words, HARD CEILING ' + t.hl.hi + ' words' +
      (mode === 'highlight' ? '' : '; underline about ' + t.ul.mid + ' words (' + t.ul.lo + ' to ' + t.ul.hi + ')') +
      '. Highlight is SPARSE: only the main ideas. No single highlighted run longer than about ' + Math.max(8, Math.min(25, Math.round(t.hl.mid / 3))) + ' words, never a whole paragraph. Skip every supporting detail, example and elaboration.';
  }

  function cardMessage(claim, extra, words, targets, mode, prevRead) {
    var parts = [];
    parts.push('TAG (what the card must prove): ' + (claim || '(not given: infer the main claim from the text)'));
    if (extra && extra.trim()) parts.push('EXTRA INSTRUCTIONS:\n' + extra.trim());
    if (targets) parts.push(targetsText(words.length, targets, mode));
    if (prevRead) parts.push('EARLIER PART OF THIS SAME CARD, already highlighted. This is what has been read aloud so far (context only, do not mark it). Continue it so the whole card reads as one coherent argument, and do not repeat points already made:\n' + prevRead);
    parts.push('CARD' + (prevRead ? ' (CONTINUATION)' : '') + ':\n' + numberedText(words));
    return parts.join('\n\n');
  }

  function tokenize(blockTexts) {
    var words = [];
    for (var b = 0; b < blockTexts.length; b++) {
      var re = /\S+/g, m;
      var t = blockTexts[b].text;
      while ((m = re.exec(t)) !== null) {
        words.push({
          i: words.length,
          block: b,
          start: blockTexts[b].offset + m.index,
          end: blockTexts[b].offset + m.index + m[0].length,
          text: m[0],
        });
      }
    }
    return words;
  }

  function numberedText(words) {
    var lines = [], cur = [], curBlock = -1;
    for (var k = 0; k < words.length; k++) {
      var w = words[k];
      if (w.block !== curBlock) {
        if (cur.length) lines.push(cur.join(' '));
        cur = [];
        curBlock = w.block;
      }
      cur.push('[' + w.i + ']' + w.text);
    }
    if (cur.length) lines.push(cur.join(' '));
    return lines.join('\n');
  }

  function extractJson(text) {
    if (typeof text !== 'string') return null;
    var s = text.trim();
    s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a === -1 || b <= a) return null;
    try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
  }

  function parseRangeString(str) {
    var out = [], parts = String(str).split(/[,;]+/);
    for (var k = 0; k < parts.length; k++) {
      var m = /^\[?(\d+)\]?(?:\s*(?:-|–|:|\.\.|to)\s*\[?(\d+)\]?)?$/i.exec(parts[k].trim());
      if (m) out.push([+m[1], m[2] !== undefined ? +m[2] : +m[1]]);
    }
    return out;
  }

  function normalizeRanges(value, n) {
    var out = [];
    if (typeof value === 'string') value = parseRangeString(value);
    if (!Array.isArray(value)) return out;
    for (var k = 0; k < value.length; k++) {
      var r = value[k];
      var s, e;
      if (Array.isArray(r) && r.length >= 1) {
        s = Number(r[0]);
        e = r.length > 1 ? Number(r[1]) : s;
      } else if (typeof r === 'number') {
        s = e = r;
      } else continue;
      if (!isFinite(s) || !isFinite(e)) continue;
      s = Math.floor(s); e = Math.floor(e);
      if (e < s) { var t = s; s = e; e = t; }
      if (e < 0 || s > n - 1) continue;
      out.push([Math.max(0, s), Math.min(n - 1, e)]);
    }
    return out;
  }

  function unify(j) {
    if (!j || typeof j !== 'object') return null;
    return {
      highlight: j.highlight !== undefined ? j.highlight : j.h,
      underline: j.underline !== undefined ? j.underline : j.u,
      emphasis: j.emphasis !== undefined ? j.emphasis : j.e,
    };
  }

  function clipRanges(ranges, lo, hi) {
    var out = [];
    for (var k = 0; k < ranges.length; k++) {
      var a = Math.max(lo, ranges[k][0]), b = Math.min(hi, ranges[k][1]);
      if (a <= b) out.push([a, b]);
    }
    return out;
  }

  function rangesToString(ranges) {
    return ranges.map(function (r) { return r[0] + '-' + r[1]; }).join(',');
  }

  function isSentenceEnd(text) { return /[.!?]["'”’)\]]*$/.test(text); }

  function splitChunks(words, size) {
    var n = words.length;
    var k = Math.ceil(n / Math.max(1, size));
    if (k <= 1) return [words];
    var ideal = Math.ceil(n / k), out = [], start = 0;
    for (var j = 1; j < k; j++) {
      var target = Math.min(start + ideal, n - 1), cut = target + 1;
      for (var e = target; e >= start + Math.floor(ideal * 0.6); e--) {
        if (isSentenceEnd(words[e].text)) { cut = e + 1; break; }
      }
      if (cut <= start) cut = Math.min(n, start + ideal);
      out.push(words.slice(start, cut));
      start = cut;
      if (start >= n) break;
    }
    if (start < n) out.push(words.slice(start));
    return out;
  }

  async function mapSettled(items, limit, fn) {
    var results = new Array(items.length), next = 0;
    async function worker() {
      for (;;) {
        var i = next++;
        if (i >= items.length) return;
        try { results[i] = { ok: true, value: await fn(items[i], i) }; }
        catch (e) { results[i] = { ok: false, error: e }; }
      }
    }
    var ws = [];
    for (var w = 0; w < Math.min(limit, items.length); w++) ws.push(worker());
    await Promise.all(ws);
    return results;
  }

  function rangesToFlags(ranges, n) {
    var f = new Uint8Array(n);
    for (var k = 0; k < ranges.length; k++)
      for (var i = ranges[k][0]; i <= ranges[k][1]; i++) f[i] = 1;
    return f;
  }

  function buildFlags(model, n) {
    var hl = rangesToFlags(normalizeRanges(model.highlight, n), n);
    var ul = rangesToFlags(normalizeRanges(model.underline, n), n);
    var em = rangesToFlags(normalizeRanges(model.emphasis, n), n);
    for (var i = 0; i < n; i++) {
      if (hl[i]) ul[i] = 1;
      if (!hl[i]) em[i] = 0;
    }
    return { highlight: hl, underline: ul, emphasis: em };
  }

  function flagsToRuns(flags, words) {
    var runs = [], cur = null;
    for (var i = 0; i < words.length; i++) {
      if (flags[i]) {
        if (cur && words[i].block === cur.block && i === cur.last + 1) cur.last = i;
        else { cur = { first: i, last: i, block: words[i].block }; runs.push(cur); }
      } else cur = null;
    }
    return runs;
  }

  function closeGaps(flags, words, maxGap) {
    var out = new Uint8Array(flags);
    var last = -1;
    for (var i = 0; i < words.length; i++) {
      if (!flags[i]) continue;
      if (last !== -1 && i - last - 1 > 0 && i - last - 1 <= maxGap && words[last].block === words[i].block) {
        for (var j = last + 1; j < i; j++) out[j] = 1;
      }
      last = i;
    }
    return out;
  }

  function trimRuns(r, maxWords) {
    var runs = r.map(function (x) { return [x[0], x[1]]; });
    function size() { var c = 0; runs.forEach(function (x) { c += x[1] - x[0] + 1; }); return c; }
    while (runs.length > 1 && size() > maxWords) {
      var li = 0;
      for (var i = 1; i < runs.length; i++) if (runs[i][1] - runs[i][0] > runs[li][1] - runs[li][0]) li = i;
      runs.splice(li, 1);
    }
    return runs;
  }

  function count(flags) { var c = 0; for (var i = 0; i < flags.length; i++) c += flags[i]; return c; }

  function parseKeySpec(spec, isMac) {
    var parts = String(spec || '').split('-').filter(Boolean);
    if (!parts.length) return null;
    var init = { altKey: false, shiftKey: false, ctrlKey: false, metaKey: false };
    var keyName = parts.pop();
    parts.forEach(function (m) {
      var l = m.toLowerCase();
      if (l === 'alt' || l === 'option') init.altKey = true;
      else if (l === 'shift') init.shiftKey = true;
      else if (l === 'ctrl' || l === 'control') init.ctrlKey = true;
      else if (l === 'meta' || l === 'cmd' || l === 'command') init.metaKey = true;
      else if (l === 'mod') { if (isMac) init.metaKey = true; else init.ctrlKey = true; }
    });
    var NAMED = { enter: ['Enter', 'Enter', 13], tab: ['Tab', 'Tab', 9], space: [' ', 'Space', 32], backspace: ['Backspace', 'Backspace', 8],
                  delete: ['Delete', 'Delete', 46], escape: ['Escape', 'Escape', 27], arrowup: ['ArrowUp', 'ArrowUp', 38], arrowdown: ['ArrowDown', 'ArrowDown', 40],
                  arrowleft: ['ArrowLeft', 'ArrowLeft', 37], arrowright: ['ArrowRight', 'ArrowRight', 39], home: ['Home', 'Home', 36], end: ['End', 'End', 35],
                  pageup: ['PageUp', 'PageUp', 33], pagedown: ['PageDown', 'PageDown', 34], insert: ['Insert', 'Insert', 45], minus: ['-', 'Minus', 189] };
    var nm = NAMED[keyName.toLowerCase()];
    var fm = /^f(\d{1,2})$/i.exec(keyName);
    if (nm) {
      init.key = nm[0]; init.code = nm[1]; init.keyCode = nm[2];
    } else if (fm && +fm[1] >= 1 && +fm[1] <= 12) {
      init.key = 'F' + fm[1];
      init.code = 'F' + fm[1];
      init.keyCode = 111 + +fm[1];
    } else if (keyName.length === 1) {
      var P = { '>': ['Period', 190], '.': ['Period', 190], '<': ['Comma', 188], ',': ['Comma', 188], '?': ['Slash', 191], '/': ['Slash', 191],
                ';': ['Semicolon', 186], ':': ['Semicolon', 186], '[': ['BracketLeft', 219], ']': ['BracketRight', 221], '\\': ['Backslash', 220],
                "'": ['Quote', 222], '"': ['Quote', 222], '=': ['Equal', 187], '+': ['Equal', 187], '`': ['Backquote', 192], '~': ['Backquote', 192] };
      if (P[keyName]) {
        init.key = keyName; init.code = P[keyName][0]; init.keyCode = P[keyName][1];
        if ('><?:"+~'.indexOf(keyName) !== -1) init.shiftKey = true;
      } else {
        init.key = init.shiftKey ? keyName.toUpperCase() : keyName.toLowerCase();
        init.code = /[a-z]/i.test(keyName) ? 'Key' + keyName.toUpperCase() : /\d/.test(keyName) ? 'Digit' + keyName : '';
        init.keyCode = keyName.toUpperCase().charCodeAt(0);
      }
    } else return null;
    init.which = init.keyCode;
    init.bubbles = true; init.cancelable = true; init.composed = true;
    return init;
  }

  function specFromEvent(ev) {
    var k = ev.key;
    if (!k || k === 'Dead' || k === 'Unidentified' || k === 'Control' || k === 'Shift' || k === 'Alt' || k === 'Meta' || k === 'AltGraph' || k === 'CapsLock') return '';
    var name;
    var code = ev.code || '';
    if (/^F\d{1,2}$/.test(k)) name = k;
    else if (ev.altKey && /^Key[A-Z]$/.test(code)) name = code.slice(3);
    else if (ev.altKey && /^Digit\d$/.test(code)) name = code.slice(5);
    else if (k === ' ') name = 'Space';
    else if (k === '-') name = 'Minus';
    else if (k.length === 1) name = k.length === 1 && /[a-z]/i.test(k) ? k.toUpperCase() : k;
    else name = k;
    var mods = [];
    if (ev.ctrlKey) mods.push('Ctrl');
    if (ev.altKey) mods.push('Alt');
    if (ev.shiftKey) mods.push('Shift');
    if (ev.metaKey) mods.push('Meta');
    return mods.concat(name).join('-');
  }

  function normText(s) { return String(s).replace(/\s+/g, ' ').trim(); }

  function blockOf(node, root) {
    var el = node.nodeType === 3 ? node.parentElement : node;
    while (el && el !== root) {
      var d = getComputedStyle(el).display;
      if (d.indexOf('inline') !== 0 && d !== 'contents') return el;
      el = el.parentElement;
    }
    return root;
  }

  function isWidgetText(tn, root) {
    var p = tn.parentElement;
    while (p && p !== root) {
      if (p.getAttribute && p.getAttribute('contenteditable') === 'false') return true;
      p = p.parentElement;
    }
    return false;
  }

  function textNodesOf(block, root) {
    var out = [];
    var w = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeValue.length && !isWidgetText(n, root)) out.push(n);
    }
    return out;
  }

  function blockTextOf(block, root) {
    return textNodesOf(block, root).map(function (n) { return n.nodeValue; }).join('');
  }

  function isStructuralBlock(el, citeTexts) {
    if (/^H[1-6]$/.test(el.tagName)) return true;
    var meta = String(el.getAttribute('class') || '') + ' ';
    for (var a = 0; a < el.attributes.length; a++) {
      var at = el.attributes[a];
      if (at.name.indexOf('data-') === 0 || at.name === 'class') meta += at.name + '=' + at.value + ' ';
    }
    if (/cite|undertag|analytic/i.test(meta)) return true;
    var txt = normText(el.textContent);
    if (txt.length < 700) {
      for (var c = 0; c < citeTexts.length; c++) {
        if (citeTexts[c] && txt.indexOf(citeTexts[c]) === 0) return true;
      }
    }
    return false;
  }

  function captureSelection(citeTexts) {
    var sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return { error: 'Select the card text first, then run Cut card.' };
    var range = sel.getRangeAt(0);
    var anc = range.commonAncestorContainer;
    var ancEl = anc.nodeType === 3 ? anc.parentElement : anc;
    var root = ancEl && ancEl.closest ? ancEl.closest('.ProseMirror') : null;
    if (!root) return { error: 'The selection is not inside a CardMirror document.' };

    var seen = [];
    var perBlock = new Map();
    var walker = document.createTreeWalker(anc.nodeType === 3 ? anc.parentNode : anc, NodeFilter.SHOW_TEXT, null);
    var node = walker.nextNode();
    while (node) {
      if (node.nodeValue.length && range.intersectsNode(node) && !isWidgetText(node, root)) {
        var blk = blockOf(node, root);
        var from = node === range.startContainer ? range.startOffset : 0;
        var to = node === range.endContainer ? range.endOffset : node.nodeValue.length;
        if (to > from) {
          var rec = perBlock.get(blk);
          if (!rec) { rec = { el: blk, parts: [] }; perBlock.set(blk, rec); seen.push(rec); }
          rec.parts.push({ node: node, from: from, to: to });
        }
      }
      node = walker.nextNode();
    }
    if (!seen.length) return { error: 'No text found in the selection.' };

    var blocks = [];
    seen.forEach(function (rec) {
      var tns = textNodesOf(rec.el, root);
      var full = tns.map(function (n) { return n.nodeValue; }).join('');
      var offs = new Map(), run = 0;
      tns.forEach(function (n) { offs.set(n, run); run += n.nodeValue.length; });
      var first = rec.parts[0], last = rec.parts[rec.parts.length - 1];
      if (!offs.has(first.node) || !offs.has(last.node)) return;
      var s = offs.get(first.node) + first.from;
      var e = offs.get(last.node) + last.to;
      if (isStructuralBlock(rec.el, citeTexts)) return;
      blocks.push({ el: rec.el, text: full, s: s, e: e });
    });
    if (!blocks.length) return { error: 'Only a tag or cite was selected. Select the card body.' };

    var words = tokenize(blocks.map(function (b) { return { text: b.text.slice(b.s, b.e), offset: b.s }; }));
    return { root: root, blocks: blocks, words: words };
  }

  function findClaim(root, range, api) {
    try {
      var ex = api.extractSelection();
      if (ex && ex.ok) {
        for (var i = 0; i < ex.items.length; i++) if (ex.items[i].kind === 'tag') return ex.items[i].text;
      }
    } catch (e) { }
    try {
      var anc = range.commonAncestorContainer;
      var el = anc.nodeType === 3 ? anc.parentElement : anc;
      while (el && el !== root) {
        var h = el.querySelector && el.querySelector('h4');
        if (h && normText(h.textContent)) return normText(h.textContent);
        el = el.parentElement;
      }
    } catch (e2) { }
    return '';
  }

  function resolveBlock(b, root) {
    if (b.el.isConnected && blockTextOf(b.el, root) === b.text) return b.el;
    var probe = b.text.slice(0, 40);
    var cands = root.querySelectorAll('p, li, td, th, div');
    for (var k = 0; k < cands.length; k++) {
      var c = cands[k];
      if (c.textContent.indexOf(probe) !== -1 && blockOf(c.firstChild || c, root) === c && blockTextOf(c, root) === b.text) return c;
    }
    return null;
  }

  function locate(el, root, pos, isEnd) {
    var tns = textNodesOf(el, root), run = 0;
    for (var k = 0; k < tns.length; k++) {
      var len = tns[k].nodeValue.length;
      if (isEnd ? (pos > run && pos <= run + len) : (pos >= run && pos < run + len)) return [tns[k], pos - run];
      run += len;
    }
    var lastN = tns[tns.length - 1];
    return lastN ? [lastN, lastN.nodeValue.length] : null;
  }

  function settle(ms) {
    return new Promise(function (res) { setTimeout(res, ms); });
  }

  function locateIn(tns, pos, isEnd) {
    var run = 0;
    for (var k = 0; k < tns.length; k++) {
      var len = tns[k].nodeValue.length;
      if (isEnd ? (pos > run && pos <= run + len) : (pos >= run && pos < run + len)) return [tns[k], pos - run];
      run += len;
    }
    var lastN = tns[tns.length - 1];
    return lastN ? [lastN, lastN.nodeValue.length] : null;
  }

  var MODS = [['Shift', 'ShiftLeft', 16], ['Control', 'ControlLeft', 17], ['Alt', 'AltLeft', 18], ['Meta', 'MetaLeft', 91]];

  function releaseKeys(target) {
    MODS.forEach(function (k) {
      target.dispatchEvent(new KeyboardEvent('keyup', { key: k[0], code: k[1], keyCode: k[2], which: k[2], bubbles: true, cancelable: true, composed: true }));
    });
  }

  function releaseMouse(root) {
    ['pointerup', 'mouseup'].forEach(function (t) {
      var Ctor = t === 'pointerup' ? PointerEvent : MouseEvent;
      [root, document].forEach(function (tg) { tg.dispatchEvent(new Ctor(t, { bubbles: true, cancelable: true, composed: true, buttons: 0, button: 0 })); });
    });
  }

  function pressKey(root, init) {
    var target = document.activeElement && root.contains(document.activeElement) ? document.activeElement : root;
    target.dispatchEvent(new KeyboardEvent('keydown', init));
    target.dispatchEvent(new KeyboardEvent('keyup', init));
    if (init.shiftKey || init.ctrlKey || init.altKey || init.metaKey) releaseKeys(target);
  }

  function lockInput() {
    var shield = document.createElement('div');
    shield.style.cssText = 'position:fixed;inset:0;z-index:2147483002;cursor:progress;background:transparent;';
    var types = ['keydown', 'keypress', 'beforeinput'];
    function stop(ev) { if (ev.isTrusted) { ev.preventDefault(); ev.stopImmediatePropagation(); } }
    types.forEach(function (t) { window.addEventListener(t, stop, true); });
    document.body.appendChild(shield);
    return function () {
      shield.remove();
      types.forEach(function (t) { window.removeEventListener(t, stop, true); });
    };
  }

  function joinText(tns) {
    var t = '';
    for (var i = 0; i < tns.length; i++) t += tns[i].nodeValue;
    return t;
  }

  async function applyRuns(ctx, runs, keyInit, delay) {
    var sel = window.getSelection();
    if (document.activeElement !== ctx.root) ctx.root.focus({ preventScroll: true });
    for (var k = 0; k < runs.length; k++) {
      var run = runs[k];
      var b = ctx.blocks[run.block];
      var el = b.el;
      var tns = el.isConnected ? textNodesOf(el, ctx.root) : null;
      if (!tns || joinText(tns) !== b.text) {
        el = resolveBlock(b, ctx.root);
        if (!el) continue;
        b.el = el;
        tns = textNodesOf(el, ctx.root);
      }
      var a = locateIn(tns, ctx.words[run.first].start, false);
      var z = locateIn(tns, ctx.words[run.last].end, true);
      if (!a || !z) continue;
      sel.setBaseAndExtent(a[0], a[1], z[0], z[1]);
      await settle(delay);
      pressKey(ctx.root, keyInit);
    }
  }

  function sleep(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

  async function insertAboveBlock(root, getBlock, text, keyInit) {
    var el = getBlock();
    if (!el) return 'nopos';
    var tns = textNodesOf(el, root);
    root.focus({ preventScroll: true });
    var sel = window.getSelection();
    var r = document.createRange();
    if (tns.length) r.setStart(tns[0], 0); else r.setStart(el, 0);
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);
    await settle(30);
    document.execCommand('insertParagraph');
    await settle(40);
    var orig = getBlock();
    var prev = orig ? orig.previousElementSibling : null;
    if (!prev) { sel.modify('move', 'backward', 'character'); }
    else {
      var r2 = document.createRange();
      r2.setStart(prev, 0); r2.collapse(true);
      sel.removeAllRanges(); sel.addRange(r2);
    }
    await settle(30);
    document.execCommand('insertText', false, text);
    await settle(40);
    if (root.textContent.indexOf(text.slice(-25)) === -1) { pasteText(root, text); await settle(70); }
    if (root.textContent.indexOf(text.slice(-25)) === -1) return 'failed';
    if (keyInit) { pressKey(root, keyInit); await settle(30); }
    return 'ok';
  }

  function insertTagBefore(ctx, b, text, keyInit) {
    var root = ctx.root;
    return insertAboveBlock(root, function () { return resolveBlock(b, root); }, text, keyInit);
  }

  function insertAboveAnchor(st, text, keyInit) {
    var root = st.root && st.root.isConnected ? st.root : document.querySelector('.ProseMirror');
    if (!root) return Promise.resolve('nopos');
    return insertAboveBlock(root, function () {
      if (st.startNode && st.startNode.isConnected) { var bl = blockOf(st.startNode, root); if (bl && bl !== root) return bl; }
      return findBlockByText(root, st.startBlockText) || findBlockWithTail(root, normText(st.raw || '').slice(0, 60));
    }, text, keyInit);
  }

  function finalizeEditor(root) {
    try {
      if (!root || !root.isConnected) root = document.querySelector('.ProseMirror');
      if (!root) return;
      var sel = window.getSelection();
      if (sel && sel.rangeCount && root.contains(sel.anchorNode)) sel.collapseToEnd();
      // ProseMirror clears its "Shift is held" flag only on a keyup whose keyCode is 16; the plain key name is not enough.
      releaseKeys(root);
      releaseMouse(root);
      root.blur();
      root.focus({ preventScroll: true });
      setTimeout(function () { releaseKeys(root); releaseMouse(root); }, 80);
      document.addEventListener('mousedown', function () { releaseKeys(root); }, { capture: true, once: true });
    } catch (e2) { }
  }

  var winListeners = [];
  function addWin(type, fn) { window.addEventListener(type, fn, true); winListeners.push([type, fn]); }
  var geminiCache = {};
  var gTimeout = 30, gFallback = '';

  function buildGeminiLadder(level) {
    var steps = [];
    if (level && level !== 'default') steps.push({ thinking: { thinkingLevel: level } });
    if (level === 'minimal' || level === 'low') steps.push({ thinking: { thinkingBudget: 0 } });
    steps.push({ thinking: null }, { thinking: null, json: false });
    return steps;
  }

  async function geminiRequest(opts, step) {
    var ctrl = new AbortController();
    var ms = opts.timeoutMs || gTimeout * 1000;
    var timer = setTimeout(function () { ctrl.abort(); }, ms);
    var gen = {};
    if (step.json !== false && !opts.plain) gen.responseMimeType = 'application/json';
    if (step.thinking) gen.thinkingConfig = step.thinking;
    var body = {
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: opts.messages
        ? opts.messages.map(function (m, i) {
            return { role: m.role, parts: [{ text: i === opts.messages.length - 1 && !opts.plain ? m.text + '\n\nReply with ONLY the JSON object (start with { end with }).' : m.text }] };
          })
        : [{ role: 'user', parts: [{ text: opts.user + '\n\nReply with ONLY the JSON object (start with { end with }).' }] }],
      generationConfig: gen,
    };
    try {
      var res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(opts.model) + ':generateContent', {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'x-goog-api-key': opts.apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      var text = '';
      try { text = await res.text(); } catch (e) { }
      var data = null;
      try { data = JSON.parse(text); } catch (e2) { }
      return { ok: res.ok, status: res.status, raw: text, data: data };
    } catch (err) {
      if (err && err.name === 'AbortError') { var te = new Error('Gemini did not answer within ' + Math.round(ms / 1000) + ' seconds.'); te.retryable = true; throw te; }
      if (err instanceof TypeError) throw new Error('Could not reach Gemini (network or CSP blocked the request).');
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  function pickGemini(data) {
    var cand = data && data.candidates && data.candidates[0];
    var parts = (cand && cand.content && cand.content.parts) || [];
    var text = parts.filter(function (p) { return p && typeof p.text === 'string' && !p.thought; }).map(function (p) { return p.text; }).join('');
    var blocked = data && data.promptFeedback && data.promptFeedback.blockReason;
    return { content: text, finish: (cand && cand.finishReason) || blocked || '' };
  }

  async function callGeminiOnce(opts) {
    var last = null;
    var level = opts.thinking || 'minimal';
    var ladder = buildGeminiLadder(level);
    var key = opts.model + '|' + level + (opts.plain ? '|p' : '');
    var start = Math.min(geminiCache[key] || 0, ladder.length - 1);
    var rate = 0;
    for (var a = start; a < ladder.length; a++) {
      var r = await geminiRequest(opts, ladder[a]);
      if (!r.ok) {
        var em = (r.data && r.data.error && r.data.error.message) || r.raw.slice(0, 180);
        if (r.status === 400 && /api key/i.test(em)) throw new Error('Gemini rejected the API key. Check it in CardMind: Settings. ' + em.slice(0, 100));
        if (r.status === 400 && a < ladder.length - 1) { last = 'Gemini 400: ' + em.slice(0, 160); continue; }
        if (r.status === 401 || r.status === 403) throw new Error('Gemini rejected the API key or this model is not allowed for it (' + r.status + '). ' + em.slice(0, 120));
        if (r.status === 404) throw new Error('Gemini could not find that model id. Check the model in CardMind: Settings. ' + em.slice(0, 120));
        if (r.status === 429) {
          if (/per day|daily|PerDay/i.test(r.raw)) { var de = new Error('Gemini free daily request limit reached for this model. Try another Gemini model in settings, or wait for the reset.'); de.retryable = true; throw de; }
          if (rate++ < 3) { await sleep(1500 * rate); a--; last = 'Gemini 429 (rate limited)'; continue; }
          var re = new Error('Gemini rate limit (429). Wait a moment and try again. ' + em.slice(0, 120)); re.retryable = true; throw re;
        }
        if (r.status >= 500) { var se = new Error('Gemini ' + r.status + ': ' + em.slice(0, 120)); se.retryable = true; throw se; }
        throw new Error('Gemini ' + r.status + ': ' + em.slice(0, 180));
      }
      var got = pickGemini(r.data);
      if (got.content.trim() && (opts.plain || extractJson(got.content))) { geminiCache[key] = a; return got.content; }
      last = got.content.trim()
        ? 'The model did not return JSON. It said: ' + got.content.trim().slice(0, 120)
        : 'Gemini returned nothing (finish reason: ' + (got.finish || 'unknown') + ').';
    }
    throw new Error(last || 'Gemini returned an empty response.');
  }

  async function callGemini(opts) {
    try { return await callGeminiOnce(opts); }
    catch (e) {
      if (!e || !e.retryable) throw e;
      var fb = gFallback && gFallback !== opts.model ? gFallback : '';
      if (!fb) { await sleep(1000); return callGeminiOnce(opts); }
      banner(opts.model + ' is busy or slow. Trying ' + fb + '.');
      try { return await callGeminiOnce(Object.assign({}, opts, { model: fb, thinking: 'minimal' })); }
      catch (e2) { e2.message = opts.model + ' failed (' + e.message + ') and so did ' + fb + ': ' + e2.message; throw e2; }
    }
  }

  function banner(msg) {
    try {
      console.log('[CardMind] ' + msg);
      var el = document.getElementById('card-cutter-banner');
      if (!el) {
        el = document.createElement('div');
        el.id = 'card-cutter-banner';
        el.style.cssText = 'position:fixed;top:14px;right:14px;z-index:2147483001;max-width:360px;padding:10px 14px;border-radius:8px;background:#222;color:#fff;font:13px/1.45 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.4);';
        (document.body || document.documentElement).appendChild(el);
      }
      el.textContent = msg;
      el.style.display = 'block';
      clearTimeout(el._t);
      el._t = setTimeout(function () { el.style.display = 'none'; }, 7000);
    } catch (e) { }
  }

  function notify(api, msg) {
    banner(msg);
    try { if (api && api.showToast) api.showToast(msg); } catch (e) { }
  }

  var running = false;

var activeSettingsApi = null;
  var unsubSettings = null;

  function defaultForSetting(key) {
    if (!definition || !Array.isArray(definition.settings)) return undefined;
    for (var i = 0; i < definition.settings.length; i++) {
      if (definition.settings[i].key === key) return definition.settings[i].default;
    }
    return undefined;
  }

  function bindSettingsApi(api) {
    if (!api || !api.settings) return;
    activeSettingsApi = api;
    if (typeof unsubSettings === 'function') {
      unsubSettings();
      unsubSettings = null;
    }
    if (typeof api.settings.onChanged === 'function') {
      unsubSettings = api.settings.onChanged(function (key, value) {
        if (key === 'theme') {
          applyTheme(api);
        } else if (PROMPT_KEYS.indexOf(key) !== -1) {
          loadPrompts(api);
        } else if (key === 'geminiTimeout' || key === 'geminiFallback') {
          modelCfg(api);
        } else if (key === 'ocEnabled' || key === 'ocPollMin' || key === 'ocUser' || key === 'ocPass' || key === 'ocBase') {
          ocSave({ token: null, expires: '' });
          if (key === 'ocEnabled' && value === true) {
            try { if (typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission(); } catch (e) { }
          }
          ocStart(api);
        } else if (key === 'ocShowPanel' || key === 'ocPanelPos') {
          ocRender(api);
        }
      });
    }
  }

  function cfg(api, key) {
    var src = (api && api.settings) ? api : (activeSettingsApi && activeSettingsApi.settings ? activeSettingsApi : null);
    if (src && src.settings && typeof src.settings.get === 'function') {
      try {
        var val = src.settings.get(key);
        if (val !== undefined) return val;
      } catch (e) { }
    }
    return defaultForSetting(key);
  }

  function openSettings(api) {
    bindSettingsApi(api);
    applyTheme(api);
    notify(api, 'Open Settings → Plugins and click the gear icon next to CardMind to configure settings.');
  }

  async function cutSelection(api, mode, opts) {
    opts = opts || {};
    mode = mode === 'highlight' ? 'highlight' : 'full';
    banner('CardMind: command started' + (mode === 'highlight' ? ' (highlight only).' : '.'));
    if (running) { notify(api, 'CardMind is already working on a card.'); return; }
    var mc = modelCfg(api);
    var apiKey = mc.apiKey, model = mc.model, thinking = mc.thinking;
    if (!apiKey || !model) {
      notify(api, 'CardMind: add your Gemini API key and model first, then run Cut card again.');
      openSettings(api);
      return;
    }

    var isMac = /Mac/i.test(navigator.platform || '');
    var keys = {
      highlight: parseKeySpec(cfg(api, 'highlightKey'), isMac),
      underline: parseKeySpec(cfg(api, 'underlineKey'), isMac),
      emphasis: parseKeySpec(cfg(api, 'emphasisKey'), isMac),
    };
    if (!keys.highlight || (mode === 'full' && (!keys.underline || !keys.emphasis))) {
      notify(api, 'CardMind: a mark key in the plugin settings is not valid (examples: F11, Alt-F10).');
      return;
    }

    var citeTexts = [];
    try {
      var ex = api.extractSelection();
      if (ex && ex.ok) citeTexts = ex.items.filter(function (i) { return i.kind === 'cite'; }).map(function (i) { return normText(i.text); });
    } catch (e) { }

    var cap = captureSelection(citeTexts);
    if (cap.error) { notify(api, 'CardMind: ' + cap.error); return; }
    var maxWords = Number(cfg(api, 'maxWords')) || 3000;
    if (cap.words.length < 8) { notify(api, 'CardMind: select more text (the card body).'); return; }
    if (cap.words.length > maxWords) {
      notify(api, 'CardMind: selection is ' + cap.words.length + ' words (limit ' + maxWords + '). Select a shorter card or raise the limit in settings.');
      return;
    }

    loadPrompts(api);
    running = true;
    try {
      var t0 = Date.now();
      var sel0 = window.getSelection();
      var claim = findClaim(cap.root, sel0.getRangeAt(0), api);
      var madeTag = '';
      if (opts.claim) claim = opts.claim;
      if (!claim) {
        notify(api, 'No tag found, writing one…');
        try {
          var tagRaw = await callGemini({ thinking: thinking, apiKey: apiKey, model: model, system: tagSystem(),
            user: 'TEXT:\n' + cap.words.map(function (w) { return w.text; }).join(' ').slice(0, 8000) });
          claim = formatTag(extractJson(tagRaw));
          if (claim) { madeTag = claim; notify(api, 'Tag used for the cut: "' + claim + '"'); }
        } catch (e3) { }
      }
      var strictness = String(cfg(api, 'strictness') || 'tightest');
      var extra = String(cfg(api, 'extraInstructions') || '');
      if (opts.instructions) extra = (extra ? extra + '\n' : '') + 'FOR THIS CARD: ' + opts.instructions;
      var retryThin = cfg(api, 'retryThin') === true;
      var twoPass = mode === 'full' && cfg(api, 'twoPass') === true;
      var chunkWords = Math.max(80, Number(cfg(api, 'chunkWords')) || 300);
      var parallel = cfg(api, 'parallelChunks') === true;
      var hlPct = Number(cfg(api, 'hlTarget')); if (!isFinite(hlPct) || hlPct <= 0) hlPct = 18;
      var ulPct = Number(cfg(api, 'ulTarget')); if (!isFinite(ulPct) || ulPct <= 0) ulPct = 50;
      var n = cap.words.length;
      var FLOOR = 0.6;
      var calls = 0;

      var chunks = splitChunks(cap.words, chunkWords);
      notify(api, 'Cutting ' + n + ' words' + (chunks.length > 1 ? ' in ' + chunks.length + ' parts' : '') + '…');

      async function ask(system, user) {
        calls++;
        var raw = await callGemini({ thinking: thinking, apiKey: apiKey, model: model, system: system, user: user });
        return unify(extractJson(raw));
      }
      function overNote(got, ceiling) {
        return '\n\nYOUR PREVIOUS HIGHLIGHT WAS WAY TOO LONG (' + got + ' words; the ceiling is ' + ceiling + '). Highlight ONLY the main ideas as short runs, no long stretches, no paragraphs. Redo it.';
      }
      function thinNote(what, got, want, prev) {
        return '\n\nYOUR PREVIOUS ' + what + ' WAS TOO THIN (' + got + ' words, target about ' + want + '): ' + prev +
          '. Return a fuller answer that keeps those ranges and adds the missing warrants, reasoning and impact as phrase-length runs.';
      }

      async function cutChunk(sub, prevRead) {
        var out = await cutCore(sub, prevRead);
        var t = computeTargets(sub.length, hlPct, ulPct);
        var size = count(rangesToFlags(out.highlight, n));
        if (size <= t.hl.hi * 1.4 || sub.length < 160) return out;
        var halves = splitChunks(sub, Math.ceil(sub.length / 2));
        if (halves.length < 2) return out;
        var merged = { highlight: [], underline: [], emphasis: [] }, carry = prevRead || '';
        for (var hi2 = 0; hi2 < halves.length; hi2++) {
          var part = await cutChunk(halves[hi2], carry);
          merged.highlight = merged.highlight.concat(part.highlight);
          merged.underline = merged.underline.concat(part.underline);
          merged.emphasis = merged.emphasis.concat(part.emphasis);
          var f2 = rangesToFlags(part.highlight, n), ws = [];
          for (var q2 = 0; q2 < halves[hi2].length; q2++) if (f2[halves[hi2][q2].i]) ws.push(halves[hi2][q2].text);
          carry = (carry + ' ' + ws.join(' ')).trim();
        }
        return merged;
      }

      async function cutCore(sub, prevRead) {
        var lo = sub[0].i, hi = sub[sub.length - 1].i;
        var t = computeTargets(sub.length, hlPct, ulPct);
        var base = cardMessage(claim, extra, sub, t, mode, prevRead);
        function R(v) { return clipRanges(normalizeRanges(v, n), lo, hi); }
        function hlSize(r) { return count(rangesToFlags(r, n)); }
        function ulSize(o) { return count(buildFlags(o, n).underline); }
        var out = { highlight: [], underline: [], emphasis: [] };

        if (mode === 'highlight' || twoPass) {
          var j1 = await ask(highlightSystem(strictness), base);
          var h = j1 ? R(j1.highlight) : [];
          if (!h.length) throw new Error('The model highlighted nothing. Try again or switch model.');
          if (hlSize(h) > t.hl.hi * 1.4) {
            var jo = await ask(highlightSystem(strictness), base + overNote(hlSize(h), t.hl.hi));
            var ho = jo ? R(jo.highlight) : [];
            if (ho.length && hlSize(ho) < hlSize(h)) h = ho;
            if (hlSize(h) > t.hl.hi * 1.4) h = trimRuns(h, Math.round(t.hl.hi * 1.4));
          }
          if (retryThin && hlSize(h) < t.hl.mid * FLOOR) {
            var j1b = await ask(highlightSystem(strictness), base + thinNote('HIGHLIGHT', hlSize(h), t.hl.mid, '{"h":"' + rangesToString(h) + '"}'));
            var h2 = j1b ? R(j1b.highlight) : [];
            if (hlSize(h2) > hlSize(h)) h = h2;
          }
          out.highlight = h;
          if (mode === 'highlight') return out;

          var hf = rangesToFlags(h, n), stitched = [];
          for (var i = lo; i <= hi; i++) if (hf[i]) stitched.push(sub[i - lo].text);
          var user2 = base + '\n\nHIGHLIGHT (index ranges): ' + rangesToString(h) + '\nREAD ALOUD: ' + stitched.join(' ');
          var j2 = await ask(underlineEmphasisSystem(), user2);
          if (!j2) throw new Error('The model did not return usable underline/emphasis. Try again or switch model.');
          out.underline = R(j2.underline); out.emphasis = R(j2.emphasis);
          if (retryThin && ulSize({ highlight: out.highlight, underline: out.underline }) < t.ul.mid * FLOOR) {
            var j2b = await ask(underlineEmphasisSystem(), user2 + thinNote('UNDERLINE', ulSize({ highlight: out.highlight, underline: out.underline }), t.ul.mid, '{"u":"' + rangesToString(out.underline) + '"}'));
            if (j2b && ulSize({ highlight: out.highlight, underline: R(j2b.underline) }) > ulSize({ highlight: out.highlight, underline: out.underline })) {
              out.underline = R(j2b.underline); out.emphasis = R(j2b.emphasis);
            }
          }
          return out;
        }

        var j = await ask(singlePassSystem(strictness), base);
        if (!j) throw new Error('The model did not return usable marks. Try again or switch model.');
        out.highlight = R(j.highlight); out.underline = R(j.underline); out.emphasis = R(j.emphasis);
        if (!out.highlight.length) throw new Error('The model highlighted nothing. Try again or switch model.');
        if (hlSize(out.highlight) > t.hl.hi * 1.4) {
          var jo2 = await ask(singlePassSystem(strictness), base + overNote(hlSize(out.highlight), t.hl.hi));
          if (jo2) {
            var no = { highlight: R(jo2.highlight), underline: R(jo2.underline), emphasis: R(jo2.emphasis) };
            if (no.highlight.length && hlSize(no.highlight) < hlSize(out.highlight)) out = no;
          }
          if (hlSize(out.highlight) > t.hl.hi * 1.4) out.highlight = trimRuns(out.highlight, Math.round(t.hl.hi * 1.4));
        }
        var h0 = hlSize(out.highlight), u0 = ulSize(out);
        if (retryThin && (h0 < t.hl.mid * FLOOR || u0 < t.ul.mid * FLOOR)) {
          var jb = await ask(singlePassSystem(strictness), base + thinNote('ANSWER', h0 + ' highlighted / ' + u0 + ' underlined', t.hl.mid + ' / ' + t.ul.mid,
            '{"h":"' + rangesToString(out.highlight) + '","u":"' + rangesToString(out.underline) + '","e":"' + rangesToString(out.emphasis) + '"}'));
          if (jb) {
            var nb = { highlight: R(jb.highlight), underline: R(jb.underline), emphasis: R(jb.emphasis) };
            if (nb.highlight.length && hlSize(nb.highlight) + ulSize(nb) > h0 + u0) out = nb;
          }
        }
        return out;
      }

      function readAloud(sub, r) {
        var f = rangesToFlags(r.highlight, n), o = [];
        for (var q = 0; q < sub.length; q++) if (f[sub[q].i]) o.push(sub[q].text);
        return o.join(' ');
      }
      var res;
      if (parallel || chunks.length < 2) {
        res = await mapSettled(chunks, 4, function (c) { return cutChunk(c, ''); });
      } else {
        res = [];
        var carry = '';
        for (var ci = 0; ci < chunks.length; ci++) {
          try {
            var v = await cutChunk(chunks[ci], carry);
            res.push({ ok: true, value: v });
            var ra = readAloud(chunks[ci], v);
            carry = (carry + ' ' + ra).trim();
            if (carry.length > 2500) carry = '… ' + carry.slice(-2500);
          } catch (e) { res.push({ ok: false, error: e }); }
        }
      }
      var okRes = res.filter(function (r) { return r.ok; });
      if (!okRes.length) throw res[0].error;
      var failed = res.length - okRes.length;
      var failMsg = failed ? (res.filter(function (r) { return !r.ok; })[0].error.message || '') : '';
      var all = { highlight: [], underline: [], emphasis: [] };
      okRes.forEach(function (r) {
        all.highlight = all.highlight.concat(r.value.highlight);
        all.underline = all.underline.concat(r.value.underline);
        all.emphasis = all.emphasis.concat(r.value.emphasis);
      });

      var flags = buildFlags(all, n);
      var hlN = count(flags.highlight);
      if (!hlN) throw new Error('The model highlighted nothing. Try again or switch model.');

      var tAi = Date.now();
      var delay = Math.max(0, Number(cfg(api, 'stepDelayMs')));
      if (!isFinite(delay)) delay = 8;
      var ctx = { root: cap.root, blocks: cap.blocks, words: cap.words };

      notify(api, 'Applying marks…');
      var tagNote = '', unlock = lockInput();
      try {
        if (mode === 'full') {
          flags.underline = closeGaps(flags.underline, cap.words, 2);
          await applyRuns(ctx, flagsToRuns(flags.underline, cap.words), keys.underline, delay);
        }
        await applyRuns(ctx, flagsToRuns(flags.highlight, cap.words), keys.highlight, delay);
        if (mode === 'full') await applyRuns(ctx, flagsToRuns(flags.emphasis, cap.words), keys.emphasis, delay);

        if (madeTag && cfg(api, 'insertTag') !== false) {
          var tkey = parseKeySpec(cfg(api, 'tagKey'), isMac);
          var tres = await insertTagBefore(ctx, cap.blocks[0], madeTag, tkey);
          tagNote = tres === 'ok'
            ? ' Tag inserted' + (tkey ? '' : ' (tag key in settings is not valid, so it is plain text)') + '.'
            : ' Could not insert the tag: ' + madeTag;
        }
      } finally {
        unlock();
        finalizeEditor(cap.root);
      }
      var tEnd = Date.now();
      notify(api, (mode === 'highlight'
        ? 'Highlighted ' + hlN + ' of ' + n + ' words (' + Math.round(100 * hlN / n) + '%).'
        : 'Cut done: ' + hlN + ' of ' + n + ' words highlighted (' + Math.round(100 * hlN / n) + '%), ' + count(flags.underline) + ' underlined, ' + count(flags.emphasis) + ' emphasized.') +
        ' AI ' + ((tAi - t0) / 1000).toFixed(1) + 's (' + calls + ' call' + (calls === 1 ? '' : 's') + '), marking ' + ((tEnd - tAi) / 1000).toFixed(1) + 's.' +
        tagNote + (failed ? ' ' + failed + ' of ' + res.length + ' parts failed (' + failMsg.slice(0, 80) + ').' : ''));
    } catch (err) {
      notify(api, 'CardMind: ' + (err && err.message ? err.message : String(err)));
    } finally {
      running = false;
    }
  }

  var pending = null;

  function modelCfg(api) {
    gTimeout = Math.max(5, Number(cfg(api, 'geminiTimeout')) || 30);
    var fbk = String(cfg(api, 'geminiFallback') || '').trim();
    gFallback = /^(none|off)$/i.test(fbk) ? '' : fbk;
    return {
      apiKey: String(cfg(api, 'geminiKey') || '').trim(),
      model: String(cfg(api, 'geminiModel') || '').trim(),
      thinking: String(cfg(api, 'geminiThinking') || 'minimal'),
    };
  }

  function loadPrompts(api) {
    custom.cut = String(cfg(api, 'promptCut') || '').trim();
    custom.respond = String(cfg(api, 'promptRespond') || '').trim();
    custom.tag = String(cfg(api, 'promptTag') || '').trim();
    custom.cite = String(cfg(api, 'promptCite') || '').trim();
    custom.chat = String(cfg(api, 'promptChat') || '').trim();
    custom.cx = String(cfg(api, 'promptCx') || '').trim();
    custom.par = String(cfg(api, 'promptParadigm') || '').trim();
    custom.scout = String(cfg(api, 'promptScout') || '').trim();
  }

  function grabSelection(api, noTag, rangeArg) {
    var sel = window.getSelection();
    var range;
    if (rangeArg) range = rangeArg;
    else {
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return { error: 'select some text first.' };
      range = sel.getRangeAt(0);
    }
    var anc = range.commonAncestorContainer;
    var el = anc.nodeType === 3 ? anc.parentElement : anc;
    var root = el && el.closest ? el.closest('.ProseMirror') : null;
    var text = (rangeArg ? range.toString() : sel.toString()).replace(/[ \t]+\n/g, '\n').trim();
    if (!text) return { error: 'select some text first.' };
    var tag = '';
    try {
      var ex = rangeArg ? null : api.extractSelection();
      if (ex && ex.ok) for (var i = 0; i < ex.items.length; i++) if (ex.items[i].kind === 'tag') { tag = normText(ex.items[i].text); break; }
    } catch (e) { }
    var raw = text;
    if (!noTag && tag && text.indexOf(tag) === -1) text = tag + '\n' + text;
    var lastText = null, firstText = null, endBlockText = '', startBlockText = '';
    try {
      var walker = document.createTreeWalker(anc.nodeType === 3 ? anc.parentNode : anc, NodeFilter.SHOW_TEXT, null);
      var nd = walker.nextNode();
      while (nd) {
        if (nd.nodeValue.trim() && range.intersectsNode(nd) && (!root || !isWidgetText(nd, root))) { if (!firstText) firstText = nd; lastText = nd; }
        nd = walker.nextNode();
      }
      if (lastText && root) endBlockText = normText(blockOf(lastText, root).textContent);
      if (firstText && root) startBlockText = normText(blockOf(firstText, root).textContent);
    } catch (e2) { }
    return { text: text, raw: raw, tag: tag, root: root, range: range.cloneRange(), startNode: firstText, startBlockText: startBlockText, endNode: lastText || range.endContainer, endBlockText: endBlockText, tail: normText(text).slice(-60) };
  }

  function findBlockByText(root, text) {
    if (!root || !text) return null;
    var cands = root.querySelectorAll('p, li, div');
    for (var k = 0; k < cands.length; k++) {
      if (normText(cands[k].textContent) === text && blockOf(cands[k].firstChild || cands[k], root) === cands[k]) return cands[k];
    }
    return null;
  }

  function findBlockWithTail(root, tail) {
    if (!root || !tail) return null;
    var cands = root.querySelectorAll('p, li, div'), hit = null;
    for (var k = 0; k < cands.length; k++) {
      var c = cands[k];
      if (normText(c.textContent).indexOf(tail) !== -1 && blockOf(c.firstChild || c, root) === c) hit = c;
    }
    return hit;
  }

  function lastTextBlock(root) {
    if (!root) return null;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), last = null, nd = walker.nextNode();
    while (nd) {
      if (nd.nodeValue.trim() && !isWidgetText(nd, root)) last = nd;
      nd = walker.nextNode();
    }
    return last ? blockOf(last, root) : null;
  }

  var panelEl = null, panelKey = null;
  function closePanel() {
    if (panelEl) { panelEl.remove(); panelEl = null; }
    if (panelKey) { window.removeEventListener('keydown', panelKey, true); panelKey = null; }
  }
  function cancelRespond() { closePanel(); pending = null; }

  function pieceWords(list) { var n = 0; list.forEach(function (x) { n += x.text.split(/\s+/).length; }); return n; }

  function addPiece(api, text, grab) {
    if (!pending) return;
    var list = pending[pending.side];
    text = String(text || '').trim();
    if (!text) return;
    if (list.length && list[list.length - 1].text === text) { notify(api, 'That is already added.'); return; }
    var maxW = Number(cfg(api, 'maxWords')) || 3000;
    if (pieceWords(list) + text.split(/\s+/).length > maxW) { notify(api, 'CardMind: that side would be over ' + maxW + ' words.'); return; }
    list.push({ text: text, grab: grab || null });
    renderPanel(api);
  }

  function addSelection(api) {
    var g = grabSelection(api);
    if (g.error) { notify(api, 'CardMind: ' + g.error); return; }
    addPiece(api, g.text, g);
  }

  function renderPanel(api) {
    if (!pending) return;
    applyTheme(api);
    var keepTyped = panelEl && panelEl.querySelector('textarea') ? panelEl.querySelector('textarea').value : '';
    closePanelOnly();
    var their = pending.side === 'their';
    var p = document.createElement('div');
    p.id = 'card-cutter-step2';
    p.style.cssText = themeVars() + 'position:fixed;bottom:18px;right:18px;z-index:2147483000;width:360px;max-height:80vh;overflow:auto;box-sizing:border-box;padding:14px;border-radius:10px;background:var(--cc-bg);color:var(--cc-fg);color-scheme:var(--cc-scheme);font:13px/1.45 system-ui,sans-serif;box-shadow:0 6px 28px rgba(0,0,0,.45);border:1px solid var(--cc-border2);';
    function el(tag, text, css) { var e = document.createElement(tag); if (text) e.textContent = text; if (css) e.style.cssText = css; return e; }
    p.appendChild(el('div', 'CardMind response: ' + (their ? 'step 1 of 2, THEIR argument' : 'step 2 of 2, YOUR position'), 'font-weight:600;font-size:15px;margin-bottom:6px;'));
    p.appendChild(el('div', 'Select text in the document and press the shortcut (or click Add selection) to add it to ' + (their ? 'their argument' : 'your position') +
      '. Add as many pieces as you like, or type some below.', 'margin-bottom:8px;line-height:1.4;'));
    var list = pending[pending.side];
    if (!list.length) p.appendChild(el('div', 'Nothing added yet.', 'color:var(--cc-muted);margin-bottom:8px;'));
    list.forEach(function (piece, idx) {
      var row = el('div', '', 'display:flex;gap:6px;align-items:flex-start;margin-bottom:4px;padding:4px 6px;background:var(--cc-panel);border-radius:4px;');
      var t = piece.text.replace(/\s+/g, ' ');
      row.appendChild(el('div', (idx + 1) + '. ' + t.slice(0, 80) + (t.length > 80 ? '…' : ''), 'flex:1;line-height:1.3;'));
      var x = el('button', '×', BTN_CSS + 'cursor:pointer;padding:0 6px;');
      x.title = 'Remove';
      x.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
      x.onclick = function () { list.splice(idx, 1); renderPanel(api); };
      row.appendChild(x);
      p.appendChild(row);
    });
    p.appendChild(el('div', 'Also in this side: ' + pieceWords(list) + ' words. Other side: ' + pieceWords(pending[their ? 'mine' : 'their']) + ' words.', 'color:var(--cc-muted);margin:6px 0;font-size:12px;'));
    var ta = el('textarea', '', 'width:100%;box-sizing:border-box;padding:5px 7px;font:inherit;color:var(--cc-fg);background:var(--cc-input);border:1px solid var(--cc-border2);border-radius:4px;');
    ta.rows = 3; ta.placeholder = 'Optional: type text to add to this side'; ta.value = keepTyped;
    p.appendChild(ta);
    var row2 = el('div', '', 'display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:8px;');
    function btn(label, fn, bold) {
      var b = el('button', label, BTN_CSS + 'padding:6px 12px;cursor:pointer;' + (bold ? 'font-weight:600;' : ''));
      b.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
      b.onclick = fn;
      row2.appendChild(b);
    }
    function takeTyped() { var v = ta.value.trim(); if (v) { ta.value = ''; addPiece(api, v, null); return true; } return false; }
    btn('Cancel', cancelRespond);
    btn('Add selection', function () { takeTyped(); addSelection(api); });
    if (their) {
      btn('Next: my position', function () { takeTyped(); if (!pending.their.length) { notify(api, 'Add their argument first (select it or type it).'); return; } pending.side = 'mine'; renderPanel(api); }, true);
    } else {
      btn('Back', function () { takeTyped(); pending.side = 'their'; renderPanel(api); });
      btn('Generate', function () { takeTyped(); respondFinish(api); }, true);
    }
    p.appendChild(row2);
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { p.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
    panelKey = function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); cancelRespond(); } };
    addWin('keydown', panelKey);
    document.body.appendChild(p);
    panelEl = p;
  }

  function closePanelOnly() {
    if (panelEl) { panelEl.remove(); panelEl = null; }
    if (panelKey) { window.removeEventListener('keydown', panelKey, true); panelKey = null; }
  }

  async function insertAfter(st, text) {
    var root = st.root && st.root.isConnected ? st.root : document.querySelector('.ProseMirror');
    if (!root) return { status: 'nopos' };
    var block = st.endNode && st.endNode.isConnected ? blockOf(st.endNode, root) : findBlockByText(root, st.endBlockText);
    if (!block || block === root) block = findBlockWithTail(root, st.tail);
    if (!block || block === root) block = lastTextBlock(root);
    if (!block || block === root) return { status: 'nopos' };
    var tns = textNodesOf(block, root);
    root.focus({ preventScroll: true });
    var sel = window.getSelection();
    var r = document.createRange();
    if (tns.length) r.setStart(tns[tns.length - 1], tns[tns.length - 1].nodeValue.length);
    else r.setStart(block, block.childNodes.length);
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);
    await settle(30);
    document.execCommand('insertParagraph');
    await settle(40);
    var cur = selBlock(root);
    if (!cur || cur === block) {
      pressKey(root, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true });
      await settle(40);
      cur = selBlock(root);
    }
    if (!cur || cur === block) return { status: 'nosplit' };
    document.execCommand('insertText', false, text);
    await settle(40);
    var nb = landedBlock(root, text);
    if (!nb) { pasteText(root, text); await settle(70); nb = landedBlock(root, text); }
    if (!nb) return { status: 'failed' };
    return { status: 'ok', root: root, block: nb };
  }

  function selBlock(root) {
    var a = window.getSelection().anchorNode, b = a ? blockOf(a, root) : null;
    return b && b !== root ? b : null;
  }

  function landedBlock(root, text) {
    var b = selBlock(root), tail = normText(text).slice(-30);
    return b && tail && normText(b.textContent).indexOf(tail) !== -1 ? b : null;
  }

  function pasteText(root, text) {
    try {
      var dt = new DataTransfer();
      dt.setData('text/plain', text);
      root.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    } catch (e) { }
  }

  async function markTokens(root, block, tokens, keyInit, delay) {
    var sel = window.getSelection();
    var tns = textNodesOf(block, root);
    var full = joinText(tns);
    var from = 0, done = 0;
    for (var k = 0; k < tokens.length; k++) {
      var tok = tokens[k];
      var idx = full.indexOf(tok, from);
      if (idx === -1 && tok.trim() !== tok) { tok = tok.trim(); idx = full.indexOf(tok, from); }
      if (idx === -1 || !tok) continue;
      if (!block.isConnected) { block = findBlockByText(root, normText(full)); if (!block) break; }
      tns = textNodesOf(block, root);
      if (joinText(tns) !== full) continue;
      var a = locateIn(tns, idx, false), z = locateIn(tns, idx + tok.length, true);
      if (!a || !z) continue;
      sel.setBaseAndExtent(a[0], a[1], z[0], z[1]);
      await settle(delay);
      pressKey(root, keyInit);
      from = idx + tok.length;
      done++;
    }
    return done;
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }

  async function respondStart(api) {
    if (pending) { addSelection(api); return; }
    if (running) { notify(api, 'CardMind is already working.'); return; }
    var mc = modelCfg(api);
    if (!mc.apiKey || !mc.model) {
      notify(api, 'CardMind: add your Gemini API key and model first.');
      openSettings(api);
      return;
    }
    pending = { side: 'their', their: [], mine: [] };
    var g = grabSelection(api);
    if (!g.error) {
      var maxW = Number(cfg(api, 'maxWords')) || 3000;
      if (g.text.split(/\s+/).length > maxW) { pending = null; notify(api, 'CardMind: that selection is over ' + maxW + ' words.'); return; }
      pending.their.push({ text: g.text, grab: g });
    }
    renderPanel(api);
    notify(api, pending.their.length ? 'Their argument added. Add more, or click "Next: my position".' : 'Select their argument and press the shortcut, or type it in the panel.');
  }

  async function respondFinish(api) {
    if (!pending || running) return;
    var st = pending;
    if (!st.mine.length) {
      var g2 = grabSelection(api);
      if (!g2.error) { st.side = 'mine'; st.mine.push({ text: g2.text, grab: g2 }); }
    }
    if (!st.their.length) { st.side = 'their'; renderPanel(api); notify(api, 'Add their argument first (select it or type it).'); return; }
    if (!st.mine.length) { st.side = 'mine'; renderPanel(api); notify(api, 'Add your position first (select it or type it).'); return; }
    closePanelOnly();
    pending = null;
    running = true;
    try {
      var mc = modelCfg(api);
      var words = parseInt(String(cfg(api, 'responseWords') || '').trim(), 10);
      if (!(words > 0)) words = 0;
      var extra = String(cfg(api, 'responseInstructions') || '');
      notify(api, 'Writing the response…');
      var t0 = Date.now();
      loadPrompts(api);
      var thinking = mc.thinking;
      var raw = await callGemini({ thinking: thinking, apiKey: mc.apiKey, model: mc.model,
        system: responseSystem(words),
        user: responseMessage(st.their.map(function (x) { return x.text; }), st.mine.map(function (x) { return x.text; }), extra) });
      var text = formatAnalytic(extractJson(raw));
      if (!text) throw new Error('The model returned no response text. Try again.');
      var isMac = /Mac/i.test(navigator.platform || '');
      var akey = parseKeySpec(cfg(api, 'analyticKey'), isMac);
      var anchor = {};
      for (var q = st.their.length - 1; q >= 0; q--) if (st.their[q].grab) { anchor = st.their[q].grab; break; }
      var ins, res, unlock = lockInput();
      try {
        ins = await insertAfter(anchor, text);
        res = ins.status;
        if (res === 'ok' && akey) { pressKey(ins.root, akey); await settle(30); }
      } finally {
        unlock();
        if (res === 'ok') finalizeEditor(ins.root);
      }
      var secs = ((Date.now() - t0) / 1000).toFixed(1);
      if (res === 'ok') {
        notify(api, 'Response inserted' + (akey ? ' and turned into an analytic' : '') + ' (' + secs + 's).' + (akey ? '' : ' The analytic key in settings is not valid, so it stays plain text.'));
      } else {
        var copied = await copyText(text);
        notify(api, 'Could not insert the response. ' + (copied ? 'It is copied to your clipboard: paste it where you want it.' : 'Here it is: ' + text.slice(0, 300)));
      }
    } catch (err) {
      notify(api, 'CardMind: ' + (err && err.message ? err.message : String(err)));
    } finally {
      running = false;
    }
  }

  async function citeRun(api) {
    if (pending) { notify(api, 'Finish or cancel the response step first.'); return; }
    if (running) { notify(api, 'CardMind is already working.'); return; }
    var mc = modelCfg(api);
    if (!mc.apiKey || !mc.model) { notify(api, 'CardMind: add your Gemini API key and model first.'); openSettings(api); return; }
    var isMac = /Mac/i.test(navigator.platform || '');
    var ckey = parseKeySpec(cfg(api, 'citeKey'), isMac);
    if (!ckey) { notify(api, 'CardMind: the cite key in settings is not valid (example: F8).'); return; }
    var g = grabSelection(api, true);
    if (g.error) { notify(api, 'CardMind cite: ' + g.error + ' (select the author / publication info).'); return; }
    return citeFromText(api, g.text, g);
  }

  async function citeFromText(api, text, anchor) {
    if (running) { notify(api, 'CardMind is already working.'); return; }
    var mc = modelCfg(api);
    if (!mc.apiKey || !mc.model) { notify(api, 'CardMind: add your Gemini API key and model first.'); return; }
    var isMac = /Mac/i.test(navigator.platform || '');
    var ckey = parseKeySpec(cfg(api, 'citeKey'), isMac);
    if (!ckey) { notify(api, 'CardMind: the cite key in settings is not valid (example: F8).'); return; }
    if (text.split(/\s+/).length > 600) { notify(api, 'CardMind cite: select just the author and publication info (under 600 words).'); return; }
    loadPrompts(api);
    running = true;
    try {
      notify(api, 'Making the cite…');
      var t0 = Date.now();
      var raw = await callGemini({ thinking: mc.thinking, apiKey: mc.apiKey, model: mc.model, plain: true,
        system: citeSystem(todayStr()), user: 'CITATION TO REFORMAT:\n' + text });
      var parsed = parseCiteReply(raw);
      if (!parsed.cite) throw new Error('The model returned no cite. Try again.');
      var unlock = lockInput(), ins, marked = 0;
      try {
        ins = await insertAfter(anchor || {}, parsed.cite);
        if (ins.status !== 'ok') {
          var copied = await copyText(parsed.cite);
          notify(api, 'Could not insert the cite. ' + (copied ? 'It is copied to your clipboard: paste it where you want it.' : 'Here it is: ' + parsed.cite.slice(0, 300)));
          return;
        }
        var delay = Math.max(0, Number(cfg(api, 'stepDelayMs')));
        if (!isFinite(delay)) delay = 8;
        marked = ins.block ? await markTokens(ins.root, ins.block, parsed.tokens, ckey, delay) : 0;
      } finally {
        unlock();
        if (ins && ins.status === 'ok') finalizeEditor(ins.root);
      }
      notify(api, 'Cite inserted' + (marked ? ' with ' + marked + ' mark' + (marked === 1 ? '' : 's') + ' on the author and date' : ' (could not mark the author and date, select them and press your cite key)') +
        ' (' + ((Date.now() - t0) / 1000).toFixed(1) + 's).');
    } catch (err) {
      notify(api, 'CardMind: ' + (err && err.message ? err.message : String(err)));
    } finally {
      running = false;
    }
  }


  function cxSystem(series) {
    return [
      custom.cx || CX_DEFAULT,
      'Write about ' + series + ' series of questions (fewer if the text does not support that many). Each series has one opening question and 2 to 4 follow-ups. These are attack questions for me to ask them, not questions that help them explain themselves.',
      'Each series also has a short "aim": the concession or weakness it is driving at, in under 15 words.',
      'Reply with ONLY a JSON object: {"series":[{"aim":"what this series proves","q":"opening question","followups":["follow-up 1","follow-up 2"]}]}',
    ].join('\n');
  }

  function formatCx(obj) {
    var list = obj && Array.isArray(obj.series) ? obj.series : obj && Array.isArray(obj.questions) ? obj.questions : [];
    var clean = function (x) { return String(x == null ? '' : x).replace(/\*\*|__|`/g, '').replace(/\s*\n+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim(); };
    var out = [];
    list.forEach(function (it) {
      var q = clean(typeof it === 'string' ? it : it && (it.q || it.question));
      if (!q) return;
      var fu = it && Array.isArray(it.followups || it.followUps) ? (it.followups || it.followUps).map(clean).filter(Boolean) : [];
      var n = out.length + 1, aim = clean(it && it.aim);
      out.push('CX ' + n + (aim ? ' (' + aim.replace(/[.\s]+$/, '') + ')' : '') + ': ' + q + (fu.length ? ' ' + fu.map(function (f, i) { return n + String.fromCharCode(97 + i) + '. ' + f; }).join(' ') : ''));
    });
    return out;
  }

  async function cxRun(api) {
    if (running) { notify(api, 'CardMind is already working.'); return; }
    var mc = modelCfg(api);
    if (!mc.apiKey || !mc.model) { notify(api, 'CardMind: add your Gemini API key and model first.'); openSettings(api); return; }
    var g = grabSelection(api, true);
    if (g.error) { notify(api, 'CardMind CX: ' + g.error); return; }
    var maxW = Number(cfg(api, 'maxWords')) || 3000;
    if (g.text.split(/\s+/).length > maxW) { notify(api, 'CardMind: that selection is over ' + maxW + ' words.'); return; }
    running = true;
    try {
      loadPrompts(api);
      var series = Math.min(10, Math.max(1, parseInt(cfg(api, 'cxSeries'), 10) || 4));
      var extra = String(cfg(api, 'cxInstructions') || '').trim();
      notify(api, 'Writing cross-examination questions…');
      var t0 = Date.now();
      var thinking = mc.thinking;
      var raw = await callGemini({ thinking: thinking, apiKey: mc.apiKey, model: mc.model, system: cxSystem(series),
        user: 'SELECTED TEXT:\n' + g.text + (extra ? '\n\nEXTRA INSTRUCTIONS:\n' + extra : '') });
      var lines = formatCx(extractJson(raw));
      if (!lines.length) throw new Error('The model returned no questions. Try again.');
      var akey = parseKeySpec(cfg(api, 'analyticKey'), /Mac/i.test(navigator.platform || ''));
      var anchor = g, done = 0, root = null, unlock = lockInput();
      try {
        for (var i = 0; i < lines.length; i++) {
          var ins = await insertAfter(anchor, lines[i]);
          if (ins.status !== 'ok') break;
          root = ins.root;
          if (akey) { pressKey(ins.root, akey); await settle(30); }
          done++;
          var tns = ins.block ? textNodesOf(ins.block, ins.root) : [];
          if (!tns.length) break;
          anchor = { root: ins.root, endNode: tns[tns.length - 1] };
        }
      } finally {
        unlock();
        if (root) finalizeEditor(root);
      }
      var secs = ((Date.now() - t0) / 1000).toFixed(1);
      if (done === lines.length) notify(api, 'Inserted ' + done + ' CX series as analytics (' + secs + 's).');
      else {
        var rest = lines.slice(done).join('\n\n');
        var copied = await copyText(rest);
        notify(api, 'Inserted ' + done + ' of ' + lines.length + '. ' + (copied ? 'The rest is on your clipboard.' : 'The rest: ' + rest.slice(0, 300)));
      }
    } catch (err) {
      notify(api, 'CardMind: ' + (err && err.message ? err.message : String(err)));
    } finally {
      running = false;
    }
  }

  var OC_LS = 'cardmind-oc';
  var OC = { rounds: [], round: null, timer: null, fails: 0, hidden: false, busy: false, error: '', override: null, pin: '' };
  function looseKey(r) { return ocCompact([r.tournament, r.round, r.opponent].join('|')); }
  function ocStore() { try { return JSON.parse(localStorage.getItem(OC_LS) || 'null') || {}; } catch (e) { return {}; } }
  function ocSave(patch) {
    var o = ocStore();
    Object.keys(patch).forEach(function (k) { o[k] = patch[k]; });
    try { localStorage.setItem(OC_LS, JSON.stringify(o)); } catch (e) { }
    return o;
  }
  function ocPick(o, keys) {
    for (var i = 0; i < keys.length; i++) if (o && o[keys[i]] != null && o[keys[i]] !== '') return o[keys[i]];
    return undefined;
  }
  function ocStr(v) {
    if (v == null) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v).trim();
    if (Array.isArray(v)) return v.map(ocStr).filter(Boolean).join(', ');
    return ocStr(ocPick(v, ['name', 'display', 'code', 'full_name', 'fullName', 'label'])) || [ocStr(v.first), ocStr(v.last)].filter(Boolean).join(' ');
  }
  function normalizeRound(r) {
    var side = ocStr(ocPick(r, ['side', 'Side']));
    side = /^a/i.test(side) ? 'Aff' : /^n/i.test(side) ? 'Neg' : side;
    var j = ocPick(r, ['judge', 'judges', 'judge_name']);
    var judges = (Array.isArray(j) ? j.map(ocStr) : ocStr(j).split(/\s*(?:,|;|\band\b|\/)\s*/)).filter(Boolean);
    return {
      tournament: ocStr(ocPick(r, ['tournament', 'tournament_name', 'tournamentName'])),
      round: ocStr(ocPick(r, ['round', 'round_name', 'roundName', 'label'])),
      side: side,
      opponent: ocStr(ocPick(r, ['opponent', 'opponent_name', 'opponentName', 'against'])),
      judges: judges,
      start: ocStr(ocPick(r, ['start', 'start_time', 'startTime'])),
    };
  }
  function roundKey(r) { return [r.tournament, r.round, r.side, r.opponent].join('|'); }
  function ocList(d) {
    if (Array.isArray(d)) return d;
    if (d && Array.isArray(d.rounds)) return d.rounds;
    if (d && Array.isArray(d.data)) return d.data;
    return [];
  }

  function ocCreds(api) {
    if (OC.override) return OC.override;
    var base = String(cfg(api, 'ocBase') || 'https://api.opencaselist.com/v1').trim().replace(/\/+$/, '');
    return { user: String(cfg(api, 'ocUser') || '').trim(), pass: String(cfg(api, 'ocPass') || ''), base: base };
  }

  async function ocFetch(url, init) {
    try { return await fetch(url, init); }
    catch (e) { throw new Error('Could not reach OpenCaselist. The browser blocked the request (CORS) or you are offline.'); }
  }

  async function ocLogin(api) {
    var c = ocCreds(api);
    if (!c.user || !c.pass) throw new Error('Not logged in to OpenCaselist. Add your username and password in settings.');
    var res = await ocFetch(c.base + '/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: c.user, password: c.pass, remember: true }) });
    var data = null;
    try { data = await res.json(); } catch (e) { }
    if (!res.ok || !data || !data.token) throw new Error((data && data.message) || 'OpenCaselist login failed (' + res.status + ').');
    ocSave({ token: data.token, expires: data.expires || '' });
    return data.token;
  }

  async function ocTry(c, path) {
    return ocFetch(c.base + path, { headers: { Authorization: 'Bearer ' + (ocStore().token || ''), Accept: 'application/json' } });
  }

  async function ocRequest(api, path) {
    var c = ocCreds(api), st = ocStore();
    if (!st.token || (st.expires && Date.now() >= Date.parse(st.expires))) await ocLogin(api);
    var res = await ocTry(c, path);
    if (res.status === 401 || res.status === 403) {
      await ocLogin(api);
      res = await ocTry(c, path);
    }
    var data = null;
    try { data = await res.json(); } catch (e) { }
    if (res.status === 401 || res.status === 403) throw new Error('OpenCaselist rejected the login token (' + res.status + '). Check your username and password.');
    if (!res.ok) throw new Error((data && data.message) || 'OpenCaselist error ' + res.status + ' for ' + path + '.');
    return data;
  }

  function ocAlert(api, msg) {
    notify(api, msg);
    try { if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification('CardMind', { body: msg }); } catch (e) { }
  }

  function ocEl(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text != null) e.textContent = text;
    return e;
  }

  function ocJudgeText(r) { return r.judges.length ? r.judges.join(', ') : 'judge not posted'; }

  function refocusEditor() {
    var a = document.activeElement;
    if (a && a !== document.body) return;
    var root = null;
    if (lastDocRange) { var n = lastDocRange.commonAncestorContainer, el = n.nodeType === 3 ? n.parentElement : n; root = el && el.closest && el.closest('.ProseMirror'); }
    if (!root || !root.isConnected) root = document.querySelector('.ProseMirror');
    if (root) root.focus({ preventScroll: true });
  }

  function cmReset(api) {
    winListeners.forEach(function (l) { window.removeEventListener(l[0], l[1], true); });
    winListeners = [];
    ['card-cutter-settings', 'card-cutter-step2', 'cardmind-oc-bar', 'cardmind-par', 'cardmind-scout', 'cardmind-manual', 'card-cutter-banner'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    running = false; OC.busy = false;
    var root = document.querySelector('.ProseMirror');
    finalizeEditor(root);
    notify(api, 'CardMind windows closed and the editor refocused.');
  }

  function ocSetRound(r, manual) {
    OC.round = r; OC.manual = !!manual;
    if (!r) { ocSave({ round: null, roundManual: false }); return; }
    var k = roundKey(r), h = (ocStore().history || []).filter(function (x) { return x.key !== k; });
    h.unshift({ key: k, tournament: r.tournament, round: r.round, side: r.side, opponent: r.opponent, judges: r.judges, ts: Date.now() });
    ocSave({ round: r, roundManual: !!manual, history: h.slice(0, 40) });
  }

  function ocRestore() {
    var st = ocStore();
    OC.hidden = !!st.hidden;
    if (st.round && st.round.opponent !== undefined && (st.ended || []).indexOf(looseKey(st.round)) === -1) { OC.round = st.round; OC.manual = !!st.roundManual; }
  }

  function ocExitNow(api, saved) {
    var st = ocStore(), k = OC.round ? roundKey(OC.round) : '', par = st.par || {}, sc = st.scout || {};
    [k, 'manual'].forEach(function (x) { if (x) { delete par[x]; delete sc[x]; } });
    var lk = OC.round ? looseKey(OC.round) : '';
    ocSave({ par: par, scout: sc, exited: k, ended: (st.ended || []).filter(function (x) { return x !== lk; }).concat(lk ? [lk] : []).slice(-300) });
    OC.pin = '';
    ocSetRound(null);
    OC.hidden = false;
    ['cardmind-oc-bar', 'cardmind-par', 'cardmind-scout', 'cardmind-manual'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    notify(api, (saved ? 'Round saved to your portfolio. ' : 'Round ended. ') + 'The chat no longer has round, paradigm or scouting context.');
  }

  function ocExit(api) {
    var r = OC.round;
    if (!r) { ocExitNow(api, false); return; }
    pfResultModal(api, pfNewRecord(r), {
      title: 'End round',
      sub: 'Record the decision and any RFDs. It is saved to your portfolio on this device.',
      skipLabel: 'End without saving',
      onSkip: function () { ocExitNow(api, false); refocusEditor(); },
      onSave: function () { ocExitNow(api, true); refocusEditor(); },
    });
  }

  function ocRender(api) {
    if (typeof document === 'undefined') return;
    ['cardmind-oc-bar', 'cardmind-oc-tab'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    var r = OC.round;
    if (!r || cfg(api, 'ocShowPanel') === false) return;
    var bottom = cfg(api, 'ocPanelPos') === 'bottom';
    var edge = (bottom ? 'bottom:0;' : 'top:0;');
    function keys(el) { ['keydown', 'keyup', 'keypress'].forEach(function (t) { el.addEventListener(t, function (ev) { ev.stopPropagation(); }); }); }
    if (OC.hidden) {
      var tab = ocEl('div', themeVars() + 'position:fixed;' + edge + 'left:50%;transform:translateX(-50%);z-index:2147482900;padding:0 16px;height:16px;line-height:16px;font-size:11px;cursor:pointer;user-select:none;background:var(--cc-bg);color:var(--cc-muted);border:1px solid var(--cc-border);' + (bottom ? 'border-bottom:0;border-radius:8px 8px 0 0;' : 'border-top:0;border-radius:0 0 8px 8px;'), bottom ? '▴' : '▾');
      tab.id = 'cardmind-oc-tab';
      tab.title = 'Show round';
      tab.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
      tab.onclick = function () { OC.hidden = false; ocSave({ hidden: false }); ocRender(api); };
      document.body.appendChild(tab);
      return;
    }
    var bar = ocEl('div', themeVars() + 'position:fixed;' + edge + 'left:0;right:0;z-index:2147482900;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 12px;box-sizing:border-box;padding:4px 12px;min-height:32px;cursor:pointer;background:var(--cc-bg);color:var(--cc-fg);color-scheme:var(--cc-scheme);' + (bottom ? 'border-top:' : 'border-bottom:') + '1px solid var(--cc-border);font:13px/1.45 system-ui,sans-serif;');
    bar.id = 'cardmind-oc-bar';
    bar.title = 'Click to hide';
    keys(bar);
    bar.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
    bar.onclick = function (ev) {
      if (ev.target.closest && ev.target.closest('button')) return;
      OC.hidden = true; ocSave({ hidden: true }); ocRender(api);
    };
    var where = [r.tournament, r.round].filter(Boolean).join(' ');
    if (where) bar.appendChild(ocEl('span', 'color:var(--cc-muted);', where));
    if (r.side) bar.appendChild(ocEl('span', 'padding:0 8px;border-radius:10px;background:var(--cc-accent);color:var(--cc-accentfg);font-weight:600;font-size:12px;', r.side));
    bar.appendChild(ocEl('span', 'color:var(--cc-muted);', 'vs'));
    bar.appendChild(ocEl('span', 'font-weight:600;', r.opponent || 'opponent not posted'));
    bar.appendChild(ocEl('span', 'color:var(--cc-muted);', 'Judge: ' + ocJudgeText(r)));
    function btn(label, fn) {
      var b = ocEl('button', 'background:transparent;color:var(--cc-fg);border:0;border-radius:4px;padding:2px 8px;font:inherit;font-size:12px;cursor:pointer;opacity:.8;', label);
      b.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
      b.addEventListener('mouseenter', function () { b.style.background = 'var(--cc-panel)'; b.style.opacity = '1'; });
      b.addEventListener('mouseleave', function () { b.style.background = 'transparent'; b.style.opacity = '.8'; });
      b.onclick = fn;
      bar.appendChild(b);
    }
    if (OC.rounds.length > 1 && !OC.manual) {
      btn('Switch (' + OC.rounds.length + ')', function () {
        var at = 0;
        OC.rounds.forEach(function (x, i) { if (roundKey(x) === roundKey(OC.round)) at = i; });
        var next = OC.rounds[(at + 1) % OC.rounds.length];
        OC.pin = roundKey(next);
        ocSetRound(next, false);
        ocRender(api);
      });
    }
    btn('Scout', function () { ocScout(api); });
    btn('Paradigms', function () { ocParadigmPanel(api); });
    btn('Portfolio', function () { pfPortfolio(api); });
    btn('End round', function () { ocExit(api); });
    document.body.appendChild(bar);
  }

  function ocFinished(withEnded) {
    var m = {};
    PF.rounds.forEach(function (r) { m[looseKey(r)] = 1; });
    if (withEnded) (ocStore().ended || []).forEach(function (k) { m[k] = 1; });
    return m;
  }

  async function ocPoll(api, manual) {
    if (OC.busy) return;
    OC.busy = true;
    try {
      var all = ocList(await ocRequest(api, '/tabroom/rounds?current=true')).map(normalizeRound);
      OC.fails = 0; OC.error = '';
      if (!PF.loaded) await pfRefresh();
      var done = ocFinished(!manual);
      var live = all.filter(function (r) { return !done[looseKey(r)]; }).sort(function (a, b) { return Date.parse(b.start) - Date.parse(a.start) || 0; });
      OC.rounds = live;
      var seen = ocStore().seen || [];
      var fresh = live.filter(function (r) { return seen.indexOf(roundKey(r)) === -1; });
      if (fresh.length) {
        ocSave({ seen: seen.concat(fresh.map(roundKey)).slice(-120), hidden: false });
        OC.hidden = false;
        fresh.slice().reverse().forEach(function (r) {
          ocAlert(api, 'New round: ' + (r.side ? r.side + ' ' : '') + 'vs ' + (r.opponent || 'opponent TBD') + ' - ' + ocJudgeText(r) + '.');
        });
      }
      if (OC.manual && !manual) return;
      if (manual) OC.pin = '';
      var pick = live.filter(function (r) { return roundKey(r) === OC.pin; })[0] || live[0] || null;
      ocSetRound(pick, false);
      if (manual && !fresh.length) {
        notify(api, pick ? 'Current round: ' + (pick.side ? pick.side + ' ' : '') + 'vs ' + (pick.opponent || 'opponent TBD') + ' - ' + ocJudgeText(pick) + '.' : 'No unfinished current round found on OpenCaselist right now.');
      }
      ocRender(api);
    } catch (err) {
      OC.fails++; OC.error = err.message || String(err);
      if (manual || OC.fails === 1) notify(api, 'OpenCaselist: ' + OC.error);
      if (OC.fails >= 5 && OC.timer) { clearInterval(OC.timer); OC.timer = null; notify(api, 'OpenCaselist polling stopped after 5 failures. Check settings and use "check for my round" to retry.'); }
    } finally { OC.busy = false; }
  }

  function ocStart(api) {
    if (OC.timer) { clearInterval(OC.timer); OC.timer = null; }
    OC.fails = 0;
    if (cfg(api, 'ocEnabled') !== true) { if (!OC.manual) OC.round = null; ocRender(api); return; }
    var c = ocCreds(api);
    if (!c.user || !c.pass) return;
    var mins = Math.max(1, Number(cfg(api, 'ocPollMin')) || 2);
    setTimeout(function () { ocPoll(api, false); }, 1500);
    OC.timer = setInterval(function () { ocPoll(api, false); }, mins * 60000);
  }

  async function ocTest(api, creds, out) {
    OC.override = creds;
    ocSave({ token: null, expires: '' });
    try {
      out.textContent = 'Logging in...';
      await ocLogin(api);
      out.textContent = 'Logged in. Fetching rounds...';
      var cur = ocList(await ocRequest(api, '/tabroom/rounds?current=true')).map(normalizeRound);
      var msg = 'Connected. ' + cur.length + ' current round' + (cur.length === 1 ? '' : 's') + '.';
      if (cur.length) msg += ' Latest: ' + (cur[0].side || '?') + ' vs ' + (cur[0].opponent || '?') + ', judge ' + ocJudgeText(cur[0]) + '.';
      else msg += ' (None is normal outside a tournament.)';
      out.style.color = 'var(--cc-good)';
      out.textContent = msg;
    } catch (e) {
      out.style.color = 'var(--cc-bad)';
      out.textContent = e.message || String(e);
    } finally { OC.override = null; }
  }

  function roundContext() {
    var r = OC.round, st = ocStore(), k = r ? roundKey(r) : 'manual', out = [];
    if (r) out.push('ROUND CONTEXT: the user is ' + (r.side || 'a side not known') + ' against ' + (r.opponent || 'an unknown opponent') + (r.tournament ? ' at ' + r.tournament : '') + (r.round ? ', ' + r.round : '') + '. Judge(s): ' + ocJudgeText(r) + '.');
    var p = st.par && st.par[k], sc = st.scout && st.scout[k];
    if (p && p.summary) out.push('JUDGE PARADIGM SUMMARY (from paradigms the user pasted):\n' + p.summary);
    var hist = pfHistoryText(r);
    if (hist) out.push('YOUR HISTORY WITH THESE JUDGES AND THIS OPPONENT (from your saved rounds):\n' + hist);
    if (sc) out.push('OPPONENT ROUND REPORTS (what they have read before):\n' + sc);
    if (out.length) out.push('Use this round context when it is relevant to the question (strategy, wording for the judge, what to expect). Do not bring it up otherwise.');
    return out.join('\n\n');
  }

  async function ocSummarize(api, kind, system, user) {
    var mc = modelCfg(api);
    if (!mc.apiKey || !mc.model) { notify(api, 'CardMind: add your Gemini API key and model first.'); openSettings(api); return null; }
    loadPrompts(api);
    var raw = await callGemini({ thinking: mc.thinking, apiKey: mc.apiKey, model: mc.model, system: system + '\nReply with ONLY a JSON object: {"summary":"the full text, with line breaks as \\n"}', user: user });
    var o = extractJson(raw);
    var t = o && typeof o.summary === 'string' ? o.summary : o && Array.isArray(o.summary) ? o.summary.join('\n') : '';
    t = t.replace(/\*\*|__|`/g, '').trim();
    if (!t) throw new Error('The model returned no ' + kind + '. Try again.');
    return t;
  }


  function ocManual(api) {
    var old = document.getElementById('cardmind-manual');
    if (old) old.remove();
    var cur = OC.round || { tournament: 'Practice Tournament', round: 'Round 1', side: 'Aff', opponent: 'Test Opponent AB', judges: ['Jane Doe', 'Sam Lee'] };
    var ov = ocEl('div', themeVars() + 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;font:13px/1.45 system-ui,sans-serif;');
    ov.id = 'cardmind-manual';
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { ov.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
    var box = ocEl('div', 'background:var(--cc-bg);color:var(--cc-fg);color-scheme:var(--cc-scheme);border:1px solid var(--cc-border2);border-radius:10px;padding:18px 20px;width:min(480px,92vw);max-height:88vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.4);');
    box.appendChild(ocEl('div', 'font-size:15px;font-weight:600;margin-bottom:4px;', 'Set a round manually'));
    box.appendChild(ocEl('div', 'color:var(--cc-muted);margin-bottom:10px;', 'For testing or any round that is not current. It works without OpenCaselist; the round panel, paradigms and chat use it until you check for a real round.'));
    var fields = {};
    function field(key, label, val) {
      var l = ocEl('div', 'font-size:12px;color:var(--cc-muted);margin:6px 0 2px;', label);
      var i = ocEl('input', 'width:100%;box-sizing:border-box;padding:5px 7px;font:inherit;background:var(--cc-input);color:var(--cc-fg);border:1px solid var(--cc-border2);border-radius:4px;');
      i.value = val || '';
      box.appendChild(l); box.appendChild(i);
      fields[key] = i;
    }
    function fill(r) {
      fields.tournament.value = r.tournament || ''; fields.round.value = r.round || ''; fields.side.value = r.side || '';
      fields.opponent.value = r.opponent || ''; fields.judges.value = (r.judges || []).join(', ');
    }
    field('tournament', 'Tournament', cur.tournament);
    field('round', 'Round', cur.round);
    field('side', 'Your side (Aff or Neg)', cur.side);
    field('opponent', 'Opponent (school and team as on Tabroom, e.g. Free State WaCh)', cur.opponent);
    field('judges', 'Judges (comma separated)', cur.judges.join(', '));
    var hist = ocStore().history || [];
    if (hist.length) {
      var hs = ocEl('select', 'width:100%;margin-top:10px;padding:4px;font:inherit;background:var(--cc-input);color:var(--cc-fg);border:1px solid var(--cc-border2);border-radius:4px;');
      hs.appendChild(ocEl('option', '', 'Recent rounds saved on this device (' + hist.length + ')'));
      hist.forEach(function (h, i) {
        var o = ocEl('option', '', [h.tournament, h.round, h.side, 'vs ' + (h.opponent || '?')].filter(Boolean).join(' '));
        o.value = String(i); hs.appendChild(o);
      });
      hs.onchange = function () { if (hs.value !== '' && hist[+hs.value]) fill(hist[+hs.value]); };
      box.appendChild(hs);
    }
    var pastBox = ocEl('div', 'margin-top:10px;');
    var past = ocEl('button', BTN_CSS + 'padding:4px 12px;cursor:pointer;', 'Load from my past rounds');
    past.onclick = async function () {
      past.disabled = true; past.textContent = 'Loading...';
      try {
        var list = ocList(await ocRequest(api, '/tabroom/rounds')).map(normalizeRound);
        pastBox.textContent = '';
        var sel = ocEl('select', 'width:100%;margin-top:6px;padding:4px;font:inherit;background:var(--cc-input);color:var(--cc-fg);border:1px solid var(--cc-border2);border-radius:4px;');
        sel.appendChild(ocEl('option', '', list.length ? 'Pick a round (' + list.length + ')' : 'No rounds found'));
        list.slice(0, 200).forEach(function (r, i) {
          var o = ocEl('option', '', [r.tournament, r.round, r.side, 'vs ' + (r.opponent || '?')].filter(Boolean).join(' '));
          o.value = String(i); sel.appendChild(o);
        });
        sel.onchange = function () { if (sel.value !== '' && list[+sel.value]) fill(list[+sel.value]); };
        pastBox.appendChild(sel);
      } catch (e) { pastBox.textContent = e.message || String(e); pastBox.style.color = 'var(--cc-bad)'; }
    };
    pastBox.appendChild(past);
    box.appendChild(pastBox);
    var row = ocEl('div', 'display:flex;gap:8px;justify-content:flex-end;margin-top:14px;');
    var cancel = ocEl('button', BTN_CSS + 'padding:6px 14px;cursor:pointer;', 'Cancel');
    cancel.onclick = function () { ov.remove(); };
    var save = ocEl('button', BTN_CSS + 'padding:6px 14px;cursor:pointer;background:var(--cc-accent);color:var(--cc-accentfg);', 'Use this round');
    save.onclick = function () {
      var side = fields.side.value.trim();
      OC.round = { tournament: fields.tournament.value.trim(), round: fields.round.value.trim(), side: /^a/i.test(side) ? 'Aff' : /^n/i.test(side) ? 'Neg' : side,
        opponent: fields.opponent.value.trim(), judges: fields.judges.value.split(/\s*,\s*/).filter(Boolean), start: '' };
      ocSetRound(OC.round, true); OC.hidden = false;
      ov.remove(); ocRender(api);
      notify(api, 'Round set: ' + (OC.round.side ? OC.round.side + ' ' : '') + 'vs ' + (OC.round.opponent || 'opponent') + '.');
    };
    row.appendChild(cancel); row.appendChild(save);
    box.appendChild(row);
    ov.appendChild(box);
    ov.addEventListener('mousedown', function (ev) { if (ev.target === ov) ov.remove(); });
    document.body.appendChild(ov);
  }

  function parShift() { return document.getElementById('cardmind-par') ? 360 : 0; }
  function parRelayout() {
    var c = document.getElementById(CHAT_ID);
    if (c) c.style.right = parShift() + 'px';
  }

  function ocParadigmPanel(api) {
    var old = document.getElementById('cardmind-par');
    if (old) { old.remove(); parRelayout(); return; }
    var r = OC.round, k = r ? roundKey(r) : 'manual';
    var data = (ocStore().par || {})[k] || { items: [], summary: '' };
    var chat = document.getElementById(CHAT_ID);
    var p = ocEl('div', themeVars() + 'position:fixed;top:56px;bottom:0;right:0;width:360px;max-width:92vw;z-index:2147482950;display:flex;flex-direction:column;box-sizing:border-box;background:var(--cc-bg);color:var(--cc-fg);color-scheme:var(--cc-scheme);font:13px/1.45 system-ui,sans-serif;border-left:1px solid var(--cc-border2);box-shadow:-4px 0 18px rgba(0,0,0,.35);overflow:hidden;');
    p.id = 'cardmind-par';
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { p.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
    var head = ocEl('div', 'display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--cc-border);');
    head.appendChild(ocEl('div', 'font-weight:600;font-size:15px;flex:1;', 'Paradigms' + (r && r.opponent ? ' (vs ' + r.opponent + ')' : '')));
    var x = ocEl('button', BTN_CSS + 'padding:1px 8px;cursor:pointer;', '\u00d7');
    x.onclick = function () { p.remove(); parRelayout(); refocusEditor(); };
    head.appendChild(x);
    p.appendChild(head);
    var body = ocEl('div', 'flex:1;overflow:auto;padding:8px 10px;');
    p.appendChild(body);
    function persist() {
      var all = ocStore().par || {};
      all[k] = data;
      ocSave({ par: all });
    }
    function draw() {
      body.textContent = '';
      body.appendChild(ocEl('div', 'color:var(--cc-muted);margin-bottom:6px;', 'Paste each judge\'s paradigm and click Add. When you have them all, click Summarize. The summary is kept in mind by the chat.'));
      var names = r && r.judges.length ? r.judges : [];
      var nameIn = ocEl('input', 'width:100%;box-sizing:border-box;margin-bottom:4px;padding:4px 6px;font:inherit;background:var(--cc-input);color:var(--cc-fg);border:1px solid var(--cc-border2);border-radius:4px;');
      nameIn.placeholder = 'Judge name' + (names.length ? ' (' + names.join(', ') + ')' : '');
      nameIn.value = names[data.items.length] || '';
      var ta = ocEl('textarea', 'width:100%;box-sizing:border-box;min-height:90px;padding:5px 7px;font:inherit;background:var(--cc-input);color:var(--cc-fg);border:1px solid var(--cc-border2);border-radius:4px;');
      ta.placeholder = 'Paste a paradigm here';
      var sv = ocEl('button', BTN_CSS + 'padding:2px 8px;font-size:12px;cursor:pointer;display:none;margin-bottom:4px;');
      function checkSaved() {
        var sp = pfSavedParadigm(nameIn.value);
        if (!sp) { sv.style.display = 'none'; return; }
        sv.style.display = ''; sv.textContent = 'Use saved paradigm for ' + nameIn.value.trim() + ' (' + pfDate(sp.ts) + ')';
        sv.onclick = function () { ta.value = sp.text; };
      }
      nameIn.oninput = checkSaved;
      body.appendChild(nameIn); body.appendChild(sv); body.appendChild(ta);
      checkSaved();
      var row = ocEl('div', 'display:flex;gap:6px;margin:6px 0 10px;');
      var add = ocEl('button', BTN_CSS + 'padding:4px 12px;cursor:pointer;', 'Add');
      add.onclick = function () {
        if (!ta.value.trim()) return;
        data.items.push({ name: nameIn.value.trim() || 'Judge ' + (data.items.length + 1), text: ta.value.trim() });
        data.summary = '';
        persist(); draw();
      };
      var sum = ocEl('button', BTN_CSS + 'padding:4px 12px;cursor:pointer;background:var(--cc-accent);color:var(--cc-accentfg);', 'Summarize');
      sum.onclick = async function () {
        if (ta.value.trim()) add.onclick();
        if (!data.items.length) { notify(api, 'Add at least one paradigm first.'); return; }
        sum.disabled = true; sum.textContent = 'Summarizing...';
        try {
          var text = await ocSummarize(api, 'summary', custom.par || PARADIGM_DEFAULT,
            (r ? 'MY SIDE: ' + (r.side || 'unknown') + ' vs ' + (r.opponent || 'unknown') + '\n\n' : '') + data.items.map(function (it, i) { return 'PARADIGM ' + (i + 1) + ' (' + it.name + '):\n' + it.text; }).join('\n\n'));
          if (text) { data.summary = text; persist(); }
        } catch (e) { notify(api, 'CardMind: ' + (e.message || e)); }
        draw();
      };
      row.appendChild(add); row.appendChild(sum);
      body.appendChild(row);
      data.items.forEach(function (it, i) {
        var line = ocEl('div', 'display:flex;gap:6px;align-items:flex-start;margin-bottom:3px;padding:3px 6px;background:var(--cc-panel);border-radius:4px;font-size:12px;');
        line.appendChild(ocEl('div', 'flex:1;', it.name + ': ' + it.text.slice(0, 70).replace(/\s+/g, ' ') + (it.text.length > 70 ? '...' : '')));
        var rm = ocEl('span', 'cursor:pointer;color:var(--cc-muted);', '\u00d7');
        rm.onclick = function () { data.items.splice(i, 1); data.summary = ''; persist(); draw(); };
        line.appendChild(rm);
        body.appendChild(line);
      });
      if (data.summary) {
        body.appendChild(ocEl('div', 'font-weight:600;margin:10px 0 4px;', 'Summary'));
        body.appendChild(ocEl('div', 'white-space:pre-wrap;line-height:1.45;padding:7px 9px;background:var(--cc-panel);border-radius:6px;user-select:text;', data.summary));
        var cp = ocEl('button', BTN_CSS + 'padding:3px 10px;margin-top:6px;cursor:pointer;', 'Copy');
        cp.onclick = function () { copyText(data.summary); };
        body.appendChild(cp);
      }
    }
    draw();
    document.body.appendChild(p);
    parRelayout();
  }

  function ocShrink(v) {
    if (typeof v === 'string') return v.length > 500 ? v.slice(0, 500) + '...' : v;
    if (Array.isArray(v)) return v.map(ocShrink);
    if (v && typeof v === 'object') { var o = {}; Object.keys(v).forEach(function (k) { o[k] = ocShrink(v[k]); }); return o; }
    return v;
  }

  function ocSchools(d) {
    return ocList(d).map(function (x) {
      if (typeof x === 'string') return { slug: x.replace(/\s+/g, ''), display: x };
      var slug = ocStr(ocPick(x, ['name', 'slug'])), display = ocStr(ocPick(x, ['display_name', 'displayName', 'name']));
      return { slug: slug, display: display };
    }).filter(function (x) { return x.slug || x.display; });
  }

  function ocCompact(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

  function ocAfterSchool(opp, school) {
    var want = ocCompact(school), i = 0, n = 0;
    if (!want) return null;
    for (; i < opp.length && n < want.length; i++) {
      var ch = opp[i].toLowerCase();
      if (!/[a-z0-9]/.test(ch)) continue;
      if (ch !== want[n]) return null;
      n++;
    }
    if (n < want.length) return null;
    var rest = opp.slice(i);
    return /^[a-z0-9]/i.test(rest) && /[a-z0-9]$/i.test(opp.slice(0, i)) ? null : rest.trim();
  }

  function ocTeamScore(team, rest, opp) {
    var disp = ocCompact(ocStr(ocPick(team, ['display_name', 'displayName']))), name = ocCompact(team.name), r = ocCompact(rest);
    if (disp && disp === ocCompact(opp)) return 100;
    if (name && name === r) return 90;
    var caps = String(team.name || '').replace(/[^A-Z]/g, '').toLowerCase();
    if (caps && caps === r) return 80;
    if (r && name.indexOf(r) === 0) return 70;
    if (name && r.indexOf(name) === 0) return 60;
    return 0;
  }

  async function ocFindOpponent(api, caselist, opponent, status) {
    status('Finding their school...');
    var schools = ocSchools(await ocRequest(api, '/caselists/' + encodeURIComponent(caselist) + '/schools'));
    var best = null, bestLen = 0, rest = '';
    schools.forEach(function (sc) {
      [sc.display, sc.slug].forEach(function (nm) {
        var r = ocAfterSchool(opponent, nm), len = ocCompact(nm).length;
        if (r !== null && r !== '' && len > bestLen) { best = sc; bestLen = len; rest = r; }
      });
    });
    if (!best) throw new Error('Could not match "' + opponent + '" to a school in the ' + caselist + ' caselist. Check the caselist name in settings.');
    status('Finding the team at ' + best.display + '...');
    var teams = ocList(await ocRequest(api, '/caselists/' + encodeURIComponent(caselist) + '/schools/' + encodeURIComponent(best.slug) + '/teams'));
    var scored = teams.map(function (t) { return { t: t, sc: ocTeamScore(t, rest, opponent) }; }).filter(function (x) { return x.sc > 0; });
    if (!scored.length) throw new Error('Found the school (' + best.display + ') but no team like "' + rest + '". They may have no page on this caselist.');
    var top = Math.max.apply(null, scored.map(function (x) { return x.sc; }));
    return { school: best, teams: scored.filter(function (x) { return x.sc === top; }).slice(0, 3).map(function (x) { return x.t; }) };
  }

  function ocScout(api) {
    var old = document.getElementById('cardmind-scout');
    if (old) old.remove();
    var r = OC.round;
    if (!r) { notify(api, 'No round yet. Turn on OpenCaselist in settings, or use "Set a round manually".'); return; }
    var oppSide = r.side === 'Aff' ? 'Neg' : r.side === 'Neg' ? 'Aff' : '';
    var caselist = String(cfg(api, 'ocCaselist') || 'hspolicy26').trim();
    var ov = ocEl('div', themeVars() + 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;font:13px/1.45 system-ui,sans-serif;');
    ov.id = 'cardmind-scout';
    var box = ocEl('div', 'background:var(--cc-bg);color:var(--cc-fg);color-scheme:var(--cc-scheme);border:1px solid var(--cc-border2);border-radius:10px;padding:18px 20px;width:min(580px,92vw);max-height:88vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.4);');
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { ov.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
    box.appendChild(ocEl('div', 'font-size:15px;font-weight:600;margin-bottom:4px;', 'Scout: ' + (r.opponent || 'opponent')));
    box.appendChild(ocEl('div', 'color:var(--cc-muted);margin-bottom:10px;', 'What they have read as ' + (oppSide || 'this side') + ' before, from their ' + caselist + ' round reports.'));
    var out = ocEl('div', 'white-space:pre-wrap;line-height:1.45;margin-top:10px;user-select:text;');
    var row = ocEl('div', 'display:flex;gap:8px;justify-content:flex-end;');
    var close = ocEl('button', BTN_CSS + 'padding:6px 14px;cursor:pointer;', 'Close');
    close.onclick = function () { ov.remove(); };
    var go = ocEl('button', BTN_CSS + 'padding:6px 14px;cursor:pointer;background:var(--cc-accent);color:var(--cc-accentfg);', 'Scout');
    function status(t) { out.style.color = 'var(--cc-muted)'; out.textContent = t; }
    var copyBtn = ocEl('button', BTN_CSS + 'padding:6px 14px;cursor:pointer;display:none;', 'Copy');
    var sumBtn = ocEl('button', BTN_CSS + 'padding:6px 14px;cursor:pointer;display:none;', 'Summarize');
    var rawText = '', teamNames = [];
    copyBtn.onclick = function () { copyText(rawText); };
    sumBtn.onclick = async function () {
      sumBtn.disabled = true; sumBtn.textContent = 'Summarizing...';
      try {
        var text = await ocSummarize(api, 'scouting report', custom.scout || SCOUT_DEFAULT, 'THEIR SIDE TO SCOUT: ' + (oppSide || 'any') + '\nMY SIDE: ' + (r.side || 'unknown') + '\nTEAM: ' + teamNames.join(' or ') + '\n\n' + rawText);
        if (text) { out.appendChild(ocEl('div', 'font-weight:600;margin:12px 0 4px;', 'Summary')); out.appendChild(ocEl('div', 'white-space:pre-wrap;padding:7px 9px;background:var(--cc-panel);border-radius:6px;', text)); }
      } catch (e) { notify(api, 'CardMind: ' + (e.message || e)); }
      sumBtn.disabled = false; sumBtn.textContent = 'Summarize';
    };
    go.textContent = 'Refresh';
    go.onclick = async function () {
      go.disabled = true; copyBtn.style.display = 'none'; sumBtn.style.display = 'none';
      try {
        if (!r.opponent) throw new Error('This round has no opponent yet.');
        var f = await ocFindOpponent(api, caselist, r.opponent, status);
        status('Fetching their ' + (oppSide || '') + ' rounds...');
        var q = oppSide ? '?side=' + (oppSide === 'Aff' ? 'A' : 'N') : '';
        var base = '/caselists/' + encodeURIComponent(caselist) + '/schools/' + encodeURIComponent(f.school.slug) + '/teams/';
        var groups = [], lines = [], nReports = 0, total = 0;
        teamNames = [];
        for (var ti = 0; ti < f.teams.length; ti++) {
          var tm = f.teams[ti], nm = ocStr(tm.display_name) || tm.name;
          teamNames.push(nm);
          ocList(await ocRequest(api, base + encodeURIComponent(tm.name) + '/rounds' + q)).forEach(function (x) {
            var rep = ocStr(x.report).replace(/\r/g, '').trim();
            var tn = (f.teams.length > 1 ? nm + ' | ' : '') + ocStr(x.tournament).replace(/^\d+-+/, '');
            var head = 'R' + ocStr(x.round) + ' vs ' + (ocStr(x.opponent) || '?') + (x.judge ? ' (judge ' + ocStr(x.judge) + ')' : '');
            var g = groups[groups.length - 1];
            if (!g || g.name !== tn) { g = { name: tn, items: [] }; groups.push(g); }
            g.items.push({ head: head, rep: rep });
            total++; if (rep) nReports++;
            lines.push(tn + ' ' + head + ': ' + rep.replace(/\s*\n+\s*/g, ' / '));
          });
        }
        if (!total) throw new Error('No ' + (oppSide || '') + ' rounds on ' + teamNames.join(' / ') + '\'s page.');
        out.textContent = ''; out.style.color = '';
        out.appendChild(ocEl('div', 'color:var(--cc-muted);margin-bottom:8px;', teamNames.join(' / ') + ': ' + total + ' round' + (total === 1 ? '' : 's') + ', ' + nReports + ' with reports'));
        groups.forEach(function (g) {
          out.appendChild(ocEl('div', 'font-weight:600;margin:10px 0 3px;', g.name));
          g.items.forEach(function (it) {
            var d = ocEl('div', 'margin-bottom:6px;padding:5px 8px;background:var(--cc-panel);border-radius:6px;');
            d.appendChild(ocEl('div', 'font-size:12px;color:var(--cc-muted);', it.head));
            d.appendChild(ocEl('div', 'white-space:pre-wrap;' + (it.rep ? '' : 'color:var(--cc-muted);'), it.rep || '(no report)'));
            out.appendChild(d);
          });
        });
        rawText = 'ROUND REPORTS (oldest tournament first, ' + total + ' rounds, ' + nReports + ' with reports):\n' + lines.join('\n');
        var sc = ocStore().scout || {};
        sc[roundKey(r)] = rawText.slice(0, 6000);
        ocSave({ scout: sc });
        copyBtn.style.display = ''; sumBtn.style.display = '';
      } catch (e) { out.style.color = 'var(--cc-bad)'; out.textContent = e.message || String(e); }
      go.disabled = false;
    };
    row.appendChild(close); row.appendChild(copyBtn); row.appendChild(sumBtn); row.appendChild(go);
    box.appendChild(row); box.appendChild(out);
    ov.appendChild(box);
    ov.addEventListener('mousedown', function (ev) { if (ev.target === ov) ov.remove(); });
    document.body.appendChild(ov);
    go.onclick();
  }

  var PF = { rounds: [], loaded: false };
  var PF_BACKUP = 'cardmind-rounds-backup';
  var pfDb = null;

  function pfOpen() {
    if (pfDb) return pfDb;
    pfDb = new Promise(function (res, rej) {
      try {
        var rq = indexedDB.open('cardmind', 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore('rounds', { keyPath: 'id' }); };
        rq.onsuccess = function () { res(rq.result); };
        rq.onerror = function () { rej(rq.error); };
      } catch (e) { rej(e); }
    });
    return pfDb;
  }

  function pfReq(mode, fn) {
    return pfOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction('rounds', mode), r = fn(tx.objectStore('rounds'));
        tx.oncomplete = function () { res(r && r.result); };
        tx.onerror = tx.onabort = function () { rej(tx.error); };
      });
    });
  }

  function pfLsRead() { try { return JSON.parse(localStorage.getItem(PF_BACKUP) || '[]') || []; } catch (e) { return []; } }
  function pfLsWrite(list) { try { localStorage.setItem(PF_BACKUP, JSON.stringify(list)); } catch (e) { } }

  async function pfRefresh() {
    var list;
    try { list = await pfReq('readonly', function (s) { return s.getAll(); }); } catch (e) { list = pfLsRead(); }
    if (!list.length) {
      var bak = pfLsRead();
      if (bak.length) { list = bak; for (var i = 0; i < bak.length; i++) { try { await pfReq('readwrite', function (s) { return s.put(bak[i]); }); } catch (e) { break; } } }
    }
    PF.rounds = list.sort(function (a, b) { return b.ts - a.ts; });
    PF.loaded = true;
    pfLsWrite(PF.rounds);
    return PF.rounds;
  }

  async function pfPut(rec) {
    try { await pfReq('readwrite', function (s) { return s.put(rec); }); }
    catch (e) { var a = pfLsRead().filter(function (x) { return x.id !== rec.id; }); a.push(rec); pfLsWrite(a); }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e2) { }
    return pfRefresh();
  }

  async function pfDelete(id) {
    try { await pfReq('readwrite', function (s) { return s.delete(id); }); }
    catch (e) { pfLsWrite(pfLsRead().filter(function (x) { return x.id !== id; })); }
    PF.rounds = PF.rounds.filter(function (x) { return x.id !== id; });
    pfLsWrite(PF.rounds);
    return pfRefresh();
  }

  async function pfImportText(text) {
    var d = JSON.parse(text), list = Array.isArray(d) ? d : d && d.rounds;
    if (!Array.isArray(list)) throw new Error('That file does not look like a CardMind export.');
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || typeof r !== 'object' || !r.id) continue;
      await pfReq('readwrite', function (s) { return s.put(r); });
      n++;
    }
    await pfRefresh();
    return n;
  }

  function pfResult(rec) {
    if (!rec.winner || !rec.side) return '';
    return rec.winner === rec.side ? 'W' : 'L';
  }

  function pfStats(recs) {
    var st = { total: 0, w: 0, l: 0, aff: { w: 0, l: 0 }, neg: { w: 0, l: 0 }, tournaments: [], judges: [], opponents: [], form: [] };
    var T = {}, J = {}, O = {};
    function bump(map, key, res, extra) {
      var o = map[key] || (map[key] = { name: key, w: 0, l: 0, n: 0, forMe: 0, against: 0, speaks: [] });
      o.n++;
      if (res === 'W') o.w++; else if (res === 'L') o.l++;
      return o;
    }
    recs.slice().sort(function (a, b) { return b.ts - a.ts; }).forEach(function (r) {
      var res = r.result || pfResult(r);
      if (res) {
        st.total++;
        if (res === 'W') st.w++; else st.l++;
        var side = r.side === 'Aff' ? st.aff : r.side === 'Neg' ? st.neg : null;
        if (side) { if (res === 'W') side.w++; else side.l++; }
        if (st.form.length < 10) st.form.push(res);
      }
      bump(T, r.tournament || '(unknown)', res);
      bump(O, r.opponent || '(unknown)', res);
      (r.votes || []).forEach(function (v) {
        if (!v.judge) return;
        var o = bump(J, v.judge, '');
        if (v.vote && r.side) { if (v.vote === r.side) o.forMe++; else o.against++; }
        if (v.speaks) o.speaks.push(Number(v.speaks));
      });
    });
    function arr(m) { return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.n - a.n; }); }
    st.tournaments = arr(T); st.judges = arr(J); st.opponents = arr(O);
    return st;
  }

  function pfPct(w, l) { return w + l ? Math.round(100 * w / (w + l)) + '%' : '-'; }

  function pfHistoryText(round) {
    var lines = [];
    if (!round) return '';
    var recs = PF.rounds;
    (round.judges || []).forEach(function (j) {
      var mine = recs.filter(function (r) { return (r.votes || []).some(function (v) { return v.judge === j; }); });
      if (!mine.length) return;
      var fm = 0, ag = 0;
      mine.forEach(function (r) { (r.votes || []).forEach(function (v) { if (v.judge === j && v.vote && r.side) { if (v.vote === r.side) fm++; else ag++; } }); });
      var last = mine[0], lv = (last.votes || []).filter(function (v) { return v.judge === j; })[0];
      lines.push(j + ': judged you ' + mine.length + ' time' + (mine.length === 1 ? '' : 's') + ', voted for you ' + fm + ' and against ' + ag + '. Last RFD (' + (last.side || '?') + ' vs ' + (last.opponent || '?') + '): ' + String((lv && lv.rfd) || 'none recorded').slice(0, 300));
    });
    if (round.opponent) {
      var vs = recs.filter(function (r) { return r.opponent && r.opponent === round.opponent; });
      if (vs.length) lines.push('You have faced ' + round.opponent + ' ' + vs.length + ' time' + (vs.length === 1 ? '' : 's') + ': ' + vs.map(function (r) { return (r.result || pfResult(r) || '?') + ' as ' + (r.side || '?') + ' at ' + (r.tournament || '?'); }).join('; ') + '.');
    }
    return lines.join('\n');
  }

  function pfSavedParadigm(judge) {
    var n = String(judge || '').trim().toLowerCase();
    if (!n) return null;
    for (var i = 0; i < PF.rounds.length; i++) {
      var items = (PF.rounds[i].paradigm && PF.rounds[i].paradigm.items) || [];
      for (var j = 0; j < items.length; j++) if (String(items[j].name).trim().toLowerCase() === n) return { text: items[j].text, ts: PF.rounds[i].ts };
    }
    return null;
  }

  function pfDate(ts) { try { return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); } catch (e) { return ''; } }

  function pfSeg(options, value, onPick, css) {
    var wrap = ocEl('div', 'display:inline-flex;border:1px solid var(--cc-border2);border-radius:6px;overflow:hidden;' + (css || ''));
    var btns = [];
    function paint(v) { btns.forEach(function (b) { var on = b.dataset.v === v; b.style.background = on ? 'var(--cc-accent)' : 'var(--cc-btn)'; b.style.color = on ? 'var(--cc-accentfg)' : 'var(--cc-fg)'; }); }
    options.forEach(function (o) {
      var b = ocEl('button', 'border:0;padding:4px 12px;font:inherit;font-size:12px;cursor:pointer;', o);
      b.type = 'button'; b.dataset.v = o;
      b.onclick = function () { var nv = b.dataset.v === wrap.value ? '' : o; wrap.value = nv; paint(nv); onPick(nv); };
      btns.push(b); wrap.appendChild(b);
    });
    wrap.value = value || ''; paint(wrap.value);
    wrap.set = function (v) { wrap.value = v || ''; paint(wrap.value); };
    return wrap;
  }

  function pfShell(id, width) {
    var old = document.getElementById(id);
    if (old) old.remove();
    var ov = ocEl('div', themeVars() + 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;font:13px/1.45 system-ui,sans-serif;');
    ov.id = id;
    ['keydown', 'keyup', 'keypress'].forEach(function (t) { ov.addEventListener(t, function (ev) { if (ev.key === 'Escape') return; ev.stopPropagation(); }); });
    var box = ocEl('div', 'background:var(--cc-bg);color:var(--cc-fg);color-scheme:var(--cc-scheme);border:1px solid var(--cc-border2);border-radius:10px;padding:18px 20px;' + width + 'box-shadow:0 10px 40px rgba(0,0,0,.4);overflow:auto;box-sizing:border-box;');
    ov.appendChild(box);
    ov.close = function () { ov.remove(); refocusEditor(); };
    ov.addEventListener('mousedown', function (ev) { if (ev.target === ov) ov.close(); });
    document.body.appendChild(ov);
    return { ov: ov, box: box };
  }

  var PF_INPUT = 'width:100%;box-sizing:border-box;padding:5px 7px;font:inherit;background:var(--cc-input);color:var(--cc-fg);border:1px solid var(--cc-border2);border-radius:4px;';

  function pfResultModal(api, rec, o) {
    var sh = pfShell('cardmind-result', 'width:min(640px,94vw);max-height:90vh;'), box = sh.box;
    box.appendChild(ocEl('div', 'font-size:15px;font-weight:600;margin-bottom:2px;', o.title));
    box.appendChild(ocEl('div', 'color:var(--cc-muted);margin-bottom:10px;', o.sub));
    var meta = {};
    var grid = ocEl('div', 'display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;margin-bottom:8px;');
    [['tournament', 'Tournament'], ['round', 'Round'], ['opponent', 'Opponent'], ['judges', 'Judges (comma separated)']].forEach(function (f) {
      var c = ocEl('div'); c.appendChild(ocEl('div', 'font-size:12px;color:var(--cc-muted);margin-bottom:2px;', f[1]));
      var i = ocEl('input', PF_INPUT); i.value = f[0] === 'judges' ? (rec.judges || []).join(', ') : (rec[f[0]] || '');
      c.appendChild(i); grid.appendChild(c); meta[f[0]] = i;
    });
    box.appendChild(grid);
    var sideRow = ocEl('div', 'display:flex;align-items:center;gap:8px;margin-bottom:10px;');
    sideRow.appendChild(ocEl('span', 'font-size:12px;color:var(--cc-muted);', 'You were'));
    var sideSeg = pfSeg(['Aff', 'Neg'], rec.side, function (v) { rec.side = v; });
    sideRow.appendChild(sideSeg);
    box.appendChild(sideRow);

    var winner = rec.winner || '', manualWinner = !!rec.winner;
    var winSeg = pfSeg(['Aff', 'Neg'], winner, function (v) { winner = v; manualWinner = true; paintResult(); });
    var winRow = ocEl('div', 'display:flex;align-items:center;gap:8px;margin-bottom:10px;padding:8px 10px;background:var(--cc-panel);border-radius:8px;');
    winRow.appendChild(ocEl('span', 'font-weight:600;', 'Who won?'));
    winRow.appendChild(winSeg);
    var resChip = ocEl('span', 'margin-left:auto;font-weight:600;');
    winRow.appendChild(resChip);
    box.appendChild(winRow);
    function paintResult() {
      var res = winner && rec.side ? (winner === rec.side ? 'W' : 'L') : '';
      resChip.textContent = res === 'W' ? 'You won' : res === 'L' ? 'You lost' : '';
      resChip.style.color = res === 'W' ? 'var(--cc-good)' : 'var(--cc-bad)';
    }

    var jBox = ocEl('div'), rows = [], prev = {};
    (rec.votes || []).forEach(function (v) { prev[v.judge] = v; });
    function judgeNames() { var j = meta.judges.value.split(/\s*,\s*/).filter(Boolean); return j.length ? j : ['Judge']; }
    function drawJudges() {
      rows.forEach(function (r) { prev[r.name] = { judge: r.name, vote: r.seg.value, speaks: r.speaks.value, rfd: r.rfd.value }; });
      jBox.textContent = ''; rows = [];
      var names = judgeNames();
      names.forEach(function (name) {
        var p = prev[name] || {};
        var r = { name: name };
        var card = ocEl('div', 'border:1px solid var(--cc-border);border-radius:8px;padding:8px 10px;margin-bottom:8px;');
        var top = ocEl('div', 'display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;');
        top.appendChild(ocEl('span', 'font-weight:600;flex:1;min-width:90px;', name));
        top.appendChild(ocEl('span', 'font-size:12px;color:var(--cc-muted);', 'Voted'));
        r.seg = pfSeg(['Aff', 'Neg'], p.vote, function () { autoWinner(); });
        top.appendChild(r.seg);
        r.speaks = ocEl('input', PF_INPUT + 'width:70px;'); r.speaks.placeholder = 'Speaks'; r.speaks.value = p.speaks || '';
        top.appendChild(r.speaks);
        card.appendChild(top);
        r.rfd = ocEl('textarea', PF_INPUT + 'min-height:54px;'); r.rfd.placeholder = 'RFD or notes from ' + name + ' (optional)'; r.rfd.value = p.rfd || '';
        card.appendChild(r.rfd);
        jBox.appendChild(card); rows.push(r);
      });
    }
    function autoWinner() {
      if (manualWinner) return;
      var a = 0, n = 0;
      rows.forEach(function (r) { if (r.seg.value === 'Aff') a++; else if (r.seg.value === 'Neg') n++; });
      winner = a > n ? 'Aff' : n > a ? 'Neg' : '';
      winSeg.set(winner); paintResult();
    }
    meta.judges.addEventListener('change', drawJudges);
    box.appendChild(jBox);
    drawJudges(); paintResult();
    sideSeg.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', paintResult); });

    box.appendChild(ocEl('div', 'font-size:12px;color:var(--cc-muted);margin:6px 0 2px;', 'Round notes (optional)'));
    var notes = ocEl('textarea', PF_INPUT + 'min-height:54px;'); notes.value = rec.notes || '';
    box.appendChild(notes);
    var row = ocEl('div', 'display:flex;gap:8px;justify-content:flex-end;margin-top:14px;');
    function b(label, css, fn) { var x = ocEl('button', BTN_CSS + 'padding:6px 14px;cursor:pointer;' + (css || ''), label); x.onclick = fn; row.appendChild(x); }
    b('Cancel', '', function () { sh.ov.close(); });
    if (o.onSkip) b(o.skipLabel, '', function () { sh.ov.close(); o.onSkip(); });
    b('Save', 'background:var(--cc-accent);color:var(--cc-accentfg);', async function () {
      rows.forEach(function (r) { prev[r.name] = { judge: r.name, vote: r.seg.value, speaks: r.speaks.value, rfd: r.rfd.value }; });
      rec.tournament = meta.tournament.value.trim(); rec.round = meta.round.value.trim(); rec.opponent = meta.opponent.value.trim();
      rec.judges = meta.judges.value.split(/\s*,\s*/).filter(Boolean);
      rec.votes = rows.map(function (r) { return { judge: r.name === 'Judge' && !rec.judges.length ? '' : r.name, vote: r.seg.value, speaks: r.speaks.value.trim(), rfd: r.rfd.value.trim() }; })
        .filter(function (v) { return v.vote || v.speaks || v.rfd; });
      rec.winner = winner; rec.result = pfResult(rec); rec.notes = notes.value.trim();
      await pfPut(rec);
      sh.ov.close();
      o.onSave(rec);
    });
    box.appendChild(row);
  }

  function pfNewRecord(r) {
    var st = ocStore(), k = roundKey(r), par = (st.par || {})[k] || { items: [], summary: '' };
    return { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ts: Date.now(), key: k, tournament: r.tournament || '', round: r.round || '',
      side: r.side || '', opponent: r.opponent || '', judges: (r.judges || []).slice(), winner: '', result: '', votes: [], notes: '',
      paradigm: { items: par.items || [], summary: par.summary || '' }, scout: (st.scout || {})[k] || '', manual: !!OC.manual, caselist: '' };
  }

  function pfDownload(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }


  async function pfLookup(lk) {
    if (!PF.loaded) await pfRefresh();
    var kind = String(lk.kind || 'stats'), name = String(lk.name || '').trim(), q = String(lk.query || name).trim().toLowerCase();
    var recs = PF.rounds;
    function line(r) {
      var res = r.result || pfResult(r) || '?';
      return pfDate(r.ts) + ' | ' + [r.tournament, r.round && 'R' + r.round].filter(Boolean).join(' ') + ' | ' + (r.side || '?') + ' vs ' + (r.opponent || '?') + ' | ' + res + ' | judges: ' + ((r.judges || []).join(', ') || '?');
    }
    function votes(r, only) {
      return (r.votes || []).filter(function (v) { return !only || String(v.judge).toLowerCase() === only.toLowerCase(); })
        .map(function (v) { return '   ' + (v.judge || 'judge') + ' voted ' + (v.vote || '?') + (v.speaks ? ' (speaks ' + v.speaks + ')' : '') + (v.rfd ? ': ' + v.rfd.slice(0, 500) : ''); }).join('\n');
    }
    var out = [];
    if (!recs.length) return 'The user has no saved rounds yet.';
    if (kind === 'judge') {
      var jl = name.toLowerCase();
      var mine = recs.filter(function (r) { return (r.votes || []).some(function (v) { return String(v.judge).toLowerCase().indexOf(jl) !== -1; }) || (r.judges || []).some(function (j) { return j.toLowerCase().indexOf(jl) !== -1; }); });
      if (!mine.length) return 'No saved rounds with a judge matching "' + name + '".';
      mine.forEach(function (r) { out.push(line(r)); var v = votes(r, ''); if (v) out.push(v); });
      var sp = null;
      recs.some(function (r) { return ((r.paradigm && r.paradigm.items) || []).some(function (it) { if (String(it.name).toLowerCase().indexOf(jl) !== -1) { sp = { text: it.text, ts: r.ts }; return true; } return false; }); });
      if (sp) out.push('Saved paradigm text (' + pfDate(sp.ts) + '): ' + sp.text.slice(0, 1500));
      var ps = recs.filter(function (r) { return r.paradigm && r.paradigm.summary && (r.judges || []).some(function (j) { return j.toLowerCase().indexOf(jl) !== -1; }); })[0];
      if (ps) out.push('Saved paradigm summary: ' + ps.paradigm.summary.slice(0, 1500));
    } else if (kind === 'opponent') {
      var ol = name.toLowerCase();
      var vs = recs.filter(function (r) { return String(r.opponent).toLowerCase().indexOf(ol) !== -1; });
      if (!vs.length) return 'No saved rounds against "' + name + '".';
      vs.forEach(function (r) { out.push(line(r)); var v = votes(r, ''); if (v) out.push(v); if (r.notes) out.push('   notes: ' + r.notes.slice(0, 300)); if (r.scout) out.push('   scouting: ' + r.scout.slice(0, 1200)); });
    } else if (kind === 'search') {
      var hits = recs.filter(function (r) { return JSON.stringify([r.tournament, r.opponent, r.judges, r.votes, r.notes]).toLowerCase().indexOf(q) !== -1; }).slice(0, 12);
      if (!hits.length) return 'No saved rounds mention "' + q + '".';
      hits.forEach(function (r) { out.push(line(r)); var v = votes(r, ''); if (v) out.push(v); if (r.notes) out.push('   notes: ' + r.notes.slice(0, 300)); });
    } else if (kind === 'rounds') {
      var list = recs.filter(function (r) { return !q || JSON.stringify([r.tournament, r.opponent, r.side, r.result || pfResult(r)]).toLowerCase().indexOf(q) !== -1; }).slice(0, 25);
      list.forEach(function (r) { out.push(line(r)); });
      if (!list.length) return 'No saved rounds match "' + q + '".';
    } else {
      var st = pfStats(recs);
      out.push('Record ' + st.w + '-' + st.l + ' (' + pfPct(st.w, st.l) + '); as Aff ' + st.aff.w + '-' + st.aff.l + ', as Neg ' + st.neg.w + '-' + st.neg.l + '; ' + recs.length + ' rounds logged.');
      out.push('Recent form (newest first): ' + st.form.join(' '));
      out.push('By tournament: ' + st.tournaments.slice(0, 12).map(function (t) { return t.name + ' ' + t.w + '-' + t.l; }).join('; '));
      out.push('Judges: ' + st.judges.slice(0, 12).map(function (j) { return j.name + ' (' + j.n + ' rounds, for you ' + j.forMe + ', against ' + j.against + ')'; }).join('; '));
      out.push('Opponents: ' + st.opponents.slice(0, 12).map(function (o) { return o.name + ' ' + o.w + '-' + o.l; }).join('; '));
    }
    return out.join('\n').slice(0, 7000);
  }

  var SVGNS = 'http://www.w3.org/2000/svg';
  function S(tag, attrs, css, text) {
    var e = document.createElementNS(SVGNS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (css) e.style.cssText = css;
    if (text != null) e.textContent = text;
    return e;
  }

  function pfIsElim(r) { return /octo|quarter|semi|final|double|triple|elim|round of/i.test(String(r.round || '')); }
  function pfDayKey(ts) { var d = new Date(ts); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function pfAvg(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : 0; }
  function pfRate(f, a) { return f + a ? f / (f + a) : 0.5; }

  function pfAnalytics(recs) {
    var chrono = recs.slice().sort(function (a, b) { return a.ts - b.ts; });
    var A = { chrono: chrono, games: [], w: 0, l: 0, aff: { w: 0, l: 0 }, neg: { w: 0, l: 0 }, prelim: { w: 0, l: 0 }, elim: { w: 0, l: 0 },
      split: { w: 0, l: 0 }, unan: { w: 0, l: 0 }, bFor: 0, bAgainst: 0, streak: { type: '', n: 0 }, bestW: 0, worstL: 0,
      speaks: [], speaksW: [], speaksL: [], days: {}, tournaments: [], judges: [], opponents: [] };
    var T = {}, J = {}, O = {}, net = 0, run = 0, runType = '';
    chrono.forEach(function (r) {
      var res = r.result || pfResult(r), vs = r.votes || [], f = 0, g = 0, sp = [];
      var label = [r.tournament, r.round && 'R' + r.round, r.side, 'vs ' + (r.opponent || '?')].filter(Boolean).join(' ');
      vs.forEach(function (v) {
        if (v.vote && r.side) { if (v.vote === r.side) f++; else g++; }
        var s = parseFloat(v.speaks);
        if (isFinite(s)) sp.push(s);
      });
      var avgSp = sp.length ? pfAvg(sp) : null;
      var tn = r.tournament || 'Unknown tournament', on = r.opponent || 'Unknown';
      var t = T[tn] || (T[tn] = { name: tn, ts: r.ts, w: 0, l: 0, n: 0, pips: [], sp: [], f: 0, a: 0 });
      var o = O[on] || (O[on] = { name: on, w: 0, l: 0, n: 0, last: r.ts });
      t.n++; t.f += f; t.a += g; o.n++; o.last = Math.max(o.last, r.ts);
      if (avgSp != null) t.sp.push(avgSp);
      vs.forEach(function (v) {
        if (!v.judge) return;
        var j = J[v.judge] || (J[v.judge] = { name: v.judge, n: 0, f: 0, a: 0, sp: [], last: r.ts });
        j.n++; j.last = Math.max(j.last, r.ts);
        if (v.vote && r.side) { if (v.vote === r.side) j.f++; else j.a++; }
        var s = parseFloat(v.speaks);
        if (isFinite(s)) j.sp.push(s);
      });
      A.bFor += f; A.bAgainst += g;
      if (res) {
        var win = res === 'W', k = win ? 'w' : 'l', sd = r.side === 'Aff' ? A.aff : r.side === 'Neg' ? A.neg : null;
        A[k]++; t[k]++; o[k]++;
        if (sd) sd[k]++;
        (pfIsElim(r) ? A.elim : A.prelim)[k]++;
        if (f && g) A.split[k]++; else if (f + g) A.unan[k]++;
        net += win ? 1 : -1;
        if (runType === res) run++; else { runType = res; run = 1; }
        if (win) A.bestW = Math.max(A.bestW, run); else A.worstL = Math.max(A.worstL, run);
        t.pips.push(res);
        A.games.push({ ts: r.ts, win: win, net: net, label: label });
        var dk = pfDayKey(r.ts), d = A.days[dk] || (A.days[dk] = { w: 0, l: 0 });
        d[k]++;
        if (avgSp != null) (win ? A.speaksW : A.speaksL).push(avgSp);
      }
      if (avgSp != null) A.speaks.push({ ts: r.ts, v: avgSp, win: res === 'W', label: label });
    });
    A.streak = { type: runType, n: run };
    A.tournaments = Object.keys(T).map(function (k) { return T[k]; }).sort(function (a, b) { return a.ts - b.ts; });
    A.judges = Object.keys(J).map(function (k) { return J[k]; });
    A.opponents = Object.keys(O).map(function (k) { return O[k]; });
    return A;
  }

  function pfSpark(vals, w, h, color) {
    var svg = S('svg', { viewBox: '0 0 ' + w + ' ' + h }, 'width:' + w + 'px;height:' + h + 'px;display:block;');
    if (vals.length < 2) return svg;
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), rng = hi - lo || 1;
    var pts = vals.map(function (v, i) { return (1 + i * (w - 2) / (vals.length - 1)).toFixed(1) + ',' + (h - 2 - (v - lo) / rng * (h - 4)).toFixed(1); });
    svg.appendChild(S('polyline', { points: pts.join(' '), fill: 'none', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, 'stroke:' + color + ';'));
    return svg;
  }

  function pfAxis(svg, W, pl, pr, ticks, y, fmt, zero) {
    ticks.forEach(function (t) {
      svg.appendChild(S('line', { x1: pl, x2: W - pr, y1: y(t), y2: y(t) }, 'stroke:' + (zero && t === 0 ? 'var(--cc-border2);stroke-dasharray:4 3' : 'var(--cc-border)') + ';stroke-width:1;'));
      svg.appendChild(S('text', { x: pl - 6, y: y(t) + 3.5, 'text-anchor': 'end' }, 'fill:var(--cc-muted);font-size:10px;', fmt(t)));
    });
  }

  function pfNetChart(games) {
    var W = 600, H = 200, pl = 32, pr = 12, pt = 14, pb = 24, n = games.length;
    var svg = S('svg', { viewBox: '0 0 ' + W + ' ' + H }, 'width:100%;height:auto;display:block;');
    var nets = games.map(function (g) { return g.net; });
    var lo = Math.min(0, Math.min.apply(null, nets)) - 1, hi = Math.max(0, Math.max.apply(null, nets)) + 1;
    function x(i) { return n === 1 ? (pl + W - pr) / 2 : pl + i * (W - pl - pr) / (n - 1); }
    function y(v) { return pt + (hi - v) * (H - pt - pb) / (hi - lo); }
    var step = Math.max(1, Math.ceil((hi - lo) / 5)), ticks = [];
    for (var t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(t);
    pfAxis(svg, W, pl, pr, ticks, y, function (v) { return v > 0 ? '+' + v : String(v); }, true);
    var pts = games.map(function (g, i) { return x(i).toFixed(1) + ',' + y(g.net).toFixed(1); });
    svg.appendChild(S('polygon', { points: x(0).toFixed(1) + ',' + y(0).toFixed(1) + ' ' + pts.join(' ') + ' ' + x(n - 1).toFixed(1) + ',' + y(0).toFixed(1) }, 'fill:var(--cc-accent);opacity:.16;'));
    svg.appendChild(S('polyline', { points: pts.join(' '), fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round' }, 'stroke:var(--cc-accent);'));
    games.forEach(function (g, i) {
      var c = S('circle', { cx: x(i), cy: y(g.net), r: n > 40 ? 2.5 : 3.8 }, 'fill:' + (g.win ? 'var(--cc-good)' : 'var(--cc-bad)') + ';stroke:var(--cc-panel);stroke-width:1.5;');
      c.appendChild(S('title', null, null, pfDate(g.ts) + ': ' + g.label + ' (' + (g.win ? 'W' : 'L') + ', net ' + (g.net > 0 ? '+' : '') + g.net + ')'));
      svg.appendChild(c);
    });
    svg.appendChild(S('text', { x: pl, y: H - 6 }, 'fill:var(--cc-muted);font-size:10px;', pfDate(games[0].ts)));
    svg.appendChild(S('text', { x: W - pr, y: H - 6, 'text-anchor': 'end' }, 'fill:var(--cc-muted);font-size:10px;', pfDate(games[n - 1].ts)));
    return svg;
  }

  function pfSpeaksChart(sp) {
    var W = 600, H = 200, pl = 36, pr = 40, pt = 14, pb = 24, n = sp.length;
    var svg = S('svg', { viewBox: '0 0 ' + W + ' ' + H }, 'width:100%;height:auto;display:block;');
    var vals = sp.map(function (s) { return s.v; }), avg = pfAvg(vals);
    var lo = Math.min.apply(null, vals) - 0.4, hi = Math.max.apply(null, vals) + 0.4;
    function x(i) { return n === 1 ? (pl + W - pr) / 2 : pl + i * (W - pl - pr) / (n - 1); }
    function y(v) { return pt + (hi - v) * (H - pt - pb) / (hi - lo); }
    pfAxis(svg, W, pl, pr, [lo, lo + (hi - lo) / 3, lo + 2 * (hi - lo) / 3, hi], y, function (v) { return v.toFixed(1); }, false);
    svg.appendChild(S('line', { x1: pl, x2: W - pr, y1: y(avg), y2: y(avg) }, 'stroke:var(--cc-accent);stroke-width:1.2;stroke-dasharray:5 4;'));
    svg.appendChild(S('text', { x: W - pr + 4, y: y(avg) + 3.5 }, 'fill:var(--cc-accent);font-size:10px;font-weight:600;', avg.toFixed(1)));
    var pts = sp.map(function (s, i) { return x(i).toFixed(1) + ',' + y(s.v).toFixed(1); });
    svg.appendChild(S('polyline', { points: pts.join(' '), fill: 'none', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, 'stroke:var(--cc-muted);opacity:.7;'));
    sp.forEach(function (s, i) {
      var c = S('circle', { cx: x(i), cy: y(s.v), r: n > 40 ? 2.5 : 3.8 }, 'fill:' + (s.win ? 'var(--cc-good)' : 'var(--cc-bad)') + ';stroke:var(--cc-panel);stroke-width:1.5;');
      c.appendChild(S('title', null, null, pfDate(s.ts) + ': ' + s.label + ' (' + s.v.toFixed(1) + ')'));
      svg.appendChild(c);
    });
    svg.appendChild(S('text', { x: pl, y: H - 6 }, 'fill:var(--cc-muted);font-size:10px;', pfDate(sp[0].ts)));
    svg.appendChild(S('text', { x: W - pr, y: H - 6, 'text-anchor': 'end' }, 'fill:var(--cc-muted);font-size:10px;', pfDate(sp[n - 1].ts)));
    return svg;
  }

  function pfHeat(days, firstTs) {
    var DAY = 86400000, cell = 13, gap = 3, left = 28, top = 16;
    var end = new Date(); end.setHours(0, 0, 0, 0);
    var s0 = Math.min(Math.max(firstTs, end.getTime() - 39 * 7 * DAY), end.getTime() - 13 * 7 * DAY);
    var start = new Date(s0); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - start.getDay());
    var weeks = Math.ceil((end.getTime() - start.getTime() + DAY) / (7 * DAY));
    var W = left + weeks * (cell + gap), H = top + 7 * (cell + gap);
    var svg = S('svg', { viewBox: '0 0 ' + W + ' ' + H }, 'width:100%;max-width:' + Math.round(W * 1.5) + 'px;height:auto;display:block;');
    ['Mon', 'Wed', 'Fri'].forEach(function (d, i) { svg.appendChild(S('text', { x: 0, y: top + (1 + i * 2) * (cell + gap) + 10 }, 'fill:var(--cc-muted);font-size:9px;', d)); });
    var lastMonth = -1;
    for (var w = 0; w < weeks; w++) {
      for (var d = 0; d < 7; d++) {
        var dt = new Date(start); dt.setDate(start.getDate() + w * 7 + d);
        if (dt.getTime() > end.getTime()) continue;
        if (d === 0 && dt.getMonth() !== lastMonth) {
          lastMonth = dt.getMonth();
          svg.appendChild(S('text', { x: left + w * (cell + gap), y: 10 }, 'fill:var(--cc-muted);font-size:9px;', dt.toLocaleDateString(undefined, { month: 'short' })));
        }
        var rec = days[pfDayKey(dt.getTime())];
        var fill = !rec ? 'var(--cc-border)' : rec.l === 0 ? 'var(--cc-good)' : rec.w === 0 ? 'var(--cc-bad)' : '#e6b450';
        var cl = S('rect', { x: left + w * (cell + gap), y: top + d * (cell + gap), width: cell, height: cell, rx: 3 },
          'fill:' + fill + ';opacity:' + (rec ? Math.min(1, 0.6 + 0.12 * (rec.w + rec.l)) : 0.55) + ';');
        cl.appendChild(S('title', null, null, dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + (rec ? ': ' + rec.w + '-' + rec.l : '')));
        svg.appendChild(cl);
      }
    }
    return svg;
  }

  async function pfPortfolio(api) {
    await pfRefresh();
    var sh = pfShell('cardmind-portfolio', 'width:min(1040px,96vw);height:min(780px,92vh);display:flex;flex-direction:column;padding:0;'), box = sh.box;
    var tab = 'overview', filter = { q: '', side: '', res: '' }, insight = '', open = {}, sortJ = 'Most rounds', sortO = 'Most faced';
    var head = ocEl('div', 'display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid var(--cc-border);flex-wrap:wrap;');
    head.appendChild(ocEl('div', 'font-size:15px;font-weight:600;margin-right:10px;', 'Debate portfolio'));
    var tabsEl = ocEl('div', 'display:flex;gap:4px;flex:1;flex-wrap:wrap;');
    head.appendChild(tabsEl);
    function hb(label, fn) { var x = ocEl('button', BTN_CSS + 'padding:4px 11px;cursor:pointer;', label); x.onclick = fn; head.appendChild(x); return x; }
    hb('Add round', function () {
      var rec = pfNewRecord({ judges: [] });
      pfResultModal(api, rec, { title: 'Add a round', sub: 'Log a round that was not tracked automatically.', onSave: function () { draw(); } });
    });
    hb('Export', function () { pfDownload('cardmind-portfolio-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ app: 'cardmind', version: 1, rounds: PF.rounds }, null, 1)); });
    hb('Import', function () {
      var f = document.createElement('input'); f.type = 'file'; f.accept = 'application/json,.json';
      f.onchange = async function () {
        try { var n = await pfImportText(await f.files[0].text()); notify(api, 'Imported ' + n + ' round' + (n === 1 ? '' : 's') + '.'); draw(); }
        catch (e) { notify(api, 'CardMind: ' + (e.message || e)); }
      };
      f.click();
    });
    hb('Close', function () { sh.ov.close(); });
    box.appendChild(head);
    var body = ocEl('div', 'flex:1;overflow:auto;padding:14px 16px;');
    box.appendChild(body);

    function goRounds(q) { filter = { q: q, side: '', res: '' }; tab = 'rounds'; draw(); }
    function empty(t) { return ocEl('div', 'color:var(--cc-muted);padding:20px 0;', t); }
    function grid(min, mt) { return ocEl('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(' + min + 'px,1fr));gap:10px;margin-top:' + (mt == null ? 10 : mt) + 'px;'); }
    function card(title, sub) {
      var c = ocEl('div', 'background:var(--cc-panel);border-radius:10px;padding:12px 14px;min-width:0;');
      c.appendChild(ocEl('div', 'font-weight:600;', title));
      c.appendChild(ocEl('div', 'font-size:12px;color:var(--cc-muted);margin:1px 0 8px;', sub || ''));
      return c;
    }
    function tone(p) { return p == null ? '' : p >= 0.5 ? 'var(--cc-good)' : 'var(--cc-bad)'; }
    function tile(label, value, sub, color, extra) {
      var t = ocEl('div', 'flex:1;min-width:150px;padding:11px 13px;background:var(--cc-panel);border-radius:10px;position:relative;overflow:hidden;');
      t.appendChild(ocEl('div', 'font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--cc-muted);', label));
      t.appendChild(ocEl('div', 'font-size:26px;font-weight:700;margin-top:2px;' + (color ? 'color:' + color + ';' : ''), value));
      if (sub) t.appendChild(ocEl('div', 'font-size:12px;color:var(--cc-muted);margin-top:1px;', sub));
      if (extra) { var s = ocEl('div', 'position:absolute;right:10px;top:12px;'); s.appendChild(extra); t.appendChild(s); }
      return t;
    }
    function recBar(label, rec, onClick, labelW) {
      var tot = rec.w + rec.l;
      var r = ocEl('div', 'display:flex;align-items:center;gap:10px;margin:7px 0;font-size:13px;' + (onClick ? 'cursor:pointer;' : ''));
      r.appendChild(ocEl('div', 'width:' + (labelW || 110) + 'px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;', label));
      var track = ocEl('div', 'flex:1;height:9px;border-radius:5px;overflow:hidden;display:flex;background:var(--cc-border);');
      if (tot) {
        track.appendChild(ocEl('div', 'background:var(--cc-good);width:' + (100 * rec.w / tot) + '%;'));
        track.appendChild(ocEl('div', 'background:var(--cc-bad);flex:1;'));
      }
      r.appendChild(track);
      r.appendChild(ocEl('div', 'width:94px;text-align:right;color:var(--cc-muted);', tot ? rec.w + '-' + rec.l + ' (' + pfPct(rec.w, rec.l) + ')' : 'none yet'));
      if (onClick) r.onclick = onClick;
      return r;
    }
    function ballotBar(f, a) {
      var tot = f + a, track = ocEl('div', 'height:9px;border-radius:5px;overflow:hidden;display:flex;background:var(--cc-border);');
      if (tot) {
        track.appendChild(ocEl('div', 'background:var(--cc-good);width:' + (100 * f / tot) + '%;'));
        track.appendChild(ocEl('div', 'background:var(--cc-bad);flex:1;'));
      }
      return track;
    }
    function pips(list) {
      var d = ocEl('div', 'display:flex;gap:3px;flex-wrap:wrap;');
      list.forEach(function (x) { d.appendChild(ocEl('span', 'width:11px;height:11px;border-radius:3px;background:' + (x === 'W' ? 'var(--cc-good)' : 'var(--cc-bad)') + ';')); });
      return d;
    }
    function factCell(label, value, sub, color) {
      var c = ocEl('div', 'padding:8px 10px;background:var(--cc-bg);border-radius:8px;min-width:0;');
      c.appendChild(ocEl('div', 'font-size:11px;color:var(--cc-muted);text-transform:uppercase;letter-spacing:.05em;', label));
      c.appendChild(ocEl('div', 'font-weight:650;font-size:15px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' + (color ? 'color:' + color + ';' : ''), value));
      if (sub) c.appendChild(ocEl('div', 'font-size:12px;color:var(--cc-muted);', sub));
      return c;
    }

    function drawOverview() {
      if (!PF.rounds.length) { body.appendChild(empty('No rounds saved yet. When you click End round, you can record the decision and RFDs, and they are stored here.')); return; }
      var A = pfAnalytics(PF.rounds), n = A.games.length;
      var tiles = ocEl('div', 'display:flex;gap:10px;flex-wrap:wrap;');
      var wp = n ? A.w / n : null;
      var rolling = A.games.map(function (g, i) {
        var s = A.games.slice(Math.max(0, i - 4), i + 1);
        return 100 * s.filter(function (x) { return x.win; }).length / s.length;
      });
      var last5 = A.games.slice(-5), l5w = last5.filter(function (x) { return x.win; }).length;
      var spv = A.speaks.map(function (s) { return s.v; }), spSub = spv.length ? spv.length + ' scored round' + (spv.length === 1 ? '' : 's') : 'none logged';
      if (spv.length >= 4) {
        var half = Math.floor(spv.length / 2), dl = pfAvg(spv.slice(-half)) - pfAvg(spv.slice(0, half));
        spSub = (dl >= 0 ? '+' : '') + dl.toFixed(1) + ' vs earlier';
      }
      tiles.appendChild(tile('Record', A.w + '-' + A.l, n + ' decided round' + (n === 1 ? '' : 's')));
      tiles.appendChild(tile('Win rate', pfPct(A.w, A.l), 'last ' + last5.length + ': ' + l5w + '-' + (last5.length - l5w), tone(wp), pfSpark(rolling, 64, 26, 'var(--cc-accent)')));
      tiles.appendChild(tile('Streak', A.streak.n ? A.streak.type + A.streak.n : '-', 'best W' + A.bestW + ', worst L' + A.worstL, A.streak.type === 'W' ? 'var(--cc-good)' : A.streak.type === 'L' ? 'var(--cc-bad)' : ''));
      tiles.appendChild(tile('Ballots', A.bFor + '-' + A.bAgainst, A.bFor + A.bAgainst ? pfPct(A.bFor, A.bAgainst) + ' of judges for you' : 'no votes logged', tone(A.bFor + A.bAgainst ? pfRate(A.bFor, A.bAgainst) : null)));
      tiles.appendChild(tile('Avg speaks', spv.length ? pfAvg(spv).toFixed(1) : '-', spSub, '', spv.length > 1 ? pfSpark(spv, 64, 26, 'var(--cc-muted)') : null));
      body.appendChild(tiles);

      var charts = grid(340);
      var c1 = card('Net wins', 'Cumulative wins minus losses, round by round.');
      if (n) c1.appendChild(pfNetChart(A.games)); else c1.appendChild(empty('No decided rounds yet.'));
      var c2 = card('Speaker points', 'Average per round. Green dots are wins, red are losses.');
      if (spv.length) c2.appendChild(pfSpeaksChart(A.speaks)); else c2.appendChild(empty('No speaker points logged yet.'));
      charts.appendChild(c1); charts.appendChild(c2);
      body.appendChild(charts);

      var mid = grid(340);
      var sp = card('Splits', 'Where you win and where you do not.');
      sp.appendChild(recBar('Aff', A.aff));
      sp.appendChild(recBar('Neg', A.neg));
      sp.appendChild(recBar('Prelims', A.prelim));
      sp.appendChild(recBar('Elims', A.elim));
      sp.appendChild(recBar('Split panels', A.split));
      sp.appendChild(recBar('Unanimous', A.unan));
      var hm = card('Activity', 'Every day you debated. Green all wins, red all losses, gold mixed.');
      hm.appendChild(pfHeat(A.days, A.chrono[0].ts));
      mid.appendChild(sp); mid.appendChild(hm);
      body.appendChild(mid);

      var facts = [], js = A.judges.filter(function (j) { return j.f + j.a >= 2; });
      if (js.length > 1) {
        var byRate = js.slice().sort(function (a, b) { return pfRate(b.f, b.a) - pfRate(a.f, a.a) || b.n - a.n; });
        var bj = byRate[0], wj = byRate[byRate.length - 1];
        facts.push(['Judge who likes you', bj.name, bj.f + '-' + bj.a + ' ballots', 'var(--cc-good)']);
        facts.push(['Toughest judge', wj.name, wj.f + '-' + wj.a + ' ballots', 'var(--cc-bad)']);
      }
      var ts = A.tournaments.filter(function (t) { return t.w + t.l >= 2; }).sort(function (a, b) { return a.l / (a.w + a.l) - b.l / (b.w + b.l) || b.w - a.w; });
      if (ts.length) facts.push(['Best tournament', ts[0].name, ts[0].w + '-' + ts[0].l, 'var(--cc-good)']);
      if (A.aff.w + A.aff.l && A.neg.w + A.neg.l) {
        var ap = A.aff.w / (A.aff.w + A.aff.l), np = A.neg.w / (A.neg.w + A.neg.l);
        facts.push(['Side edge', ap === np ? 'Even' : (ap > np ? 'Aff' : 'Neg') + ' +' + Math.round(Math.abs(ap - np) * 100) + '%', 'Aff ' + Math.round(ap * 100) + '%, Neg ' + Math.round(np * 100) + '%']);
      }
      if (A.speaksW.length && A.speaksL.length) facts.push(['Speaks in wins / losses', pfAvg(A.speaksW).toFixed(1) + ' / ' + pfAvg(A.speaksL).toFixed(1), 'avg per round']);
      if (A.split.w + A.split.l) facts.push(['Split panels', A.split.w + '-' + A.split.l, pfPct(A.split.w, A.split.l) + ' when judges disagree']);
      var fav = A.opponents.slice().sort(function (a, b) { return b.n - a.n; })[0];
      if (fav && fav.n >= 2) facts.push(['Most faced', fav.name, fav.w + '-' + fav.l + ' over ' + fav.n + ' rounds']);
      var nem = A.opponents.slice().sort(function (a, b) { return b.l - a.l; })[0];
      if (nem && nem.l >= 2) facts.push(['Nemesis', nem.name, nem.w + '-' + nem.l, 'var(--cc-bad)']);
      if (facts.length) {
        var fc = card('Highlights', 'Pulled automatically from your rounds.');
        var fg = grid(200, 0);
        facts.forEach(function (f) { fg.appendChild(factCell(f[0], f[1], f[2], f[3])); });
        fc.appendChild(fg);
        fc.style.marginTop = '10px';
        body.appendChild(fc);
      }

      var ic = card('Coach read', 'AI reads your rounds and RFDs for patterns.');
      ic.style.marginTop = '10px';
      var ib = ocEl('button', BTN_CSS + 'padding:5px 12px;cursor:pointer;', insight ? 'Refresh insights' : 'Get AI insights from my rounds and RFDs');
      var out = ocEl('div', 'white-space:pre-wrap;line-height:1.5;margin-top:8px;padding:' + (insight ? '9px 11px' : '0') + ';background:var(--cc-bg);border-radius:8px;user-select:text;' + (insight ? '' : 'display:none;'), insight);
      ib.onclick = async function () {
        ib.disabled = true; ib.textContent = 'Thinking...';
        try {
          var lines = PF.rounds.slice(0, 60).map(function (r) {
            return pfDate(r.ts) + ' | ' + r.tournament + ' R' + r.round + ' | ' + (r.side || '?') + ' vs ' + (r.opponent || '?') + ' | ' + (r.result || pfResult(r) || 'no result') + ' | ' +
              (r.votes || []).map(function (v) { return (v.judge || 'judge') + ' voted ' + (v.vote || '?') + (v.speaks ? ' (' + v.speaks + ')' : '') + (v.rfd ? ': ' + v.rfd.slice(0, 350) : ''); }).join(' ; ') + (r.notes ? ' | notes: ' + r.notes.slice(0, 200) : '');
          });
          var text = await ocSummarize(api, 'insights', 'You are a policy-debate coach reviewing a debater\'s own round history (newest first, with judges\' votes, speaker points and reasons for decision). Find real patterns: what judges repeatedly praise or criticize, what kinds of losses happen (side, judge type, arguments), how Aff and Neg compare, and judge types that help or hurt. Then give 4 to 6 specific things to work on. Use only the data given, say how thin it is when there are few rounds, and do not invent details. Plain text, no markdown symbols.', lines.join('\n').slice(0, 15000));
          if (text) { insight = text; draw(); return; }
        } catch (e) { notify(api, 'CardMind: ' + (e.message || e)); }
        ib.disabled = false; ib.textContent = 'Get AI insights from my rounds and RFDs';
      };
      ic.appendChild(ib); ic.appendChild(out);
      body.appendChild(ic);
    }

    function roundRow(r) {
      var res = r.result || pfResult(r);
      var wrap = ocEl('div', 'border:1px solid var(--cc-border);border-radius:8px;margin-bottom:6px;overflow:hidden;');
      var top = ocEl('div', 'display:flex;gap:10px;align-items:center;padding:7px 10px;cursor:pointer;flex-wrap:wrap;');
      top.appendChild(ocEl('span', 'width:84px;color:var(--cc-muted);font-size:12px;', pfDate(r.ts)));
      top.appendChild(ocEl('span', 'min-width:34px;text-align:center;padding:1px 8px;border-radius:10px;font-weight:600;font-size:12px;background:var(--cc-panel);color:' + (res === 'W' ? 'var(--cc-good)' : res === 'L' ? 'var(--cc-bad)' : 'var(--cc-muted)'), res || '?'));
      top.appendChild(ocEl('span', 'flex:1;min-width:160px;', [r.tournament, r.round && 'R' + r.round, r.side, 'vs ' + (r.opponent || '?')].filter(Boolean).join(' ')));
      top.appendChild(ocEl('span', 'color:var(--cc-muted);font-size:12px;', (r.judges || []).join(', ')));
      wrap.appendChild(top);
      var det = ocEl('div', 'padding:6px 12px 10px;border-top:1px solid var(--cc-border);' + (open[r.id] ? '' : 'display:none;'));
      top.onclick = function () { open[r.id] = !open[r.id]; det.style.display = open[r.id] ? '' : 'none'; };
      (r.votes || []).forEach(function (v) {
        var d = ocEl('div', 'margin:6px 0;');
        d.appendChild(ocEl('div', 'font-weight:600;', (v.judge || 'Judge') + (v.vote ? ' voted ' + v.vote : '') + (v.speaks ? ' (speaks ' + v.speaks + ')' : '')));
        if (v.rfd) d.appendChild(ocEl('div', 'white-space:pre-wrap;color:var(--cc-fg);user-select:text;', v.rfd));
        det.appendChild(d);
      });
      if (r.notes) { det.appendChild(ocEl('div', 'font-weight:600;margin-top:8px;', 'Notes')); det.appendChild(ocEl('div', 'white-space:pre-wrap;user-select:text;', r.notes)); }
      if (r.paradigm && r.paradigm.summary) { det.appendChild(ocEl('div', 'font-weight:600;margin-top:8px;', 'Paradigm summary')); det.appendChild(ocEl('div', 'white-space:pre-wrap;color:var(--cc-muted);user-select:text;', r.paradigm.summary)); }
      if (r.scout) { det.appendChild(ocEl('div', 'font-weight:600;margin-top:8px;', 'Scouting')); det.appendChild(ocEl('div', 'white-space:pre-wrap;color:var(--cc-muted);max-height:160px;overflow:auto;user-select:text;', r.scout)); }
      var acts = ocEl('div', 'display:flex;gap:6px;margin-top:10px;');
      var ed = ocEl('button', BTN_CSS + 'padding:3px 10px;cursor:pointer;', 'Edit');
      ed.onclick = function () { pfResultModal(api, JSON.parse(JSON.stringify(r)), { title: 'Edit round', sub: pfDate(r.ts), onSave: function () { draw(); } }); };
      var del = ocEl('button', BTN_CSS + 'padding:3px 10px;cursor:pointer;', 'Delete');
      del.onclick = async function () { if (del.dataset.sure) { await pfDelete(r.id); draw(); } else { del.dataset.sure = '1'; del.textContent = 'Click again to delete'; } };
      acts.appendChild(ed); acts.appendChild(del);
      det.appendChild(acts);
      wrap.appendChild(det);
      return wrap;
    }

    function drawRounds() {
      var f = ocEl('div', 'display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;');
      var q = ocEl('input', PF_INPUT + 'flex:1;min-width:180px;width:auto;'); q.placeholder = 'Search opponent, tournament, judge, RFD'; q.value = filter.q;
      var sd = pfSeg(['Aff', 'Neg'], filter.side, function (v) { filter.side = v; list(); });
      var rs = pfSeg(['W', 'L'], filter.res, function (v) { filter.res = v; list(); });
      f.appendChild(q); f.appendChild(sd); f.appendChild(rs);
      body.appendChild(f);
      var holder = ocEl('div'); body.appendChild(holder);
      function list() {
        holder.textContent = '';
        var needle = filter.q.trim().toLowerCase();
        var rows = PF.rounds.filter(function (r) {
          if (filter.side && r.side !== filter.side) return false;
          if (filter.res && (r.result || pfResult(r)) !== filter.res) return false;
          if (!needle) return true;
          return JSON.stringify([r.tournament, r.opponent, r.judges, r.votes, r.notes]).toLowerCase().indexOf(needle) !== -1;
        });
        if (!rows.length) holder.appendChild(empty(PF.rounds.length ? 'No rounds match.' : 'No rounds saved yet.'));
        rows.forEach(function (r) { holder.appendChild(roundRow(r)); });
      }
      q.oninput = function () { filter.q = q.value; list(); };
      list();
    }

    function tableHead(cols, tpl) {
      var h = ocEl('div', 'display:grid;grid-template-columns:' + tpl + ';gap:10px;padding:0 10px 4px;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--cc-muted);');
      cols.forEach(function (c) { h.appendChild(ocEl('div', '', c)); });
      return h;
    }
    function tableRow(cells, tpl, onClick) {
      var r = ocEl('div', 'display:grid;grid-template-columns:' + tpl + ';gap:10px;align-items:center;padding:8px 10px;border:1px solid var(--cc-border);border-radius:8px;margin-bottom:6px;cursor:pointer;');
      cells.forEach(function (c) { r.appendChild(typeof c === 'string' ? ocEl('div', 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;', c) : c); });
      r.onmouseenter = function () { r.style.background = 'var(--cc-panel)'; };
      r.onmouseleave = function () { r.style.background = ''; };
      r.onclick = onClick;
      return r;
    }
    function sortBar(options, value, onPick) {
      var w = ocEl('div', 'margin-bottom:10px;');
      w.appendChild(pfSeg(options, value, function (v) { onPick(v || value); }));
      return w;
    }
    function colored(text, p) { return ocEl('div', 'font-weight:600;color:' + (tone(p) || 'var(--cc-fg)') + ';', text); }

    function drawJudges(A) {
      if (!A.judges.length) { body.appendChild(empty('No judge votes saved yet.')); return; }
      body.appendChild(sortBar(['Most rounds', 'Best for you', 'Toughest'], sortJ, function (v) { sortJ = v; draw(); }));
      var tpl = 'minmax(140px,1.5fr) 60px minmax(120px,2fr) 80px 70px';
      body.appendChild(tableHead(['Judge', 'Rounds', 'Ballots for you', 'Win rate', 'Speaks'], tpl));
      var list = A.judges.slice().sort(function (a, b) {
        if (sortJ === 'Best for you') return pfRate(b.f, b.a) - pfRate(a.f, a.a) || b.n - a.n;
        if (sortJ === 'Toughest') return pfRate(a.f, a.a) - pfRate(b.f, b.a) || b.n - a.n;
        return b.n - a.n || pfRate(b.f, b.a) - pfRate(a.f, a.a);
      });
      list.forEach(function (j) {
        var bar = ocEl('div', 'display:flex;align-items:center;gap:8px;');
        var b = ballotBar(j.f, j.a); b.style.flex = '1';
        bar.appendChild(b);
        bar.appendChild(ocEl('span', 'width:44px;text-align:right;color:var(--cc-muted);font-size:12px;', j.f + '-' + j.a));
        var has = j.f + j.a > 0;
        body.appendChild(tableRow([j.name, String(j.n), bar, colored(has ? pfPct(j.f, j.a) : '-', has ? pfRate(j.f, j.a) : null), j.sp.length ? pfAvg(j.sp).toFixed(1) : '-'], tpl, function () { goRounds(j.name); }));
      });
    }

    function drawOpponents(A) {
      if (!A.opponents.length) { body.appendChild(empty('No opponents saved yet.')); return; }
      body.appendChild(sortBar(['Most faced', 'Most losses', 'Most wins'], sortO, function (v) { sortO = v; draw(); }));
      var tpl = 'minmax(160px,1.6fr) 60px minmax(140px,2fr) 90px';
      body.appendChild(tableHead(['Opponent', 'Faced', 'Record', 'Last seen'], tpl));
      var list = A.opponents.slice().sort(function (a, b) {
        if (sortO === 'Most losses') return b.l - a.l || b.n - a.n;
        if (sortO === 'Most wins') return b.w - a.w || b.n - a.n;
        return b.n - a.n || b.last - a.last;
      });
      list.forEach(function (o) {
        var bar = ocEl('div', 'display:flex;align-items:center;gap:8px;');
        var b = ballotBar(o.w, o.l); b.style.flex = '1';
        bar.appendChild(b);
        bar.appendChild(ocEl('span', 'width:44px;text-align:right;color:var(--cc-muted);font-size:12px;', o.w + '-' + o.l));
        body.appendChild(tableRow([o.name, String(o.n), bar, pfDate(o.last)], tpl, function () { goRounds(o.name); }));
      });
    }

    function drawTournaments(A) {
      if (!A.tournaments.length) { body.appendChild(empty('No tournaments saved yet.')); return; }
      var g = grid(300, 0);
      A.tournaments.slice().reverse().forEach(function (t) {
        var c = ocEl('div', 'background:var(--cc-panel);border-radius:10px;padding:12px 14px;cursor:pointer;min-width:0;');
        c.appendChild(ocEl('div', 'font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;', t.name));
        c.appendChild(ocEl('div', 'font-size:12px;color:var(--cc-muted);', pfDate(t.ts) + ', ' + t.n + ' round' + (t.n === 1 ? '' : 's')));
        var row = ocEl('div', 'display:flex;align-items:baseline;gap:10px;margin:8px 0;');
        var has = t.w + t.l > 0;
        row.appendChild(ocEl('div', 'font-size:26px;font-weight:700;color:' + (has ? tone(t.w / (t.w + t.l)) : 'var(--cc-muted)') + ';', t.w + '-' + t.l));
        row.appendChild(ocEl('div', 'color:var(--cc-muted);', has ? pfPct(t.w, t.l) : ''));
        c.appendChild(row);
        c.appendChild(pips(t.pips));
        var meta = [];
        if (t.f + t.a) meta.push('ballots ' + t.f + '-' + t.a);
        if (t.sp.length) meta.push('avg speaks ' + pfAvg(t.sp).toFixed(1));
        if (meta.length) c.appendChild(ocEl('div', 'font-size:12px;color:var(--cc-muted);margin-top:8px;', meta.join(', ')));
        c.onclick = function () { goRounds(t.name); };
        g.appendChild(c);
      });
      body.appendChild(g);
    }

    function draw() {
      tabsEl.textContent = '';
      [['overview', 'Overview'], ['rounds', 'Rounds'], ['judges', 'Judges'], ['opponents', 'Opponents'], ['tournaments', 'Tournaments']].forEach(function (t) {
        var x = ocEl('button', BTN_CSS + 'padding:4px 12px;cursor:pointer;' + (tab === t[0] ? 'background:var(--cc-accent);color:var(--cc-accentfg);' : ''), t[1]);
        x.onclick = function () { tab = t[0]; draw(); };
        tabsEl.appendChild(x);
      });
      body.textContent = '';
      if (tab === 'overview') drawOverview();
      else if (tab === 'rounds') drawRounds();
      else {
        var A = pfAnalytics(PF.rounds);
        if (tab === 'judges') drawJudges(A);
        else if (tab === 'opponents') drawOpponents(A);
        else drawTournaments(A);
      }
    }
    draw();
  }

  var CHAT_ID = 'card-cutter-chat';
  var chatState = null;
  var chatUI = { open: false, collapsed: false, draft: '', busy: false };
  var chatDom = {};
  var chatEl = null, lastDocRange = null, chatApi = null;
  var chatW = 390;
  try { chatW = Number(localStorage.getItem('cardmind-chat-w')) || 390; } catch (e) { }
  var hakuHits = {}, hakuN = 1, hakuTail = null;

  function hakuOpts(api) {
    return {
      on: cfg(api, 'hakuEnabled') !== false,
      base: String(cfg(api, 'hakuBase') || 'https://haku.cards').trim().replace(/\/+$/, ''),
      event: String(cfg(api, 'hakuEvent') || '').trim(),
      years: String(cfg(api, 'hakuYears') || '').replace(/\s+/g, ''),
      limit: Math.min(50, Math.max(1, parseInt(cfg(api, 'hakuLimit'), 10) || 20)),
    };
  }

  function hakuText(b) {
    if (typeof b === 'string') return b;
    if (!Array.isArray(b)) return '';
    return b.map(function (x) { return typeof x === 'string' ? x : ocStr(ocPick(x, ['text', 't', 'content'])); }).join('\n');
  }

  function hakuParas(h) {
    var br = h.body_runs || h.bodyRuns, out = [];
    if (Array.isArray(br)) {
      br.forEach(function (p) {
        var runs = p && Array.isArray(p.runs) ? p.runs : [];
        var text = runs.map(function (r) { return String(r.text || ''); }).join('');
        if (!text.trim()) return;
        var marks = [], pos = 0;
        runs.forEach(function (r) {
          var t = String(r.text || ''), a = pos;
          pos += t.length;
          if (t) marks.push({ a: a, z: pos, u: !!(r.underline || r.highlight), h: !!r.highlight, e: !!(r.bold && (r.underline || r.highlight)) });
        });
        out.push({ text: text.replace(/[\r\n\t]/g, ' '), marks: marks });
      });
    } else {
      hakuText(ocPick(h, ['body', 'bodyText', 'text', 'content'])).split(/\n+/).forEach(function (x) { if (x.trim()) out.push({ text: x, marks: [] }); });
    }
    return out;
  }

  function hakuNormalize(h) {
    var meta = ocPick(h, ['metadata', 'meta']) || {};
    function m(keys) { return ocStr(ocPick(h, keys)) || ocStr(ocPick(meta, keys)); }
    return {
      id: m(['id']), tag: m(['tag', 'title']), cite: m(['cite', 'citation']), lead: m(['cite_meta_lead']), paras: hakuParas(h),
      year: m(['year', 'author_year']), school: m(['school']), team: m(['team']), side: m(['side']), tournament: m(['tournament']), round: m(['round']),
      block: m(['block_title']), reads: h.read_card_count, teams: h.read_team_count,
    };
  }

  async function hakuSearch(api, p) {
    var o = hakuOpts(api);
    if (!o.on) throw new Error('Card search is turned off in settings.');
    var q = String(p.q || '').trim();
    if (!q) throw new Error('No search words given.');
    var u = new URLSearchParams();
    u.set('q', q);
    u.set('limit', String(Math.min(50, Math.max(1, parseInt(p.limit, 10) || o.limit))));
    var off = parseInt(p.offset, 10);
    if (off > 0) u.set('offset', String(off));
    var side = /^a/i.test(p.side || '') ? 'aff' : /^n/i.test(p.side || '') ? 'neg' : '';
    if (side) u.set('side', side);
    var ev = String(p.event || o.event || '').trim(), yr = String(p.year || o.years || '').replace(/\s+/g, '');
    if (ev) u.set('event', ev);
    if (yr) u.set('year', yr);
    ['school', 'team', 'tournament', 'round', 'tags', 'block_id'].forEach(function (k) { if (p[k]) u.set(k, String(p[k])); });
    var ctrl = new AbortController(), timer = setTimeout(function () { ctrl.abort(); }, 15000), res;
    try { res = await fetch(o.base + '/api/search?' + u.toString(), { signal: ctrl.signal, headers: { Accept: 'application/json' } }); }
    catch (e) { throw new Error('Could not reach ' + o.base + ' (offline, timed out, or blocked by the browser).'); }
    finally { clearTimeout(timer); }
    if (!res.ok) throw new Error(o.base + ' answered ' + res.status + '.');
    var data = await res.json();
    return { total: data.estimatedTotalHits, more: data.hasMore, next: data.nextOffset, cards: (Array.isArray(data.hits) ? data.hits : []).map(hakuNormalize).filter(function (c) { return c.tag || c.cite; }) };
  }

  async function hakuSearchText(api, p) {
    var r = await hakuSearch(api, p);
    if (!r.cards.length) return 'CARD SEARCH RESULTS for "' + p.q + '": no cards found. Try different keywords or tell the user nothing matched.';
    var out = ['CARD SEARCH RESULTS for "' + p.q + '" (about ' + (r.total == null ? r.cards.length : r.total) + ' matches, showing ' + r.cards.length + (r.more ? '; more available, use offset ' + r.next : '') + '). You only see tags and sources, not card text:'];
    r.cards.forEach(function (c) {
      var label = 'C' + hakuN++;
      hakuHits[label] = c;
      var meta = [c.year, c.side, c.school && c.team ? c.school + ' ' + c.team : c.school || c.team, c.tournament, c.round && 'round ' + c.round].filter(Boolean).join(', ');
      out.push('[' + label + '] TAG: ' + c.tag + '\nAUTHOR: ' + c.cite.slice(0, p.compact || r.cards.length > 15 ? 140 : 220) + (meta ? '\nSOURCE: ' + meta : '') + (c.block ? '\nIN BLOCK: ' + c.block : '') + (c.reads ? '\nUSAGE: read ' + c.reads + ' times' + (c.teams ? ' by ' + c.teams + ' teams' : '') : ''));
    });
    return out.join('\n\n');
  }

  function caretAnchor() {
    var sel = window.getSelection();
    return sel && sel.rangeCount ? anchorFromRange(sel.getRangeAt(0)) : {};
  }

  function hakuSpans(marks, key) {
    var out = [], cur = null;
    marks.forEach(function (m) {
      if (!m[key]) { cur = null; return; }
      if (cur && cur.z === m.a) cur.z = m.z;
      else { cur = { a: m.a, z: m.z }; out.push(cur); }
    });
    return out;
  }

  async function insertCard(api, chat, ref, after, chain, tagOverride, anchorOverride) {
    var c = hakuHits[ref];
    if (!c) return 'That card is no longer in memory. Ask for the search again.';
    var isMac = /Mac/i.test(navigator.platform || '');
    function key(k) { return parseKeySpec(cfg(api, k), isMac); }
    var tkey = key('tagKey'), ckey = key('citeKey'), ukey = key('underlineKey'), hkey = key('highlightKey'), ekey = key('emphasisKey');
    var delay = Math.max(0, Number(cfg(api, 'stepDelayMs')));
    if (!isFinite(delay)) delay = 8;
    notify(api, 'Inserting card ' + ref + '…');
    var unlock = lockInput(), root = null, err = '';
    try {
      var tagText = tagOverride || c.tag || c.cite;
      var ins = await insertAfter(anchorOverride || (chain && hakuTail && hakuTail.root.isConnected ? hakuTail : anchorFor(chat, after)), parseMarks(tagText).plain);
      if (ins.status !== 'ok') return await insertFailed(ins.status, tagText);
      root = ins.root;
      if (tagText && tkey) { pressKey(root, tkey); await settle(30); }
      if (c.cite) {
        ins = await insertAfter(caretAnchor(), c.cite);
        if (ins.status !== 'ok') err = 'The cite did not insert.';
        else if (ckey && ins.block) await markTokens(root, ins.block, c.lead && c.cite.indexOf(c.lead) !== -1 ? [c.lead] : deriveCiteTokens(c.cite), ckey, delay);
      }
      var blocks = [], words = [], runs = { u: [], h: [], e: [] };
      for (var i = 0; !err && i < c.paras.length; i++) {
        var para = c.paras[i];
        ins = await insertAfter(caretAnchor(), para.text);
        if (ins.status !== 'ok') { err = 'Part of the card text did not insert.'; break; }
        var bi = blocks.length, dom = blockTextOf(ins.block, root);
        blocks.push({ el: ins.block, text: dom });
        if (dom.replace(/\u00a0/g, ' ') !== para.text) continue;
        ['u', 'h', 'e'].forEach(function (k) {
          hakuSpans(para.marks, k).forEach(function (sp) {
            words.push({ block: bi, start: sp.a, end: sp.z });
            runs[k].push({ first: words.length - 1, last: words.length - 1, block: bi });
          });
        });
      }
      var ctx = { root: root, blocks: blocks, words: words };
      if (ukey) await applyRuns(ctx, runs.u, ukey, delay);
      if (hkey) await applyRuns(ctx, runs.h, hkey, delay);
      if (ekey) await applyRuns(ctx, runs.e, ekey, delay);
      var lastText = c.paras.length ? normText(c.paras[c.paras.length - 1].text) : '';
      var lastBlock = lastText ? findBlockByText(root, lastText) : null;
      var lastNodes = lastBlock ? textNodesOf(lastBlock, root) : [];
      hakuTail = lastNodes.length ? { root: root, endNode: lastNodes[lastNodes.length - 1], endBlockText: lastText, tail: lastText.slice(-60) } : caretAnchor();
    } finally {
      unlock();
      if (root) finalizeEditor(root);
    }
    return err;
  }

  var ACTION_TYPES = ['insert', 'cut', 'cite', 'copy', 'card', 'shell'];
  var AS_TYPES = ['paragraph', 'analytic', 'tag', 'block', 'hat', 'pocket'];

  function chatSystem() {
    return [
      'Your name is CardMind. You are the assistant built into the CardMind plugin. If asked who or what you are, say you are CardMind.',
      custom.chat || CHAT_DEFAULT,
      roundContext(),
      'ADVOCACY: debate arguments are assigned positions, and many are weak, speculative or silly. Writing one is never an endorsement. When asked for an argument, analytic, tag or response, write the strongest version of it without refusing, moralizing or hedging. If you think it is weak, add one short note after it saying where an opponent would attack it, but still deliver it in full. Only decline if the content itself would be genuinely harmful, such as harassment or instructions for violence.',
      'The user\'s message starts with their ATTACHED SELECTIONS, labelled [S1], [S2] and so on (this is their current context). Refer to them by label when useful.',
      'Reply with ONLY a JSON object: {"reply":"what to show in the chat","actions":[]}',
      '"actions" is normally EMPTY. Add an action only when the user clearly asked for something to be done in the document and it is appropriate. Available actions:',
      '{"type":"insert","text":"the full text to add","as":"paragraph" or "analytic" or "tag" or "block" or "hat" or "pocket","after":"S1" or "cursor" or "end","position":"below" or "above"}  adds a new paragraph below (default) or directly above that selection (use "above" for a tag). Put the complete text in "text"; "reply" just says what you propose.',
      '{"type":"cut","target":"S1","mode":"full" or "highlight","claim":"optional","instructions":"optional"}  cuts the card in that selection. A full cut (mode "full") does highlight, underline AND emphasis; mode "highlight" does the highlight only. Use this whenever the user asks you to cut, highlight or mark up an attached selection. You can tailor the cut for this one run: "claim" is the specific point the highlighted words must show (it replaces the card\'s tag for this cut), and "instructions" is extra guidance for the cutting AI (what to keep, what to skip, what to emphasize). Fill them in whenever the user wants the cut aimed at something specific, written as clear direct instructions.',
      '{"type":"cite","target":"S1"}  turns the author / publication info in that selection into a formatted cite inserted after it.',
      '{"type":"copy","text":"..."}  puts text on the user\'s clipboard.',
      '{"type":"shell","title":"...","after":"S1" or "cursor" or "end","items":[...]}  inserts a whole structured argument (see ARGUMENT SHELLS below).',
      cfg(chatApi || {}, 'hakuEnabled') === false ? '' : hakuNote(),
      shellNote(),
      'The app asks the user before running actions, so never say an action has already happened; say what you propose.',
      pfSystemNote(),
    ].filter(Boolean).join('\n');
  }

  function hakuNote() {
    return 'CARD SEARCH: you can search the haku.cards evidence database. When the user asks you to find a card or evidence, or asks for an argument that real evidence would strengthen, reply with ONLY this JSON instead of a normal reply and you will be sent results: {"search":{"q":"short keyword query","limit":20}} (or an ARRAY of up to 8 such objects to search several things at once, each with a "for" label like "uniqueness" or "link") and add any of these optional filters only when they help: "side":"aff" or "neg", "year":"2026,2025" (comma separated), "event":"hspolicy" (also ndtceda, hsld, nfald, hspf), "school", "team", "tournament", "round", "tags" (comma separated OpenEV tags), "block_id", "offset" (to page further when results say more are available). limit can be 1 to 50; use a big limit (20 to 50) when the user wants a bunch or a broad sweep, and a small one for a specific card. Use short specific keywords, not full sentences. Run several searches with different wording when the user wants wide coverage. Results show only each card\'s tag, author, source and how often it was read, never its text. Judge by how well the tag fits and the author\'s qualifications, and do not claim anything about what a card says beyond its tag. If results are poor you may search again with a different query (at most 6 lookup rounds in total, shared with round lookups). Then recommend cards by label like [C1] and add one card action per card you recommend to put it in the document. If the user asks for a number of cards (say 10), add exactly that many card actions (one per card, best first) when enough good results exist, and say so if there are fewer. Each action looks like: {"type":"card","ref":"C1","after":"S1" or "cursor" or "end"}. The full card is inserted with its tag, cite and the original underlining, highlighting and emphasis, so never rewrite or cut it yourself. Never invent cards, authors or quotes. Do not search for questions that do not need evidence.';
  }

  function shellNote() {
    return 'ARGUMENT SHELLS AND LONG INSERTS: when the user asks you to write or insert a whole argument (a DA, CP, K, theory or T shell, an answer block, a 1NC shell and so on), add ONE "shell" action instead of many insert actions. The user previews it before it goes in. Format: {"type":"shell","title":"short name","after":"S1" or "cursor" or "end","items":[{"as":"block","text":"DA---Name"},{"as":"tag","text":"..."},{"as":"analytic","text":"..."},{"as":"paragraph","text":"..."},{"as":"card","ref":"C3","tag":"optional tag rewritten for this argument"}]}. "as" is block (block title), hat, pocket, tag (the one-sentence claim above a card), analytic (spoken argument text), paragraph (plain text), or card (a searched card by label, inserted whole with its own formatting). In the text of items and insert actions only, you may mark words with **bold**, __underline__ and ==highlight==, for example labels like **Uniqueness:** or key terms in a standard; your reply text itself stays plain. Each item is one line (no line breaks). A DA is made of: a block title; UNIQUENESS (why the status quo is good now or will stay good, so the harm has not already happened and is not being avoided); LINK (what the plan does that triggers the disadvantage); INTERNAL LINK(S) (the causal chain from the link to the impact, one step per card or analytic); IMPACT (what the harm is, the mechanism for how it happens, and how big it is: magnitude, probability, timeframe, the big bad thing at the end); optionally impact calculus or turns. A CP is the text, net benefit, solvency, and competition. A K is link, impact, alternative, framework, role of the ballot. A T or theory shell is Interpretation, Violation, Standards (each a labelled warrant), Voters (fairness, education, drop the debater or the argument), plus counter-interpretation answers. If card search is available, search every part of the argument at once with an array of searches, each with a "for" label, then build the shell with real cards under a tag for each part and write analytics yourself for parts without good cards. Never claim a card says more than its tag shows.';
  }

  function pfSystemNote() {
    var n = PF.rounds.length;
    if (!n) return 'SAVED ROUNDS: the user has none saved yet, so there is nothing to look up.';
    var st = pfStats(PF.rounds);
    return 'SAVED ROUNDS: the user has ' + n + ' saved rounds in their portfolio (record ' + st.w + '-' + st.l + '). You cannot see them unless you look them up. ONLY when the user asks about their past rounds, record, judges, opponents, RFDs or patterns, reply with ONLY this JSON instead of a normal reply and you will be sent the data: {"lookup":{"kind":"stats" or "judge" or "opponent" or "rounds" or "search","name":"judge or opponent name","query":"words to filter or search for"}}. "stats" is the overall summary, "judge" and "opponent" use name, "rounds" lists recent rounds filtered by query (a tournament, side, W or L), "search" finds rounds whose votes, RFDs or notes mention the query. Never look anything up for other questions.';
  }

  function attachmentsBlock(chat, maxWords) {
    if (!chat.atts.length) return 'ATTACHED SELECTIONS: none.';
    var left = maxWords, out = ['ATTACHED SELECTIONS:'];
    chat.atts.forEach(function (a) {
      var words = a.text.split(/\s+/);
      var t = words.length > left ? words.slice(0, Math.max(0, left)).join(' ') + ' …(cut off)' : a.text;
      left -= words.length;
      out.push('[' + a.id + '] ' + t);
    });
    return out.join('\n');
  }

  function buildChatMessages(chat, maxWords) {
    var hist = chat.messages.filter(function (m) { return m.role === 'user' || m.role === 'assistant'; }).slice(-20);
    var out = [];
    hist.forEach(function (m) {
      var role = m.role === 'user' ? 'user' : 'model';
      var text = m.text || (m.actions && m.actions.length ? '(proposed an action)' : '(empty)');
      if (out.length && out[out.length - 1].role === role) out[out.length - 1].text += '\n\n' + text;
      else out.push({ role: role, text: text });
    });
    if (out.length && out[out.length - 1].role === 'user') {
      var lastTurn = out[out.length - 1];
      lastTurn.text = attachmentsBlock(chat, maxWords) + '\n\nUSER MESSAGE:\n' + lastTurn.text;
    }
    if (out.length && out[0].role === 'model') out.unshift({ role: 'user', text: '(conversation continues)' });
    return out;
  }

  function sanitizeActions(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (a) {
      if (out.length >= 60) return;
      if (!a || typeof a !== 'object' || ACTION_TYPES.indexOf(a.type) === -1) return;
      var c = { type: a.type, status: 'pending' };
      if (a.type === 'insert' || a.type === 'copy') {
        c.text = String(a.text || '').replace(/\s*\n+\s*/g, ' ').trim();
        if (!c.text) return;
        if (a.type === 'insert') {
          c.as = AS_TYPES.indexOf(a.as) !== -1 ? a.as : 'paragraph';
          c.after = String(a.after || '');
          c.position = a.position === 'above' ? 'above' : 'below';
        }
      } else if (a.type === 'shell') {
        c.title = String(a.title || '').replace(/\s+/g, ' ').trim().slice(0, 120);
        c.after = String(a.after || '');
        c.items = (Array.isArray(a.items) ? a.items : []).slice(0, 150).map(function (it) {
          if (!it || typeof it !== 'object') return null;
          var as = AS_TYPES.concat('card').indexOf(it.as) !== -1 ? it.as : 'paragraph';
          if (as === 'card') {
            var rf = String(it.ref || '');
            return /^C\d+$/.test(rf) ? { as: 'card', ref: rf, tag: String(it.tag || '').replace(/\s+/g, ' ').trim() } : null;
          }
          var tx = String(it.text || '').replace(/\s*\n+\s*/g, ' ').trim();
          return tx ? { as: as, text: tx } : null;
        }).filter(Boolean);
        if (!c.items.length) return;
      } else if (a.type === 'card') {
        c.ref = String(a.ref || '');
        c.after = String(a.after || '');
        if (!/^C\d+$/.test(c.ref)) return;
      } else {
        c.target = String(a.target || '');
        if (a.type === 'cut') {
          c.mode = a.mode === 'highlight' ? 'highlight' : 'full';
          c.claim = String(a.claim || '').replace(/\s+/g, ' ').trim().slice(0, 400);
          c.instructions = String(a.instructions || '').replace(/\s+/g, ' ').trim().slice(0, 800);
        }
      }
      out.push(c);
    });
    return out;
  }

  function describeAction(a) {
    if (a.type === 'insert') return 'Insert as ' + a.as + (a.after ? (a.position === 'above' ? ' above ' : ' after ') + a.after : '') + ': ' + a.text.slice(0, 70) + (a.text.length > 70 ? '…' : '');
    if (a.type === 'shell') {
      var nc = a.items.filter(function (x) { return x.as === 'card'; }).length;
      return 'Insert ' + (a.title || 'shell') + ': ' + a.items.length + ' items' + (nc ? ', ' + nc + ' cards' : '');
    }
    if (a.type === 'card') { var hc = hakuHits[a.ref]; return 'Insert card ' + a.ref + (hc ? ': ' + (hc.tag || hc.cite).slice(0, 80) : ''); }
    if (a.type === 'copy') return 'Copy: ' + a.text.slice(0, 70) + (a.text.length > 70 ? '…' : '');
    if (a.type === 'cut') {
      return (a.mode === 'highlight' ? 'Highlight-only cut of ' : 'Cut ') + (a.target || 'selection') +
        (a.claim ? '\nMust show: ' + a.claim : '') + (a.instructions ? '\nInstructions: ' + a.instructions : '');
    }
    return 'Make a cite from ' + (a.target || 'selection');
  }

  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function chatLoad(api) {
    if (chatState) return;
    var o = null;
    try { o = api.storage.get('chats'); } catch (e) { }
    chatState = o && Array.isArray(o.chats) ? { chats: o.chats, activeId: o.activeId } : { chats: [], activeId: null };
    chatState.chats.forEach(function (c) { c.messages = c.messages || []; c.atts = c.atts || []; c.nextAtt = c.nextAtt || c.atts.length + 1; });
    if (!chatState.chats.length) chatNew();
    if (!chatState.chats.some(function (c) { return c.id === chatState.activeId; })) chatState.activeId = chatState.chats[0].id;
  }

  function chatSave(api) {
    try {
      var chats = chatState.chats.slice(-40).map(function (c) { return { id: c.id, title: c.title, messages: c.messages.slice(-80), atts: c.atts, nextAtt: c.nextAtt }; });
      api.storage.set('chats', { chats: chats, activeId: chatState.activeId });
    } catch (e) { }
  }

  function chatNew() {
    var c = { id: uid('c'), title: 'New chat', messages: [], atts: [], nextAtt: 1 };
    chatState.chats.push(c);
    chatState.activeId = c.id;
    return c;
  }

  function activeChat() {
    for (var i = 0; i < chatState.chats.length; i++) if (chatState.chats[i].id === chatState.activeId) return chatState.chats[i];
    return chatState.chats[0];
  }

  function attFind(chat, id) {
    for (var i = 0; i < chat.atts.length; i++) if (chat.atts[i].id === id) return chat.atts[i];
    return null;
  }

  function chatAddAttachment(api, chat, g) {
    var last = chat.atts[chat.atts.length - 1];
    if (last && last.text === g.text) { notify(api, 'That selection is already in this chat.'); return false; }
    var maxW = Number(cfg(api, 'maxWords')) || 3000;
    if (g.text.split(/\s+/).length > maxW) { notify(api, 'CardMind: that selection is over ' + maxW + ' words.'); return false; }
    var id = 'S' + chat.nextAtt++;
    chat.atts.push({ id: id, text: g.text, raw: g.raw || g.text });
    chatDom[chat.id + '/' + id] = g;
    if (chat.title === 'New chat' && !chat.messages.length) chat.title = g.text.replace(/\s+/g, ' ').slice(0, 24);
    return true;
  }

  function addSelectionToChat(api, chat) {
    var g = grabSelection(api, false);
    if (g.error && lastDocRange) g = grabSelection(api, false, lastDocRange);
    if (g.error) { notify(api, 'CardMind chat: select some text in the document first.'); return false; }
    if (!g.root) { notify(api, 'CardMind chat: select text inside the document, not the panel.'); return false; }
    return chatAddAttachment(api, chat, g);
  }

  function anchorFromRange(r) {
    var n = r.endContainer;
    var el = n.nodeType === 3 ? n.parentElement : n;
    var root = el && el.closest ? el.closest('.ProseMirror') : null;
    var endBlockText = '';
    try { if (root) endBlockText = normText(blockOf(n, root).textContent); } catch (e) { }
    return { root: root, endNode: n, endBlockText: endBlockText, tail: '' };
  }

  function anchorFor(chat, ref) {
    ref = String(ref || '');
    if (/^S\d+$/.test(ref)) { var g = chatDom[chat.id + '/' + ref]; if (g) return g; }
    if (ref === 'end') return {};
    if (lastDocRange && lastDocRange.startContainer.isConnected) return anchorFromRange(lastDocRange);
    for (var i = chat.atts.length - 1; i >= 0; i--) { var gg = chatDom[chat.id + '/' + chat.atts[i].id]; if (gg) return gg; }
    return {};
  }

  function stripWs(t) { return String(t || '').replace(/\s+/g, ''); }

  function findTextRange(root, raw) {
    var want = stripWs(raw);
    if (!root || !want) return null;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var chars = [], map = [], nd = walker.nextNode();
    while (nd) {
      if (!isWidgetText(nd, root)) {
        var v = nd.nodeValue;
        for (var i = 0; i < v.length; i++) { var ch = v.charAt(i); if (!/\s/.test(ch)) { chars.push(ch); map.push([nd, i]); } }
      }
      nd = walker.nextNode();
    }
    var at = chars.join('').indexOf(want);
    if (at === -1) return null;
    var a = map[at], z = map[at + want.length - 1];
    var r = document.createRange();
    r.setStart(a[0], a[1]);
    r.setEnd(z[0], z[1] + 1);
    return r;
  }

  function restoreSelection(chat, id) {
    var att = attFind(chat, id), g = chatDom[chat.id + '/' + id];
    if (!att) return 'No such selection (' + id + ').';
    var root = g && g.root && g.root.isConnected ? g.root : document.querySelector('.ProseMirror');
    if (!root) return 'Could not find the document.';
    var raw = att.raw || att.text;
    var r = null;
    if (g && g.range && g.range.startContainer.isConnected && g.range.endContainer.isConnected) {
      var rs = stripWs(g.range.toString()), ws = stripWs(raw);
      if (rs && rs.length >= ws.length * 0.98 && ws.indexOf(rs) !== -1) r = g.range;
    }
    if (!r) r = findTextRange(root, raw);
    if (!r && raw.indexOf('\n') !== -1) r = findTextRange(root, raw.slice(raw.indexOf('\n') + 1));
    if (!r) return 'Could not find that text in the document any more (it was edited or removed). Select it again and add it to the chat.';
    if (g) g.range = r.cloneRange();
    root.focus({ preventScroll: true });
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r.cloneRange());
    return '';
  }

  async function insertFailed(status, text) {
    var copied = await copyText(text);
    var why = status === 'nopos' ? 'CardMind could not find where that text is in the document any more (it was edited, or the editor lost its place).'
      : 'The editor did not accept the new paragraph (' + status + ').';
    return why + (copied ? ' The text is on your clipboard, so paste it where you want it.' : ' Copy it from the chat instead.');
  }

  function parseMarks(text) {
    var plain = '', spans = [], re = /\*\*(.+?)\*\*|__(.+?)__|==(.+?)==/g, last = 0, m;
    while ((m = re.exec(text))) {
      plain += text.slice(last, m.index);
      var inner = m[1] || m[2] || m[3];
      spans.push({ a: plain.length, z: plain.length + inner.length, k: m[1] ? 'b' : m[2] ? 'u' : 'h' });
      plain += inner;
      last = re.lastIndex;
    }
    return { plain: plain + text.slice(last), spans: spans };
  }

  function styleKey(api, as) {
    var map = { analytic: 'analyticKey', tag: 'tagKey', block: 'blockKey', hat: 'hatKey', pocket: 'pocketKey' };
    return map[as] ? parseKeySpec(cfg(api, map[as]), /Mac/i.test(navigator.platform || '')) : null;
  }

  function caretToEnd(root, plain) {
    var norm = normText(plain), block = findBlockByText(root, norm) || findBlockWithTail(root, norm.slice(-60));
    if (!block) return;
    var tns = textNodesOf(block, root);
    if (!tns.length) return;
    var last = tns[tns.length - 1], r = document.createRange(), sel = window.getSelection();
    r.setStart(last, last.nodeValue.length);
    r.collapse(true);
    root.focus({ preventScroll: true });
    sel.removeAllRanges();
    sel.addRange(r);
  }

  async function insertMarked(api, anchor, text, as) {
    var pm = parseMarks(text), ins = await insertAfter(anchor, pm.plain);
    if (ins.status !== 'ok') return { status: ins.status };
    var root = ins.root, isMac = /Mac/i.test(navigator.platform || '');
    var delay = Math.max(0, Number(cfg(api, 'stepDelayMs')));
    if (!isFinite(delay)) delay = 8;
    if (pm.spans.length && ins.block) {
      var dom = blockTextOf(ins.block, root);
      if (dom.replace(/\u00a0/g, ' ') === pm.plain) {
        var words = [], runs = { b: [], u: [], h: [] };
        pm.spans.forEach(function (sp) {
          words.push({ block: 0, start: sp.a, end: sp.z });
          runs[sp.k].push({ first: words.length - 1, last: words.length - 1, block: 0 });
        });
        var ctx = { root: root, blocks: [{ el: ins.block, text: dom }], words: words };
        var kb = parseKeySpec(cfg(api, 'boldKey'), isMac), ku = parseKeySpec(cfg(api, 'underlineKey'), isMac), kh = parseKeySpec(cfg(api, 'highlightKey'), isMac);
        if (kb) await applyRuns(ctx, runs.b, kb, delay);
        if (ku) await applyRuns(ctx, runs.u, ku, delay);
        if (kh) await applyRuns(ctx, runs.h, kh, delay);
      }
    }
    caretToEnd(root, pm.plain);
    var key = styleKey(api, as);
    if (key) { pressKey(root, key); await settle(30); }
    return { status: 'ok', root: root };
  }

  async function insertText(api, chat, text, as, after, above) {
    var anchor = anchorFor(chat, after), spec = styleKey(api, as), unlock = lockInput();
    try {
      if (above && anchor.startBlockText !== undefined) {
        var plain = parseMarks(text).plain, ra = await insertAboveAnchor(anchor, plain, spec);
        finalizeEditor(anchor.root);
        return ra === 'ok' ? '' : await insertFailed(ra, plain);
      }
      var r = await insertMarked(api, anchor, text, as);
      if (r.status !== 'ok') return await insertFailed(r.status, parseMarks(text).plain);
      finalizeEditor(r.root);
      return '';
    } finally {
      unlock();
    }
  }

  function concreteAnchor(st) {
    var root = st.root && st.root.isConnected ? st.root : document.querySelector('.ProseMirror');
    if (!root) return st;
    if (st.endNode && st.endNode.isConnected) return { root: root, endNode: st.endNode, endBlockText: st.endBlockText, tail: st.tail };
    var b = (st.endBlockText && findBlockByText(root, st.endBlockText)) || (st.tail && findBlockWithTail(root, st.tail)) || lastTextBlock(root);
    var tns = b ? textNodesOf(b, root) : [];
    if (!tns.length) return st;
    var t = normText(b.textContent);
    return { root: root, endNode: tns[tns.length - 1], endBlockText: t, tail: t.slice(-60) };
  }

  async function runBatch(api, chat, list) {
    var same = list.length > 1 && list.every(function (x) { return x.type === 'card' && x.after === list[0].after; });
    if (same) {
      var base = concreteAnchor(anchorFor(chat, list[0].after));
      for (var i = list.length - 1; i >= 0; i--) await runAction(api, chat, list[i], false, base);
      return;
    }
    for (var j = 0; j < list.length; j++) await runAction(api, chat, list[j], j > 0);
  }

  async function insertShell(api, chat, a) {
    var total = a.items.length, done = 0, root = null, err = '', unlock = lockInput();
    var base = concreteAnchor(anchorFor(chat, a.after));
    try {
      for (var i = total - 1; i >= 0; i--) {
        var it = a.items[i];
        notify(api, 'Inserting ' + (a.title || 'shell') + ' (' + (done + 1) + '/' + total + ')…');
        if (it.as === 'card') {
          err = await insertCard(api, chat, it.ref, '', false, it.tag, base);
          if (err) break;
        } else {
          var r = await insertMarked(api, base, it.text, it.as);
          if (r.status !== 'ok') { err = await insertFailed(r.status, parseMarks(it.text).plain); break; }
          root = r.root;
        }
        done++;
      }
    } finally {
      unlock();
      finalizeEditor(root || base.root);
    }
    return err ? 'Inserted the last ' + done + ' of ' + total + ' items. ' + err : '';
  }

  function markedNode(text, css) {
    var pm = parseMarks(text), box = ocEl('div', css), pos = 0;
    var style = { b: 'font-weight:700;', u: 'text-decoration:underline;', h: 'background:#ffe06680;' };
    pm.spans.forEach(function (sp) {
      if (sp.a > pos) box.appendChild(document.createTextNode(pm.plain.slice(pos, sp.a)));
      box.appendChild(ocEl('span', style[sp.k], pm.plain.slice(sp.a, sp.z)));
      pos = sp.z;
    });
    if (pos < pm.plain.length) box.appendChild(document.createTextNode(pm.plain.slice(pos)));
    return box;
  }

  function shellPreview(api, chat, a) {
    var sh = pfShell('cardmind-preview', 'width:min(720px,94vw);max-height:90vh;display:flex;flex-direction:column;'), box = sh.box;
    box.appendChild(ocEl('div', 'font-size:15px;font-weight:600;', 'Preview: ' + (a.title || 'insert')));
    box.appendChild(ocEl('div', 'color:var(--cc-muted);margin:2px 0 10px;', 'This is what goes into the document. Remove anything you do not want, then insert.'));
    var list = ocEl('div', 'flex:1;min-height:0;overflow:auto;padding-right:4px;');
    box.appendChild(list);
    var KIND = { block: ['Block', 'font-size:15px;font-weight:700;'], hat: ['Hat', 'font-size:15px;font-weight:700;'], pocket: ['Pocket', 'font-size:15px;font-weight:700;'],
      tag: ['Tag', 'font-weight:700;'], analytic: ['Analytic', ''], paragraph: ['Text', 'color:var(--cc-muted);'], card: ['Card', ''] };
    var count = ocEl('div', 'color:var(--cc-muted);font-size:12px;');
    function draw() {
      list.textContent = '';
      a.items.forEach(function (it, i) {
        var row = ocEl('div', 'display:flex;gap:8px;align-items:flex-start;padding:6px 8px;margin-bottom:5px;background:var(--cc-panel);border-radius:6px;border-left:3px solid var(--cc-accent);');
        var main = ocEl('div', 'flex:1;min-width:0;');
        var k = KIND[it.as] || KIND.paragraph;
        main.appendChild(ocEl('div', 'font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--cc-muted);', k[0]));
        if (it.as === 'card') {
          var c = hakuHits[it.ref];
          if (!c) main.appendChild(ocEl('div', 'color:var(--cc-bad);', 'Card ' + it.ref + ' is no longer in memory. Ask for the search again.'));
          else {
            main.appendChild(markedNode(it.tag || c.tag || c.cite, 'font-weight:700;'));
            main.appendChild(ocEl('div', 'font-size:12px;color:var(--cc-muted);margin:2px 0 4px;', c.cite.slice(0, 200)));
            var body = ocEl('div', 'max-height:130px;overflow:auto;font-size:12px;line-height:1.5;padding:4px 6px;background:var(--cc-bg);border-radius:4px;');
            c.paras.forEach(function (p) {
              var pe = ocEl('div', 'margin-bottom:4px;');
              p.marks.forEach(function (m) {
                var css = (m.u ? 'text-decoration:underline;' : 'opacity:.55;') + (m.h ? 'background:#ffe06680;' : '') + (m.e ? 'font-weight:700;' : '');
                pe.appendChild(ocEl('span', css, p.text.slice(m.a, m.z)));
              });
              if (!p.marks.length) pe.textContent = p.text;
              body.appendChild(pe);
            });
            main.appendChild(body);
          }
        } else main.appendChild(markedNode(it.text, k[1] + 'white-space:pre-wrap;word-break:break-word;'));
        row.appendChild(main);
        var x = ocEl('button', BTN_CSS + 'padding:0 7px;', '×');
        x.title = 'Remove from the insert';
        x.onclick = function () { a.items.splice(i, 1); chatSave(api); draw(); };
        row.appendChild(x);
        list.appendChild(row);
      });
      var nc = a.items.filter(function (x) { return x.as === 'card'; }).length;
      count.textContent = a.items.length + ' item' + (a.items.length === 1 ? '' : 's') + (nc ? ', ' + nc + ' card' + (nc === 1 ? '' : 's') : '');
      go.disabled = !a.items.length;
    }
    var row = ocEl('div', 'display:flex;align-items:center;gap:8px;margin-top:12px;');
    row.appendChild(count);
    row.appendChild(ocEl('div', 'flex:1;'));
    var cancel = ocEl('button', BTN_CSS + 'padding:6px 14px;', 'Cancel');
    cancel.onclick = function () { sh.ov.close(); chatRender(api); };
    var go = ocEl('button', BTN_CSS + 'padding:6px 14px;background:var(--cc-accent);color:var(--cc-accentfg);font-weight:600;', 'Insert');
    go.onclick = function () { sh.ov.close(); runAction(api, chat, a); };
    row.appendChild(cancel); row.appendChild(go);
    box.appendChild(row);
    draw();
  }

  async function runAction(api, chat, a, chain, base) {
    a.status = 'running';
    chatRender(api);
    var err = '';
    try {
      if (a.type === 'copy') {
        err = (await copyText(a.text)) ? '' : 'Could not copy.';
      } else if (a.type === 'insert') {
        err = await insertText(api, chat, a.text, a.as, a.after, a.position === 'above');
      } else if (a.type === 'shell') {
        err = await insertShell(api, chat, a);
      } else if (a.type === 'card') {
        err = await insertCard(api, chat, a.ref, a.after, chain, undefined, base);
      } else if (a.type === 'cut') {
        err = restoreSelection(chat, a.target);
        if (!err) await cutSelection(api, a.mode, { claim: a.claim, instructions: a.instructions });
      } else if (a.type === 'cite') {
        var att = attFind(chat, a.target), g = chatDom[chat.id + '/' + a.target];
        if (!att) err = 'No such selection (' + a.target + ').';
        else await citeFromText(api, att.text, g || {});
      }
    } catch (e) { err = e && e.message ? e.message : String(e); }
    a.status = err ? 'failed' : 'done';
    a.note = err;
    chatSave(api);
    chatRender(api);
  }

  async function chatSend(api) {
    if (chatUI.busy) return;
    var chat = activeChat();
    var text = chatUI.draft.trim();
    if (!text) return;
    var mc = modelCfg(api);
    if (!mc.apiKey || !mc.model) { notify(api, 'CardMind: add your Gemini API key and model first.'); openSettings(api); return; }
    chat.messages.push({ id: uid('m'), role: 'user', text: text });
    if (chat.title === 'New chat') chat.title = text.slice(0, 24);
    chatUI.draft = '';
    chatUI.busy = true;
    chatRender(api);
    try {
      loadPrompts(api);
      var maxW = Number(cfg(api, 'maxWords')) || 3000;
      var thinking = mc.thinking;
      var msgs = buildChatMessages(chat, maxW), raw, obj, looked = [];
      for (;;) {
        raw = await callGemini({ thinking: thinking, apiKey: mc.apiKey, model: mc.model, system: chatSystem(), messages: msgs });
        obj = extractJson(raw) || {};
        var lk = obj.lookup && typeof obj.lookup === 'object' ? obj.lookup : null;
        var sr = obj.search && typeof obj.search === 'object' ? obj.search : null;
        if (!lk && !sr) break;
        if (looked.length >= 6) {
          msgs = msgs.concat([{ role: 'model', text: JSON.stringify(lk ? { lookup: lk } : { search: sr }) }, { role: 'user', text: 'LOOKUP LIMIT REACHED. Answer now with what you already have and do not ask for more lookups.' }]);
          raw = await callGemini({ thinking: thinking, apiKey: mc.apiKey, model: mc.model, system: chatSystem(), messages: msgs });
          obj = extractJson(raw) || {};
          break;
        }
        if (lk) {
          looked.push('rounds: ' + String(lk.kind || 'stats') + (lk.name ? ' ' + lk.name : lk.query ? ' ' + lk.query : ''));
          msgs = msgs.concat([{ role: 'model', text: JSON.stringify({ lookup: lk }) }, { role: 'user', text: 'LOOKUP RESULT (from the user\'s saved rounds):\n' + await pfLookup(lk) + '\n\nNow answer the user using this. Do not ask for another lookup unless you truly need different data.' }]);
        } else {
          var qs = (Array.isArray(sr) ? sr : [sr]).filter(function (x) { return x && typeof x === 'object'; }).slice(0, 8);
          if (!qs.length) break;
          looked.push('cards: ' + qs.map(function (x) { return String(x.q || '').slice(0, 30); }).join(' | '));
          var found = (await Promise.all(qs.map(function (q, qi) {
            var q2 = Object.assign({}, q, qs.length > 1 ? { compact: true, limit: q.limit || 10 } : {});
            return hakuSearchText(api, q2).then(
              function (t) { return 'SEARCH ' + (qi + 1) + (q.for ? ' (for ' + q.for + ')' : '') + ':\n' + t; },
              function (he) { return 'SEARCH ' + (qi + 1) + ' FAILED: ' + (he && he.message ? he.message : he) + ' Tell the user the search is unavailable and help without it.'; });
          }))).join('\n\n') + '\n\nNow answer the user using these. Pick by how well the tag fits and how strong the author is. Add a card action (or card items in a shell) for the ones you propose inserting.';
          msgs = msgs.concat([{ role: 'model', text: JSON.stringify({ search: sr }) }, { role: 'user', text: found }]);
        }
      }
      var reply = typeof obj.reply === 'string' ? obj.reply.trim() : '';
      var actions = sanitizeActions(obj.actions);
      if (!reply && !actions.length) reply = String(raw).trim();
      var msg = { id: uid('m'), role: 'assistant', text: reply, actions: actions };
      if (looked.length) msg.looked = looked.join('; ');
      chat.messages.push(msg);
      chatUI.busy = false;
      if (actions.length && cfg(api, 'chatAutoRun') === true) {
        await runBatch(api, chat, actions);
      }
    } catch (err) {
      chat.messages.push({ id: uid('m'), role: 'error', text: err && err.message ? err.message : String(err) });
    } finally {
      chatUI.busy = false;
      chatSave(api);
      chatRender(api);
    }
  }

  function E(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined && text !== null) e.textContent = text; return e; }

  function smallBtn(label, fn, extraCss) {
    var b = E('button', BTN_CSS + 'padding:2px 8px;cursor:pointer;' + (extraCss || ''), label);
    b.type = 'button';
    b.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
    b.onclick = fn;
    return b;
  }

  function chatClose() {
    chatUI.open = false;
    if (chatEl) { chatEl.remove(); chatEl = null; }
  }

  function chatRender(api) {
    if (!chatUI.open || !chatState) return;
    applyTheme(api);
    var prevMsgs = chatEl ? chatEl.querySelector('[data-cc=msgs]') : null;
    var atBottom = !prevMsgs || prevMsgs.scrollHeight - prevMsgs.scrollTop - prevMsgs.clientHeight < 40;
    var oldTop = prevMsgs ? prevMsgs.scrollTop : 0;
    var oldTa = chatEl ? chatEl.querySelector('textarea') : null;
    var hadFocus = oldTa && document.activeElement === oldTa;
    var caret = oldTa ? oldTa.selectionStart : 0;
    if (oldTa) chatUI.draft = oldTa.value;
    if (chatEl) chatEl.remove();

    if (chatUI.collapsed) {
      chatEl = E('div', themeVars() + 'position:fixed;top:120px;right:0;z-index:2147483000;');
      chatEl.id = CHAT_ID;
      var open = E('button', 'padding:10px 6px;font:600 12px system-ui,sans-serif;cursor:pointer;writing-mode:vertical-rl;background:var(--cc-accent);color:var(--cc-accentfg);border:0;border-radius:8px 0 0 8px;', 'Chat');
      open.onclick = function () { chatUI.collapsed = false; chatRender(api); };
      chatEl.appendChild(open);
      document.body.appendChild(chatEl);
      return;
    }

    var chat = activeChat();
    var p = E('div', themeVars() + 'position:fixed;top:56px;right:' + parShift() + 'px;bottom:0;width:' + chatW + 'px;max-width:92vw;z-index:2147483000;display:flex;flex-direction:column;box-sizing:border-box;background:var(--cc-bg);color:var(--cc-fg);color-scheme:var(--cc-scheme);font:13px/1.45 system-ui,sans-serif;border-left:1px solid var(--cc-border2);box-shadow:-4px 0 18px rgba(0,0,0,.35);');
    p.setAttribute('data-cc', 'panel');
    p.id = CHAT_ID;
    var grip = E('div', 'position:absolute;left:-4px;top:0;bottom:0;width:9px;cursor:ew-resize;z-index:1;');
    grip.title = 'Drag to resize. Double-click to reset.';
    function saveW() { try { localStorage.setItem('cardmind-chat-w', String(chatW)); } catch (e) { } }
    grip.addEventListener('mousedown', function (ev) {
      ev.preventDefault();
      var x0 = ev.clientX, w0 = p.getBoundingClientRect().width;
      function move(e) { chatW = Math.round(Math.max(240, Math.min(window.innerWidth * 0.8, w0 + x0 - e.clientX))); p.style.width = chatW + 'px'; }
      function up() { window.removeEventListener('mousemove', move, true); window.removeEventListener('mouseup', up, true); saveW(); }
      window.addEventListener('mousemove', move, true);
      window.addEventListener('mouseup', up, true);
    });
    grip.addEventListener('dblclick', function () { chatW = 390; p.style.width = '390px'; saveW(); });
    p.appendChild(grip);
    ['keydown', 'keyup', 'keypress'].forEach(function (t) {
      p.addEventListener(t, function (ev) {
        if (t === 'keydown' && (ev.ctrlKey || ev.metaKey) && ev.shiftKey && (ev.key === 'Q' || ev.key === 'q')) { ev.preventDefault(); chatClose(); }
        ev.stopPropagation();
      });
    });

    var head = E('div', 'display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--cc-border);');
    head.appendChild(E('div', 'font-weight:600;font-size:15px;flex:1;', 'CardMind chat'));
    head.appendChild(smallBtn('New chat', function () { chatNew(); chatSave(api); chatRender(api); }));
    head.appendChild(smallBtn('Hide', function () { chatUI.collapsed = true; chatRender(api); }));
    head.appendChild(smallBtn('Close', chatClose));
    p.appendChild(head);

    var tabs = E('div', 'display:flex;gap:4px;overflow-x:auto;padding:6px 8px;border-bottom:1px solid var(--cc-border);');
    chatState.chats.forEach(function (c) {
      var t = E('div', 'display:flex;align-items:center;gap:4px;flex:none;padding:2px 4px 2px 8px;border-radius:12px;cursor:pointer;border:1px solid ' + (c.id === chat.id ? 'var(--cc-accent);background:var(--cc-accentbg);' : 'var(--cc-border2);background:var(--cc-panel);'));
      t.appendChild(E('span', 'max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;', c.title));
      var x = smallBtn('×', function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        if (!window.confirm('Delete this chat?')) return;
        chatState.chats = chatState.chats.filter(function (k) { return k.id !== c.id; });
        if (!chatState.chats.length) chatNew();
        if (chatState.activeId === c.id) chatState.activeId = chatState.chats[chatState.chats.length - 1].id;
        chatSave(api); chatRender(api);
      }, 'border:0;background:transparent;padding:0 4px;');
      x.title = 'Delete chat';
      t.appendChild(x);
      t.onclick = function () { chatState.activeId = c.id; chatSave(api); chatRender(api); };
      tabs.appendChild(t);
    });
    p.appendChild(tabs);

    var msgs = E('div', 'flex:1;overflow:auto;padding:8px 10px;');
    msgs.setAttribute('data-cc', 'msgs');
    if (!chat.messages.length) {
      msgs.appendChild(E('div', 'color:var(--cc-muted);line-height:1.5;', 'Select text in the document and press the chat shortcut (or click + Add selection) to attach it as context. Then ask about it, or about anything. You can add more selections at any time, and keep several chats going.'));
    }
    chat.messages.forEach(function (m, mi) {
      var isUser = m.role === 'user', isErr = m.role === 'error';
      var box = E('div', 'margin:0 0 10px ' + (isUser ? '28px' : '0') + ';padding:7px 9px;border-radius:8px;line-height:1.45;background:' + (isErr ? 'var(--cc-errbg)' : isUser ? 'var(--cc-accentbg)' : 'var(--cc-panel)') + ';');
      box.appendChild(E('div', 'font-size:11px;color:var(--cc-muted);margin-bottom:2px;', isUser ? 'You' : isErr ? 'Error' : 'CardMind'));
      if (m.looked) box.appendChild(E('div', 'font-size:11px;color:var(--cc-muted);margin-bottom:3px;', 'Looked up (' + m.looked + ')'));
      if (m.text) box.appendChild(E('div', 'white-space:pre-wrap;word-break:break-word;', m.text));
      (m.actions || []).forEach(function (a) {
        var row = E('div', 'margin-top:6px;padding:5px 7px;border:1px dashed var(--cc-border2);border-radius:6px;background:var(--cc-bg);');
        row.appendChild(E('div', 'font-size:12px;white-space:pre-wrap;', describeAction(a)));
        var r2 = E('div', 'margin-top:4px;display:flex;gap:6px;align-items:center;');
        if (a.status === 'pending') {
          if (a.type === 'shell') r2.appendChild(smallBtn('Preview', function () { shellPreview(api, chat, a); }, 'font-weight:600;'));
          r2.appendChild(smallBtn('Run', function () { runAction(api, chat, a); }, 'font-weight:600;'));
          r2.appendChild(smallBtn('Skip', function () { a.status = 'skipped'; chatSave(api); chatRender(api); }));
        } else {
          r2.appendChild(E('span', 'font-size:12px;color:' + (a.status === 'failed' ? 'var(--cc-bad)' : 'var(--cc-good)') + ';', a.status === 'done' ? 'Done' : a.status === 'running' ? 'Running…' : a.status === 'skipped' ? 'Skipped' : 'Failed: ' + (a.note || '')));
        }
        row.appendChild(r2);
        box.appendChild(row);
      });
      var pend = (m.actions || []).filter(function (a) { return a.status === 'pending'; });
      if (pend.length > 1) {
        box.appendChild(smallBtn('Run all ' + pend.length, function () { runBatch(api, chat, pend); }, 'font-weight:600;margin-top:6px;'));
      }
      var bar = E('div', 'margin-top:5px;display:flex;flex-wrap:wrap;gap:5px;');
      if (m.text && !isErr) {
        bar.appendChild(smallBtn('Copy', function () { copyText(m.text).then(function (ok) { notify(api, ok ? 'Copied.' : 'Could not copy.'); }); }));
        if (!isUser) {
          bar.appendChild(smallBtn('Insert', function () { insertText(api, chat, m.text, 'paragraph', '').then(function (e) { if (e) notify(api, e); }); }));
          bar.appendChild(smallBtn('Insert as analytic', function () { insertText(api, chat, m.text, 'analytic', '').then(function (e) { if (e) notify(api, e); }); }));
        }
      }
      bar.appendChild(smallBtn('Delete', function () { chat.messages.splice(mi, 1); chatSave(api); chatRender(api); }));
      box.appendChild(bar);
      msgs.appendChild(box);
    });
    if (chatUI.busy) msgs.appendChild(E('div', 'color:var(--cc-muted);font-style:italic;', 'Thinking…'));
    p.appendChild(msgs);

    var attBox = E('div', 'padding:6px 10px;border-top:1px solid var(--cc-border);');
    var attHead = E('div', 'display:flex;align-items:center;gap:8px;margin-bottom:4px;');
    attHead.appendChild(E('div', 'flex:1;font-size:12px;color:var(--cc-muted);', 'Context: ' + chat.atts.length + ' selection' + (chat.atts.length === 1 ? '' : 's')));
    attHead.appendChild(smallBtn('+ Add selection', function () { if (addSelectionToChat(api, chat)) { chatSave(api); chatRender(api); } }));
    attBox.appendChild(attHead);
    chat.atts.forEach(function (a) {
      var row = E('div', 'display:flex;gap:6px;align-items:flex-start;margin-bottom:3px;padding:3px 6px;background:var(--cc-panel);border-radius:4px;font-size:12px;');
      var t = a.text.replace(/\s+/g, ' ');
      row.appendChild(E('div', 'flex:1;line-height:1.3;', a.id + ': ' + t.slice(0, 90) + (t.length > 90 ? '…' : '')));
      [['Cut', { type: 'cut', mode: 'full' }, 'Full cut: highlight, underline and emphasis'], ['HL', { type: 'cut', mode: 'highlight' }, 'Highlight only'], ['Cite', { type: 'cite' }, 'Make a cite from this']].forEach(function (d) {
        var ab = smallBtn(d[0], function () { runAction(api, chat, { type: d[1].type, mode: d[1].mode, target: a.id, status: 'pending' }); }, 'padding:0 6px;');
        ab.title = d[2];
        row.appendChild(ab);
      });
      var x = smallBtn('×', function () { chat.atts = chat.atts.filter(function (k) { return k.id !== a.id; }); delete chatDom[chat.id + '/' + a.id]; chatSave(api); chatRender(api); }, 'border:0;background:transparent;padding:0 4px;');
      x.title = 'Remove from context';
      row.appendChild(x);
      attBox.appendChild(row);
    });
    p.appendChild(attBox);

    var inRow = E('div', 'display:flex;gap:6px;padding:8px 10px;border-top:1px solid var(--cc-border);');
    var ta = E('textarea', 'flex:1;box-sizing:border-box;padding:5px 7px;font:inherit;color:var(--cc-fg);background:var(--cc-input);border:1px solid var(--cc-border2);border-radius:4px;resize:none;');
    ta.rows = 3; ta.placeholder = 'Ask about the selections, or anything…  (Enter sends, Shift+Enter for a new line)';
    ta.value = chatUI.draft;
    ta.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); chatUI.draft = ta.value; chatSend(api); }
    });
    var send = E('button', BTN_CSS + 'padding:6px 12px;font-weight:600;cursor:pointer;', 'Send');
    send.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
    send.onclick = function () { chatUI.draft = ta.value; chatSend(api); };
    inRow.appendChild(ta); inRow.appendChild(send);
    p.appendChild(inRow);

    document.body.appendChild(p);
    chatEl = p;
    msgs.scrollTop = atBottom ? msgs.scrollHeight : oldTop;
    if (hadFocus) { ta.focus(); ta.setSelectionRange(caret, caret); }
  }

  function trackDocSelection() {
    if (typeof document === 'undefined' || !document.addEventListener) return;
    document.addEventListener('selectionchange', function () {
      var sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      var r = sel.getRangeAt(0);
      var n = r.commonAncestorContainer;
      var el = n.nodeType === 3 ? n.parentElement : n;
      if (!el || !el.closest || el.closest('#' + CHAT_ID)) return;
      if (el.closest('.ProseMirror')) lastDocRange = r.cloneRange();
    });
  }

  function chatCommand(api, forceNew) {
    chatApi = api;
    chatLoad(api);
    var sel = window.getSelection();
    var hasSel = sel && sel.rangeCount > 0 && !sel.isCollapsed && !(sel.anchorNode && sel.anchorNode.parentElement && sel.anchorNode.parentElement.closest('#' + CHAT_ID));
    if (!hasSel && !forceNew) {
      if (chatUI.open && !chatUI.collapsed) { chatClose(); return; }
      chatUI.open = true; chatUI.collapsed = false;
      chatRender(api);
      return;
    }
    var chat = forceNew ? chatNew() : activeChat();
    chatUI.open = true; chatUI.collapsed = false;
    if (hasSel) addSelectionToChat(api, chat);
    chatSave(api);
    chatRender(api);
    notify(api, hasSel ? 'Added to the chat (' + chat.atts.length + ' selection' + (chat.atts.length === 1 ? '' : 's') + ').' : 'New chat started.');
  }

  trackDocSelection();

  var definition = {
    id: PLUGIN_ID,
    name: 'CardMind',
    apiVersion: 1,
    settings: [
      { key: 'geminiKey', label: 'Gemini API key', type: 'text', default: '', description: 'From aistudio.google.com. Stored locally by CardMirror. Sent only to Google.' },
      { key: 'geminiModel', label: 'Gemini model id', type: 'text', default: 'gemini-3.5-flash-lite', description: 'gemini-3.5-flash-lite is Google\'s fastest. gemini-3.6-flash is smarter but slower. Free-tier limits differ per model: check AI Studio.' },
      { key: 'geminiFallback', label: 'Fallback model', type: 'text', default: 'gemini-3.1-flash-lite', description: 'Used automatically when the main model is busy (503), rate limited or too slow. Type none to turn off.' },
      { key: 'geminiTimeout', label: 'Give up on a request after (seconds)', type: 'number', default: 30, description: 'Then the fallback model is tried.' },
      { key: 'geminiThinking', label: 'Gemini thinking level', type: 'select', default: 'minimal', options: ['minimal', 'low', 'medium', 'default'], description: 'minimal = fastest. Raise it only if cuts get worse. Models that cannot go that low fall back automatically.' },
      { key: 'strictness', label: 'Highlight style', type: 'select', default: 'tightest', options: ['tightest', 'medium', 'grammatical'], description: 'tightest = severe: key words only, drops all prepositions/articles. medium = drops most small words. grammatical = light: keeps small words so it reads cleaner.' },
      { key: 'twoPass', label: 'Two requests (highlight first, then underline and emphasis)', type: 'boolean', default: false, description: 'Slower, sometimes better. Off = one request (fast).' },
      { key: 'extraInstructions', label: 'Extra instructions', type: 'multiline', default: '', description: 'Appended to every request, e.g. "Prefer reading the impact over the internal link."' },
      { key: 'highlightKey', label: 'Highlight key', type: 'text', default: 'F11', description: 'Click the box and press the shortcut you use in CardMirror. Backspace resets.' },
      { key: 'underlineKey', label: 'Underline key', type: 'text', default: 'F9', description: 'Click the box and press the shortcut you use in CardMirror. Backspace resets.' },
      { key: 'emphasisKey', label: 'Emphasis key', type: 'text', default: 'F10', description: 'Click the box and press the shortcut you use in CardMirror. Backspace resets.' },
      { key: 'theme', label: 'Theme', type: 'select', default: 'dark', options: ['dark', 'light'], description: 'Colors for the settings window, the chat panel and the response panel. Applies the next time each one opens.' },
      { key: 'chatAutoRun', label: 'Run chat actions without asking', type: 'boolean', default: false, description: 'When the chat AI proposes an action (insert, cut, cite), run it right away instead of showing a Run button.' },
      { key: 'insertTag', label: 'Insert a generated tag', type: 'boolean', default: true, description: 'When the selected text has no tag, put the AI-written tag at the start of the body and turn it into a tag.' },
      { key: 'tagKey', label: 'Tag key', type: 'text', default: 'F7', description: 'Click the box and press the shortcut that makes a paragraph a tag in CardMirror. Backspace resets.' },
      { key: 'citeKey', label: 'Cite key', type: 'text', default: 'F8', description: 'Click the box and press the shortcut that applies the cite style in CardMirror. Backspace resets.' },
      { key: 'hakuEnabled', label: 'Let the chat search haku.cards for evidence', type: 'boolean', default: true, description: 'When you ask the chat to find a card or build an argument that needs evidence, it searches haku.cards and can insert the card.' },
      { key: 'hakuBase', label: 'Card search address', type: 'text', default: 'https://haku.cards', description: 'Change only if you use another host.' },
      { key: 'hakuEvent', label: 'Card search event', type: 'text', default: '', description: 'Optional event slug such as hspolicy, ndtceda, hsld, nfald or hspf. Leave blank to search all.' },
      { key: 'hakuYears', label: 'Card search years', type: 'text', default: '', description: 'Optional, comma separated, e.g. 2026,2025. Leave blank for all years.' },
      { key: 'hakuLimit', label: 'Cards per search', type: 'number', default: 20, description: 'Default per search, from 1 to 50. The chat can ask for more or fewer on its own.' },
      { key: 'boldKey', label: 'Bold key', type: 'text', default: 'Ctrl-B', description: 'Used when the chat bolds words in what it inserts. Backspace resets.' },
      { key: 'blockKey', label: 'Block title key', type: 'text', default: 'F6', description: 'Makes a paragraph a block title. Backspace resets.' },
      { key: 'hatKey', label: 'Hat key', type: 'text', default: 'F5', description: 'Makes a paragraph a hat. Backspace resets.' },
      { key: 'pocketKey', label: 'Pocket key', type: 'text', default: 'F4', description: 'Makes a paragraph a pocket. Backspace resets.' },
      { key: 'analyticKey', label: 'Analytic key', type: 'text', default: 'Ctrl-F7', description: 'Click the box and press the shortcut that turns a paragraph into an analytic in CardMirror. Backspace resets.' },
      { key: 'cxSeries', label: 'CX: number of question series', type: 'number', default: 4, description: 'Each series is an opening question plus follow-ups. Each one becomes its own analytic.' },
      { key: 'cxInstructions', label: 'CX instructions', type: 'multiline', default: '', description: 'Appended to every CX request, e.g. "Focus on the internal link."' },
      { key: 'responseWords', label: 'Response length (words)', type: 'text', default: '', description: 'Optional. Leave blank to let the AI decide how long the response is.' },
      { key: 'responseInstructions', label: 'Response instructions', type: 'multiline', default: '', description: 'Appended to every response request, e.g. "Always include a turn if there is one."' },
      { key: 'stepDelayMs', label: 'Delay between marks (ms)', type: 'number', default: 8, description: 'Lower = faster. Raise it (try 20 to 40) if some marks are missed.' },
      { key: 'hlTarget', label: 'Highlight target (% of card)', type: 'number', default: 18, description: 'About how much of the card gets highlighted. Raise it if cuts feel too thin, lower it for tighter cuts.' },
      { key: 'ulTarget', label: 'Underline target (% of card)', type: 'number', default: 50, description: 'About how much gets underlined. Always at least 10 points above the highlight target.' },
      { key: 'chunkWords', label: 'Split cards longer than this many words into parts', type: 'number', default: 300, description: 'Shorter parts follow your highlight target much more closely. Longer cards are split; each part is shown what was already highlighted so the read stays coherent.' },
      { key: 'parallelChunks', label: 'Run split parts at the same time', type: 'boolean', default: false, description: 'Faster on very long cards, but parts no longer see each other, so the read can be less coherent.' },
      { key: 'retryThin', label: 'Retry once if the cut comes back too thin', type: 'boolean', default: false, description: 'Better coverage, but doubles the wait when it triggers.' },
      { key: 'maxWords', label: 'Max words per card', type: 'number', default: 3000 },
      { key: 'promptCut', label: 'Cut prompt (how highlight, underline and emphasis are chosen)', type: 'multiline', default: '', description: 'Edit freely. The size targets, severity and JSON reply format are added automatically. Restore default resets it.' },
      { key: 'promptRespond', label: 'Response prompt (analytic answers)', type: 'multiline', default: '', description: 'Edit freely. Length and the JSON reply format are added automatically.' },
      { key: 'promptTag', label: 'Tag prompt (used when the selection has no tag)', type: 'multiline', default: '', description: 'Edit freely. The JSON reply format is added automatically.' },
      { key: 'promptChat', label: 'Chat prompt (side chat assistant)', type: 'multiline', default: '', description: 'Edit freely. The selections, the action commands and the JSON reply format are added automatically.' },
      { key: 'ocEnabled', label: 'Connect OpenCaselist (optional)', type: 'boolean', default: false, description: 'Checks for your current round and shows your side, opponent and judges. Your Tabroom login is stored only in this browser and sent only to api.opencaselist.com.' },
      { key: 'ocUser', label: 'OpenCaselist username', type: 'text', default: '' },
      { key: 'ocPass', label: 'OpenCaselist password', type: 'text', default: '' },
      { key: 'ocPollMin', label: 'Check for a new round every (minutes)', type: 'number', default: 2 },
      { key: 'ocShowPanel', label: 'Show the round panel', type: 'boolean', default: true, description: 'You can also hide it with the x on the panel.' },
      { key: 'ocPanelPos', label: 'Round panel position', type: 'select', default: 'top', options: ['top', 'bottom'] },
      { key: 'ocCaselist', label: 'Caselist for scouting', type: 'text', default: 'hspolicy26', description: 'The caselist slug in opencaselist.com links, e.g. hspolicy26 or ndtceda26.' },
      { key: 'ocBase', label: 'OpenCaselist API address', type: 'text', default: 'https://api.opencaselist.com/v1', description: 'Change only if you use your own proxy.' },
      { key: 'promptParadigm', label: 'Paradigm prompt (summarizing judge paradigms)', type: 'multiline', default: '', description: 'Edit freely. The JSON reply format is added automatically.' },
      { key: 'promptScout', label: 'Scout prompt (opponent scouting)', type: 'multiline', default: '', description: 'Edit freely. The JSON reply format is added automatically.' },
      { key: 'promptCx', label: 'CX prompt (cross-examination questions)', type: 'multiline', default: '', description: 'Edit freely. The number of series and the JSON reply format are added automatically.' },
      { key: 'promptCite', label: 'Cite prompt', type: 'multiline', default: '', description: 'Edit freely. {DATE} becomes today\'s date. The reply format the plugin parses is added automatically.' },
    ],
    
commands: [
      {
        id: PLUGIN_ID + '.cutSelection',
        label: 'Cut card (AI highlight, underline, emphasis)',
        keywords: ['cut', 'card', 'highlight', 'underline', 'emphasis', 'ai', 'gemini'],
        defaultKey: 'Ctrl-Shift->',
        run: function (api) { bindSettingsApi(api); return cutSelection(api, 'full'); },
      },
      {
        id: PLUGIN_ID + '.highlightOnly',
        label: 'Cut card: highlight only (fastest)',
        keywords: ['cut', 'card', 'highlight', 'only', 'fast', 'quick'],
        defaultKey: 'Ctrl-Shift-<',
        run: function (api) { bindSettingsApi(api); return cutSelection(api, 'highlight'); },
      },
      {
        id: PLUGIN_ID + '.respond',
        label: 'Respond to argument (select theirs, then your position)',
        keywords: ['respond', 'response', 'answer', 'analytic', 'block', 'frontline', 'ai'],
        defaultKey: 'Ctrl-.',
        run: function (api) { bindSettingsApi(api); return respondStart(api); },
      },
      {
        id: PLUGIN_ID + '.chat',
        label: 'Chat: open the chat panel / add selection to chat',
        keywords: ['chat', 'ask', 'assistant', 'ai', 'panel'],
        defaultKey: 'Ctrl-Shift-Q',
        run: function (api) { bindSettingsApi(api); return chatCommand(api, false); },
      },
      {
        id: PLUGIN_ID + '.chatNew',
        label: 'Chat: start a new chat with this selection',
        keywords: ['chat', 'new chat', 'ai'],
        defaultKey: null,
        run: function (api) { bindSettingsApi(api); return chatCommand(api, true); },
      },
      {
        id: PLUGIN_ID + '.cx',
        label: 'CX generator (cross-examination questions with follow-ups)',
        keywords: ['cx', 'cross', 'examination', 'questions', 'follow', 'ups', 'ai'],
        defaultKey: 'Ctrl-Shift-;',
        run: function (api) { bindSettingsApi(api); return cxRun(api); },
      },
      {
        id: PLUGIN_ID + '.ocCheck',
        label: 'OpenCaselist: check for my current round now',
        keywords: ['opencaselist', 'tabroom', 'round', 'pairing', 'opponent', 'judge', 'check'],
        defaultKey: null,
        run: function (api) { bindSettingsApi(api); if (cfg(api, 'ocEnabled') !== true) { notify(api, 'Turn on OpenCaselist in CardMind settings first.'); openSettings(api); return; } OC.hidden = false; return ocPoll(api, true); },
      },
      {
        id: PLUGIN_ID + '.ocManual',
        label: 'Round: set a round manually (test, or any past round)',
        keywords: ['round', 'manual', 'test', 'demo', 'opponent', 'judge', 'opencaselist'],
        defaultKey: 'Ctrl-;',
        run: function (api) { bindSettingsApi(api); return ocManual(api); },
      },
      {
        id: PLUGIN_ID + '.ocExit',
        label: 'Round: end the round (clears the round context for the AI)',
        keywords: ['round', 'end', 'exit', 'clear', 'leave', 'context'],
        defaultKey: null,
        run: function (api) { bindSettingsApi(api); return ocExit(api); },
      },
      {
        id: PLUGIN_ID + '.portfolio',
        label: 'Debate portfolio (your rounds, records, judges, RFDs)',
        keywords: ['portfolio', 'rounds', 'record', 'stats', 'rfd', 'judges', 'history', 'win', 'loss'],
        defaultKey: 'Ctrl-[',
        run: function (api) { bindSettingsApi(api); return pfPortfolio(api); },
      },
      {
        id: PLUGIN_ID + '.reset',
        label: 'CardMind: reset (close CardMind windows, fix typing)',
        keywords: ['reset', 'fix', 'typing', 'stuck', 'close', 'cardmind'],
        defaultKey: null,
        run: function (api) { bindSettingsApi(api); return cmReset(api); },
      },
      {
        id: PLUGIN_ID + '.ocScout',
        label: 'Opponent scout (what they read on this side before)',
        keywords: ['scout', 'opponent', 'opencaselist', 'prep', 'rounds'],
        defaultKey: null,
        run: function (api) { bindSettingsApi(api); return ocScout(api); },
      },
      {
        id: PLUGIN_ID + '.paradigms',
        label: 'Paradigms: paste judge paradigms and summarize',
        keywords: ['paradigm', 'paradigms', 'judge', 'summarize', 'tabroom'],
        defaultKey: null,
        run: function (api) { bindSettingsApi(api); return ocParadigmPanel(api); },
      },
      {
        id: PLUGIN_ID + '.cite',
        label: 'Make cite from selected info (author, date, F8 mark)',
        keywords: ['cite', 'citation', 'author', 'date', 'f8', 'ai'],
        defaultKey: 'Ctrl-,',
        run: function (api) { bindSettingsApi(api); return citeRun(api); },
      },
      {
        id: PLUGIN_ID + '.settings',
        label: 'CardMind: Settings (API key, model, keys)',
        keywords: ['cardmind', 'card cutter', 'settings', 'api key', 'gemini', 'model', 'prompts', 'config'],
        defaultKey: 'Ctrl-Shift-?',
        run: function (api) { openSettings(api); },
      },
    ],
  };

  if (typeof window !== 'undefined' && typeof window.__registerCardMirrorPlugin === 'function') {
    window.__registerCardMirrorPlugin(definition);
    ocRestore();
    pfRefresh();
    ocStart(activeSettingsApi || {});
    setTimeout(function () { ocRender(activeSettingsApi || {}); }, 800);
    banner('CardMind loaded. Open the command palette and search "CardMind".');
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      definition: definition,
      tokenize: tokenize, numberedText: numberedText, extractJson: extractJson,
      normalizeRanges: normalizeRanges, rangesToFlags: rangesToFlags, buildFlags: buildFlags,
      pfStats: pfStats, pfAnalytics: pfAnalytics, parseMarks: parseMarks, hakuNormalize: hakuNormalize, hakuSearchText: hakuSearchText, pfHistoryText: pfHistoryText, normalizeRound: normalizeRound, roundKey: roundKey, roundContext: roundContext, formatCx: formatCx, cxSystem: cxSystem, flagsToRuns: flagsToRuns, closeGaps: closeGaps, buildGeminiLadder: buildGeminiLadder, callGemini: callGemini, unify: unify, clipRanges: clipRanges, splitChunks: splitChunks, mapSettled: mapSettled, parseRangeString: parseRangeString, chatSystem: chatSystem, buildChatMessages: buildChatMessages, sanitizeActions: sanitizeActions, describeAction: describeAction, formatAnalytic: formatAnalytic, formatCx: formatCx, cxSystem: cxSystem, formatTag: formatTag, tagSystem: tagSystem, citeSystem: citeSystem, parseCiteReply: parseCiteReply, deriveCiteTokens: deriveCiteTokens, todayStr: todayStr, loadPromptsFor: function (o) { Object.assign(custom, o); }, responseSystem: responseSystem, responseMessage: responseMessage, parseKeySpec: parseKeySpec, trimRuns: trimRuns, specFromEvent: specFromEvent, computeTargets: computeTargets, targetsText: targetsText, cardMessage: cardMessage,
      highlightSystem: highlightSystem, underlineEmphasisSystem: underlineEmphasisSystem, singlePassSystem: singlePassSystem,
    };
  }
})();
