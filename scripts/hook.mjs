#!/usr/bin/env node
// enough-research: counts how much Claude looks things up for one request, and speaks up when it is plenty.
// Usage by hand: hook.mjs set quick|normal|deep|off     hook.mjs show
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const file = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'enough-research.json');
// web: searches and pages. read: files opened or searched since Claude last did something. helpers: research agents.
const LEVELS = { quick: { web: 3, read: 8, helpers: 1 }, normal: { web: 6, read: 20, helpers: 2 }, deep: { web: 30, read: 80, helpers: 10 }, off: null };
const level = () => { try { const l = JSON.parse(fs.readFileSync(file, 'utf8')).level; return Object.hasOwn(LEVELS, l) ? l : 'normal'; } catch { return 'normal'; } };
const DEEP = /\b(deep(ly)?[- ]?(dive|research)?|thorough(ly)?|exhaustive(ly)?|comprehensive(ly)?|in[- ]depth|literature review|keep (looking|searching|digging)|look (everywhere|harder)|every (file|source|page)|all (the )?(files|sources)|as much as you can|swarm|full audit|research (report|paper))\b/i;
const QUICK = /\b(quick(ly)?|briefly|short answer|just tell me|don['’]?t (over)?(research|think))\b/i;
const RULE = `enough-research is on. Look things up to answer the question, not to be complete. Before you search, know what you need to find out; stop as soon as you could answer, and do not look for more sources that say the same thing. Things you know well and that do not change need no search. Prices, versions, news, laws, health and anything the person asked you to check do. For code, open the files the change touches, not the whole project. If you stop with something unchecked that matters, say so in one line. Never guess to save a search.`;

const kind = (i) => { const n = i.tool_name ?? '', t = i.tool_input ?? {}; if (/^(WebSearch|WebFetch)$/.test(n) || /^mcp__.*(web_?search|search_web|web_?fetch|fetch_url|scrape|crawl)/i.test(n)) return 'web'; if (/^(Read|Grep|Glob)$/.test(n)) return 'read'; if (/^(Agent|Task)$/.test(n)) return /explore|research|plan/i.test(t.subagent_type ?? '') || /\b(research|search|find out|look (up|into|for)|investigate)\b/i.test(t.description ?? '') ? 'helpers' : null; if (/^(Write|Edit|MultiEdit|NotebookEdit)$/.test(n)) return 'work'; return null; };
const NAME = { web: ['web lookup', 'web lookups'], read: ['file lookup', 'file lookups'], helpers: ['research helper', 'research helpers'] };

const [cmd, value] = process.argv.slice(2);
if (cmd === 'set') { if (!Object.hasOwn(LEVELS, value ?? '')) { console.log('Use: quick, normal, deep or off'); process.exit(1); } fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify({ level: value }) + '\n'); }
if (cmd === 'set' || cmd === 'show') { const l = LEVELS[level()]; console.log(`enough-research is set to "${level()}"${l ? `: Claude is told to wrap up after ${l.web} web lookups or ${l.read} file lookups for one request` : ''}.`); process.exit(0); }

let i = {}; try { i = JSON.parse(fs.readFileSync(0, 'utf8')); } catch { process.exit(0); }
const say = (o) => console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: i.hook_event_name, ...o } })), clean = (s) => String(s ?? '').replace(/[^\w-]/g, '');
const dir = path.join(os.tmpdir(), 'enough-research'), log = path.join(dir, `${clean(i.session_id) || 'none'}${i.agent_id ? '-' + clean(i.agent_id) : ''}`), now = level();
const picked = path.join(dir, `${clean(i.session_id) || 'none'}.level`);
if (now === 'off') process.exit(0);
if (i.hook_event_name === 'SessionStart') say({ additionalContext: RULE });
else if (i.hook_event_name === 'UserPromptSubmit') {
  // A new request starts a new count. The words in it can ask for more or less.
  const p = String(i.prompt ?? ''), l = DEEP.test(p) ? 'deep' : QUICK.test(p) && now === 'normal' ? 'quick' : now; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(log, ''); fs.writeFileSync(picked, l);
} else {
  const k = kind(i); if (!k) process.exit(0); let L = LEVELS[now]; try { L = LEVELS[fs.readFileSync(picked, 'utf8')] ?? L; } catch { /* no prompt seen yet */ }
  // One letter a lookup, added to the end, so lookups running side by side all count.
  const seen = () => { try { return fs.readFileSync(log, 'utf8'); } catch { return ''; } }, count = (s) => (k === 'read' ? s.slice(s.lastIndexOf('k') + 1) : s).split(k[0]).length - 1, add = (c) => { fs.mkdirSync(dir, { recursive: true }); fs.appendFileSync(log, c); };
  if (i.hook_event_name === 'PostToolUse') {
    if (k === 'work') { add('k'); process.exit(0); } add(k[0]); const n = count(seen()), max = L[k];
    if (n === max) say({ additionalContext: `enough-research: that was ${n} ${NAME[k][n === 1 ? 0 : 1]} for this request. Can you answer now? If yes, stop looking and do it. If something important is still missing, look up only that.` });
  } else if (i.hook_event_name === 'PreToolUse' && k !== 'work') {
    // Far past the limit: hold one lookup so Claude has to stop and think, then let it carry on.
    const s = seen(), n = count(s), max = L[k], holds = s.split(k[0].toUpperCase()).length - 1;
    if (n >= max * 2 * (holds + 1)) { add(k[0].toUpperCase()); say({ permissionDecision: 'deny', permissionDecisionReason: `enough-research held this one: ${n} ${NAME[k][1]} already for one request. Answer with what you have, and say in one line what you did not check. If you really cannot answer without it, tell the person in one sentence what is missing, then try again and it will go through.` }); }
  }
}
