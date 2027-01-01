#!/usr/bin/env node
// Usage: node test_script.js script.js "user msg 1" "user msg 2" ...
// Options: --app (phone app: no state/scene), --arrive (run the chat-open step first),
//          --pick NAME (next message is that pressed choice), --bot "text" (earlier bot reply)
// A mock built from the docs, not Janitor itself.
const fs = require('fs'), vm = require('vm');
const args = process.argv.slice(2);
const file = args.shift();
if (!file) { console.error('usage: node test_script.js script.js "message" ...'); process.exit(2); }
let app = false, arrive = false, pick = null;
const turns = [], history = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--app') app = true;
  else if (args[i] === '--arrive') arrive = true;
  else if (args[i] === '--pick') pick = args[++i];
  else if (args[i] === '--bot') history.push({ message: args[++i], is_bot: true });
  else { turns.push({ msg: args[i], pick }); pick = null; }
}
if (!turns.length) turns.push({ msg: 'hello', pick: null });
if (arrive) turns.unshift({ msg: '', pick: null, mode: 'arrive' });
const code = fs.readFileSync(file, 'utf8');
const bare = code.replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g, '""').replace(/\/\/.*$/gm, '');
let failed = false;
const fail = (m) => { console.log('FAIL:', m); failed = true; };
const banned = [
  [/\b(fetch|XMLHttpRequest|setTimeout|setInterval|require|localStorage|document|window)\b/, 'unavailable in Janitor'],
  [/\b(async|await|import)\b/, 'async/modules unsupported'],
  [/\b(eval|Proxy|Reflect)\b|globalThis\s*\[|while\s*\(\s*true\s*\)/, 'refused at publish'],
  [/character\.(personality|scenario|example_dialogs)\s*=(?!=)/, 'plain = can wipe the card; use +=']];
for (const [re, why] of banned) { const m = bare.match(re); if (m) fail(why + ' -> ' + m[0]); }
const size = (o) => Buffer.byteLength(JSON.stringify(o));
const copy = (o) => JSON.parse(JSON.stringify(o));
let state = {}, save = {}, record = {};
turns.forEach((t, i) => {
  if (t.msg) history.push({ message: t.msg, is_bot: false });
  const base = { name: 'Test', personality: 'BASE_P', scenario: 'BASE_S', example_dialogs: 'BASE_E' };
  const context = {
    character: { ...base },
    chat: { mode: t.mode || 'new', last_user_message: t.msg, last_message: t.msg, picked_choice: t.pick,
      heard_cue: null, persona_name: 'Tester', message_count: history.length, last_messages: history.slice(-3),
      luck: [0, 1, 2, 3, 4, 5].map(() => Math.random()) },
    state: app ? {} : copy(state), save: copy(save), board: { top: [], count: 0, rank: null },
    entries: [], scene: app ? undefined : { record: copy(record) } };
  console.log(`\n== ${i + 1} [${context.chat.mode}] ${t.msg}`);
  try { vm.runInNewContext(code, { context, console }, { timeout: 1000 }); }
  catch (e) { return fail('crashed: ' + e.message); }
  for (const k of ['personality', 'scenario', 'example_dialogs']) {
    const v = String(context.character[k]);
    if (!v.startsWith(base[k])) { fail(k + ' was overwritten'); continue; }
    if (v.length > base[k].length) console.log(`+ ${k}: ${v.slice(base[k].length).trim()}`);
  }
  if (!app) {
    if (size(context.state) > 4096) fail('state over 4 KB, change dropped'); else state = copy(context.state);
    console.log('state:', JSON.stringify(state));
  }
  save = copy(context.save);
  if (size(save) > 16384) fail('save over 16 KB');
  const sc = context.scene;
  if (sc) {
    for (const [k, v] of Object.entries(sc.set || {})) {
      if (v === null) delete record[k];
      else if (typeof v === 'number' || typeof v === 'boolean' || /^[a-z]+$/.test(v)) record[k] = v;
      else fail(`record field ${k} must be number, boolean or one lowercase word`);
    }
    if (Object.keys(record).length > 12) fail('more than 12 record fields');
    const on = sc.on || [];
    if (on.length > 16) fail('more than 16 scene items');
    for (const [place, max] of Object.entries({ mood: 1, title: 1, waiting: 1, tracker: 4, roll: 2, choice: 4, cue: 3 }))
      if (on.filter((x) => x.place === place && !x.when).length > max) fail(`too many ${place} items`);
    if (on.length) console.log('scene:', JSON.stringify(on));
  }
  for (const g of context.games || []) {
    if (size(g) > 32768) fail('game over 32 KB');
    if (g.js) try { new Function('game', g.js); } catch (e) { fail('game js: ' + e.message); }
    console.log('game:', g.name);
  }
  if (context.entries.length) console.log('entries:', JSON.stringify(context.entries));
  if (context.media) console.log('media:', JSON.stringify(context.media));
});
process.exit(failed ? 1 : 0);
