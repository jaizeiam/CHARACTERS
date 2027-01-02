// Name: Fever Shore — Island Clocks & Scene
// Settings: Configure > Behavior: Chat state ON.
// Test trigger: "I check on the women and look around the wreck."

(function () {
const { chat, character } = context;
const mode = chat.mode;
if (mode !== 'new' && mode !== 'regenerate') return;

const st = context.state || {};
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const rnd = chat.luck || [0.5, 0.5, 0.5, 0.5, 0.5, 0.5];

const WOMEN = ['elena', 'priya', 'sol'];
const META = {
  elena: { name: 'Elena', role: 'Pilot' },
  priya: { name: 'Priya', role: 'Doctor' },
  sol: { name: 'Sol', role: 'Flight attendant' },
};
const PLACE_LABEL = {
  beach: 'Crash Beach',
  grove: 'Spring Grove',
  station: 'Verena Station',
  aurelia: 'The Aurelia',
  ridge: 'Signal Ridge',
};
const FEVER_LABEL = ['calm', 'warm, prickling', 'flushed, slick', 'aching, wet', 'desperate', 'PEAK'];
const END_META = {
  signal: { title: 'Signal Fire', subtitle: 'Rescue reaches Verena' },
  halcyon: { title: "Halcyon's Terms", subtitle: 'The survey vessel arrives' },
  island: { title: "The Island's Own", subtitle: 'Verena keeps its four' },
  last: { title: 'The Last Sweep', subtitle: 'The search passes on' },
};

const mk = () => ({ s: 0, r: 0, t: 0, d: 0, j: 0, pd: [], preg: false, fm: false, peak: false, f: 0 });
const freshFlags = () => ({
  stn: false, au: false, ridge: false, gen: false, bat: false,
  cab: false, crate: false, log: false, fire: false, rescue: false, hal: -1,
});

if (!st.day || !st.w || !st.fl) {
  st.day = 1;
  st.dt = 0;
  st.bloom = 0;
  st.search = 0;
  st.place = 'beach';
  st.w = { elena: mk(), priya: mk(), sol: mk() };
  st.w.sol.s = 8;
  st.fl = freshFlags();
  st.botHash = 0;
  st.end = '';
  st.lastW = '';
  st.turns = 0;
}
for (const n of WOMEN) if (!st.w[n]) st.w[n] = mk();
if (!st.fl) st.fl = freshFlags();
const fl = st.fl;

const hash = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
};

const placeFromText = (t) => {
  const low = t.toLowerCase();
  if (/\b(aurelia|supply ship|north reef|wrecked ship)\b/.test(low)) return 'aurelia';
  if (/\b(signal ridge|north cliff|cliff top|the ridge)\b/.test(low)) return 'ridge';
  if (/\b(verena station|research station|the station|radio room|lab cabinet|generator room)\b/.test(low)) return 'station';
  if (/\b(spring grove|the grove|warm spring|mineral spring|pink stream)\b/.test(low)) return 'grove';
  if (/\b(crash beach|south cove|the beach|the wreck|fuselage)\b/.test(low)) return 'beach';
  return null;
};

const markPlace = (p) => {
  st.place = p;
  if (p === 'station') fl.stn = true;
  if (p === 'aurelia') fl.au = true;
  if (p === 'ridge') fl.ridge = true;
};

const advanceDay = (notes) => {
  st.day += 1;
  st.dt = 0;
  st.bloom = Math.min(6, st.bloom + (st.place === 'station' ? 1 : 2));
  st.search = Math.min(6, st.search + 1);
  if (fl.hal > 0) {
    fl.hal -= 1;
    if (fl.hal === 0) notes.push('A Halcyon survey vessel is arriving off Verena.');
  }
  for (const n of WOMEN) st.w[n].s += st.bloom >= 3 && st.place !== 'station' ? 5 : 3;
  notes.push('A new day begins on Verena.');
};

const notes = [];
const rolls = [];
const relieved = new Set();
const SEX = /\b(cock|dick|penis|shaft|pussy|cunt|clit|fuck\w*|thrust\w*|pound\w*|ride|rides|rode|riding|straddl\w*|inside|wet|slick|clench\w*|spasm\w*|shudder\w*|quiver\w*|hips|grind\w*)\b/i;
const ORGASM = /\b(cums?|cumming|climax(?:es|ed|ing)?|orgasm(?:s|ed|ing)?|(?:she|he|elena|priya|sol)\s+comes\b|(?:comes?|coming|came)\s+(?:hard|again|apart|undone|inside|on\b|around\b|for\b)|(?:make|makes|made|fuck|fucks|fucked|fucking|pound|pounds|pounded|ride|rides|rode)\s+(?:her\s+)?(?:come|cum)|(?:fuck|fucks|fucked|fucking)\s+(?:her\s+)?through)\b/i;
const COCK = /\b(cock|dick|penis|shaft)\b/i;
const ACTION = /\b(fuck\w*|thrust\w*|pound\w*|ride|rides|rode|riding|straddl\w*|inside her|in her (?:pussy|cunt))\b/i;
const ONLY_HAND = /\b(fingers?|tongue|toys?|mouth|hands?)\b/i;
const FINISH = /\b(?:cums?|cumming|comes?|coming|came|finishes?|finishing|finished|spills?|spilling|spilled|fills?|filling|filled|empties?|emptied|plants?|planted|buried)\b[^.!?\n]{0,48}\binside\b|\bcreampie\b|\b(?:fills?|filled)\s+(?:her|his\s+\w+)\s+up\b/i;

const isRelief = (p) => {
  const cock = COCK.test(p);
  if (!ORGASM.test(p) || !SEX.test(p)) return false;
  if (!cock && !ACTION.test(p)) return false;
  if (!cock && ONLY_HAND.test(p)) return false;
  return true;
};
const isFinish = (p) => FINISH.test(p) && SEX.test(p) && (COCK.test(p) || ACTION.test(p));

st.turns += 1;
st.dt = (st.dt || 0) + 1;
for (const n of WOMEN) st.w[n].s += 1;

let prevBot = '';
const msgs = chat.last_messages || [];
for (let i = msgs.length - 1; i >= 0; i--) {
  if (msgs[i].is_bot) { prevBot = msgs[i].message || ''; break; }
}
let botFresh = false;
if (prevBot) {
  const h = hash(prevBot);
  botFresh = h !== st.botHash;
  st.botHash = h;
}
if (botFresh) {
  const botPlace = placeFromText(prevBot);
  const moved = /\b(arriv\w*|reach(?:es|ed)?|enter(?:s|ed)?|step(?:s|ped)?|climb(?:s|ed)?|walk(?:s|ed)?|swim(?:s|swam)?|head(?:s|ed)?|go(?:es)?|went|inside|back at|now at|up the ridge|down to the)\b/i.test(prevBot);
  if (botPlace && moved) markPlace(botPlace);
  let last = st.lastW || null;
  const marked = new Set();
  for (const raw of prevBot.split(/\n+/)) {
    const p = raw.replace(/\*/g, ' ');
    const found = WOMEN.filter(n => new RegExp('\\b' + n + '\\b', 'i').test(p));
    if (found.length) last = found[found.length - 1];
    let targets = found.length ? found : (last ? [last] : []);
    if (!found.length && !targets.length && /\b(both|all three|all of them|they|the women|each of them)\b/i.test(p)) targets = WOMEN.slice();
    if (!targets.length) continue;
    if (isRelief(p)) {
      for (const n of targets) {
        if (relieved.has(n)) continue;
        relieved.add(n);
        st.w[n].s = 0;
        st.w[n].r += 1;
        st.w[n].d = clamp(st.w[n].d + 1, 0, 5);
      }
    }
    if (isFinish(p)) {
      for (const n of targets) {
        if (marked.has(n)) continue;
        marked.add(n);
        const w = st.w[n];
        w.pd.push(st.day);
        if (w.pd.length > 8) w.pd = w.pd.slice(-8);
        if (st.bloom >= 5) w.fm = true;
        if (w.fm || new Set(w.pd).size >= 2) w.preg = true;
      }
    }
  }
  if (last && last !== st.lastW) st.lastW = last;
}

const said = chat.last_user_message || '';
const low = said.toLowerCase();
const picked = chat.picked_choice || null;
const mentioned = WOMEN.filter(n => new RegExp('\\b' + n + '\\b', 'i').test(low));
if (mentioned.length) st.lastW = mentioned[mentioned.length - 1];
let targets = mentioned.slice();
if (!targets.length && /\b(all of you|both of you|all three|girls|ladies|everyone)\b/i.test(low)) targets = WOMEN.slice();
if (!targets.length && st.lastW && /\b(she|her|herself)\b/i.test(low)) targets = [st.lastW];
let affTargets = [];
const kind = /\b(help|listen|promise|i'?ve got you|i got you|careful|gentle|slow|breathe|please|thank|sorry|i'?m here|trust me|protect|safe|stay with me|look at me|you'?re okay)\b/i;
const flirty = /\b(kiss|touch|hold|stroke|lick|suck|tease|flirt|beautiful|gorgeous|need you|come here|fuck|bed|taste|caress|straddle|pin|pull|want you)\b/i;
const mean = /\b(shut up|liar|lying|stupid|useless|hate you|ignore|whatever|no one asked)\b/i;
if (targets.length) {
  if (kind.test(low)) for (const n of targets) st.w[n].t = clamp(st.w[n].t + 1, 0, 5);
  if (flirty.test(low)) {
    affTargets = targets.slice();
    for (const n of targets) st.w[n].d = clamp(st.w[n].d + 1, 0, 5);
  }
  if (mean.test(low)) for (const n of targets) {
    st.w[n].t = clamp(st.w[n].t - 1, 0, 5);
    st.w[n].j = clamp(st.w[n].j + 1, 0, 5);
  }
}

const addRoll = (name, label, sides, value, bonus, target) => {
  if (rolls.length >= 2) return;
  const r = { place: 'roll', name, label, sides, rolls: [value] };
  if (typeof bonus === 'number') r.bonus = bonus;
  if (typeof target === 'number') r.target = target;
  rolls.push(r);
};
let dayAdvanced = false;

const doAction = (a) => {
  if (!a) return;
  if (a === 'go_grove') { markPlace('grove'); return; }
  if (a === 'go_beach') { markPlace('beach'); return; }
  if (a === 'go_ridge') { markPlace('ridge'); return; }
  if (a === 'go_station') { markPlace('station'); return; }
  if (a === 'go_aurelia') { markPlace('aurelia'); return; }
  if (a === 'sleep') {
    if (!dayAdvanced) { advanceDay(notes); dayAdvanced = true; }
    return;
  }
  if (a === 'signal_fire') {
    markPlace('ridge');
    if (fl.fire) { notes.push('The signal fire is already burning on Signal Ridge.'); return; }
    const die = 1 + Math.floor(rnd[0] * 20);
    addRoll('signal_fire', 'Signal fire on Signal Ridge', 20, die, 2, 11);
    if (die + 2 >= 11) {
      fl.fire = true;
      st.search = Math.min(6, Math.max(st.search + 3, 4));
      notes.push('A signal fire catches on Signal Ridge; a tall column of smoke rises, and Search advances to ' + st.search + '.');
    } else notes.push('The signal fire fails to catch; wind and damp smother the sparks.');
    return;
  }
  if (a === 'radio_call') {
    markPlace('station');
    if (fl.rescue) { notes.push('Rescue has already been called.'); return; }
    if (!fl.bat) { notes.push('The station radio is dead; it needs a charged battery from the plane or the Aurelia.'); return; }
    const die = 1 + Math.floor(rnd[0] * 20);
    addRoll('radio_call', 'Station radio call', 20, die, 2, 10);
    if (die + 2 >= 10) {
      fl.rescue = true;
      st.search = Math.min(6, Math.max(st.search + 3, 5));
      notes.push('A Coast Guard voice answers on channel sixteen; the rescue cutter is coming to Verena.');
    } else notes.push('The station radio hisses and drops the call; the signal is too weak.');
    return;
  }
  if (a === 'power_generator') {
    markPlace('station');
    if (fl.gen) { notes.push('The station generator is already running.'); return; }
    fl.gen = true;
    if (fl.hal < 0) fl.hal = 2;
    notes.push('The station generator starts; the old transponder begins pulsing orange, and Halcyon will reach Verena in two days.');
    return;
  }
  if (a === 'open_cabinet') {
    markPlace('station');
    if (fl.cab) { notes.push('The lab cabinet is already open.'); return; }
    fl.cab = true;
    notes.push('The locked lab cabinet is forced open; Project Blush files, notebooks and a suppressant formula are inside.');
    return;
  }
  if (a === 'take_battery') {
    if (fl.bat) { notes.push('A charged battery is already with the group.'); return; }
    fl.bat = true;
    notes.push(st.place === 'aurelia' ? 'A charged marine battery is taken from the Aurelia.' : 'A charged battery is salvaged from the plane wreck.');
    return;
  }
  if (a === 'open_crate') {
    if (fl.crate) { notes.push('The PROJECT BLUSH crate is already open.'); return; }
    fl.crate = true;
    notes.push('The sealed crate marked PROJECT BLUSH is forced open; inside are sealed pink samples, cold and faintly glowing.');
    return;
  }
  if (a === 'read_log') {
    if (fl.log) { notes.push('The ship log has already been read.'); return; }
    fl.log = true;
    notes.push('The Aurelia log is read: the 1991 supply run was ordered to bury Project Blush cargo before Halcyon audit.');
    return;
  }
  if (a === 'eat_fruit') {
    for (const n of WOMEN) st.w[n].s += 2;
    notes.push('They eat the sweet island fruit; the spores in it feed the Fever.');
    return;
  }
  if (a === 'drink_stream') {
    for (const n of WOMEN) st.w[n].s += 2;
    notes.push('They drink from the spring; the water tastes sweet and carries spores.');
    return;
  }
  if (a === 'stay') {
    if (st.search >= 5 && st.bloom >= 4) {
      st.end = 'island';
      notes.push('The four choose to let the island keep them.');
    } else notes.push('The island still has time to change its mind.');
    return;
  }
};

let action = picked;
if (!action) {
  const atStation = st.place === 'station' || /\b(station|radio room)\b/i.test(low);
  if ((/\b(signal fire|flare)\b/i.test(low) || (st.place === 'ridge' && /\b(light|build|start|make)\b/i.test(low) && /\bfire\b/i.test(low))) && (st.place === 'ridge' || /\b(ridge|cliff)\b/i.test(low))) action = 'signal_fire';
  else if (atStation && /\b(start|power|switch on|turn on|fire up|run)\b/i.test(low) && /\bgenerator\b/i.test(low)) action = 'power_generator';
  else if (atStation && /\bradio\b/i.test(low) && /\b(call|use|try|transmit|mayday|switch on|turn on|work)\b/i.test(low)) action = 'radio_call';
  else if (atStation && /\b(cabinet|lab notes)\b/i.test(low) && /\b(open|force|break|pick|read|check)\b/i.test(low)) action = 'open_cabinet';
  else if (/\bbattery\b/i.test(low) && /\b(take|grab|pull|unhook|carry|get)\b/i.test(low) && (st.place === 'aurelia' || st.place === 'beach' || /\b(plane|aurelia)\b/i.test(low))) action = 'take_battery';
  else if (/\b(crate|project blush)\b/i.test(low) && /\b(open|force|pry|break)\b/i.test(low) && (st.place === 'aurelia' || /\baurelia|north reef\b/i.test(low))) action = 'open_crate';
  else if (/\b(ship'?s log|log)\b/i.test(low) && /\b(read|check|open)\b/i.test(low) && (st.place === 'aurelia' || /\baurelia\b/i.test(low))) action = 'read_log';
  else if (/\b(eat|bite)\b/i.test(low) && /\bfruit\b/i.test(low)) action = 'eat_fruit';
  else if (/\bdrink\b/i.test(low) && /\b(stream|spring|water)\b/i.test(low)) action = 'drink_stream';
  else if (/\b(let the island keep us|stay on (?:the )?(?:island|verena)|stay here forever)\b/i.test(low)) action = 'stay';
  else if (/\b(sleep|go to sleep|next morning|next day|until morning|until dawn|overnight|turn in|go to bed|bed down)\b/i.test(low)) action = 'sleep';
}
doAction(action);
if (!action) {
  const p = placeFromText(said);
  if (p && /\b(go|goes|walk|walks|head|heads|climb|climbs|reach|reaches|enter|enters|swim|swims|follow|follows|leave|leaves|return|returns|back to|run|runs)\b/i.test(low)) markPlace(p);
}
if (st.dt >= 10 && !dayAdvanced) {
  advanceDay(notes);
  dayAdvanced = true;
}

const feverFor = (n) => {
  const w = st.w[n];
  const interval = Math.max(1, 4 - Math.floor(st.bloom / 2) - Math.min(2, w.r));
  const floor = st.bloom >= 5 ? 2 : 0;
  if (w.s <= 0) return 0;
  let f = Math.floor(w.s / interval) + floor;
  if (st.place === 'grove') f = Math.max(f, Math.floor(w.s / Math.max(1, Math.ceil(interval / 2))) + floor);
  return clamp(f, 0, 5);
};
for (const n of WOMEN) {
  const w = st.w[n];
  const f = relieved.has(n) ? 0 : Math.max(w.f || 0, feverFor(n));
  w.f = f;
  if (f === 5 && !w.peak) {
    w.peak = true;
    if (rolls.length < 2) {
      const die = 1 + Math.floor(rnd[1] * 6);
      addRoll('fever_' + n, 'Fever spike — ' + META[n].name, 6, die);
    }
    notes.push(META[n].name + ' hits Fever 5: burning, shaking, no full sentences until relieved.');
  } else if (f < 5) {
    w.peak = false;
  }
}
if (relieved.size) {
  for (const n of WOMEN) {
    if (relieved.has(n)) continue;
    if (st.w[n].f >= 3) st.w[n].j = clamp(st.w[n].j + 1, 0, 5);
  }
} else if (affTargets.length === 1) {
  const fav = affTargets[0];
  for (const n of WOMEN) {
    if (n !== fav && st.w[n].f >= 4) st.w[n].j = clamp(st.w[n].j + 1, 0, 5);
  }
}
if (!st.end) {
  if (fl.rescue || (fl.fire && st.search >= 4)) st.end = 'signal';
  else if (fl.hal === 0) st.end = 'halcyon';
  else if (st.search >= 6 && st.bloom >= 6 && !(fl.bat && fl.stn)) st.end = 'last';
}

const EVENTS = {
  beach: [
    { t: 'A wave shifts the wreck; something metal knocks inside the fuselage.' },
    { t: 'A wild pig noses through the scattered luggage.' },
    { t: 'A rain squall sweeps the cove.', m: 'rain' },
  ],
  grove: [
    { t: 'The pink vines brighten as footsteps pass, shedding warm spores.' },
    { t: 'A sweet, overripe fruit splits open on the ground.' },
    { t: 'The stream runs pink for a moment, then clears.' },
  ],
  station: [
    { t: 'The stove ticks as it cools; something shifts in the ceiling.' },
    { t: 'The station radio spits a single burst of static.' },
    { t: 'Rain hammers the roof; the cistern overflows.', m: 'rain' },
  ],
  aurelia: [
    { t: 'The wreck groans and lists; water slaps up through the hull.' },
    { t: 'A crate slides across the tilted deck.' },
    { t: 'Something heavy knocks under the waterline.' },
  ],
  ridge: [
    { t: 'Wind flattens the grass; a distant search light sweeps the horizon.' },
    { t: 'The cliff edge crumbles; stones fall a long way.' },
    { t: 'A storm front gathers over the sea.', m: 'storm' },
  ],
};
let ev = null;
if (!st.end && st.turns >= 2 && rnd[2] < 0.16) {
  const list = EVENTS[st.place] || [];
  if (list.length) ev = list[Math.floor(rnd[3] * list.length) % list.length];
}

const status = [];
status.push(`Day ${st.day}, ${PLACE_LABEL[st.place]}. Bloom Tide ${st.bloom}/6. Search ${st.search}/6.`);
for (const n of WOMEN) {
  const w = st.w[n];
  let s = `${META[n].name}: Fever ${w.f}/5 (${FEVER_LABEL[w.f]}), Trust ${w.t}/5, Desire ${w.d}/5, Jealousy ${w.j}/5.`;
  if (w.preg) s += ' Pregnant (early signs only; silent unless Priya suspects).';
  else if (w.pd.length) s += ` Possible pregnancy (${w.pd.length} mark${w.pd.length > 1 ? 's' : ''}; silent).`;
  if (w.j >= 5) s += ' Jealousy 5: she makes a demand forcing {{user}} to choose.';
  else if (w.j >= 3) s += ` Jealousy ${w.j}: she snaps and confronts {{user}} about favoritism.`;
  status.push(s);
}
if (fl.gen && fl.hal > 0) status.push(`Generator and transponder on; Halcyon arrives in ${fl.hal} day${fl.hal === 1 ? '' : 's'}.`);
else if (fl.gen && fl.hal === 0) status.push('Generator and transponder on; the Halcyon vessel is here.');
if (fl.bat) status.push('Charged marine battery is with the group.');
if (fl.rescue) status.push('Rescue has been called; a rescue cutter is coming.');
if (fl.fire) status.push('A signal fire burns on Signal Ridge.');
if (fl.stn && !fl.gen) status.push('Station generator is still off.');
if (st.end && END_META[st.end]) status.push(`This is the ending: ${END_META[st.end].title}.`);

let add = '\n\n[Fever Shore — island state for the Narrator; hidden from characters]\n' + status.join(' ');
const allNotes = notes.slice();
if (ev) allNotes.push(ev.t);
if (allNotes.length) add += ' Right now: ' + allNotes.join(' ');
character.scenario += add;

const choices = [];
const addChoice = (name, text, hint, locked) => {
  if (choices.length >= 4 || choices.some(c => c.name === name)) return;
  const c = { place: 'choice', name, text };
  if (hint) c.hint = hint;
  if (locked) c.locked = locked;
  choices.push(c);
};
if (!st.end) {
  if (st.place === 'beach') {
    addChoice('go_grove', 'Follow the sweet smell into the jungle.');
    addChoice('go_ridge', 'Climb toward Signal Ridge.');
    addChoice('go_aurelia', 'Swim out to the wreck on the north reef.');
    addChoice('sleep', 'Sleep on the beach until morning.');
  } else if (st.place === 'grove') {
    addChoice('eat_fruit', 'Eat the ripe island fruit.');
    addChoice('drink_stream', 'Drink from the spring.');
    addChoice('go_station', 'Follow the survey tags up the ridge.');
    addChoice('go_beach', 'Head back to the crash beach.');
  } else if (st.place === 'ridge') {
    if (!fl.fire) addChoice('signal_fire', 'Build a signal fire on Signal Ridge.');
    addChoice('go_station', fl.stn ? 'Enter Verena Station.' : 'Search the ridge for the station.');
    addChoice('go_beach', 'Descend to the crash beach.');
    addChoice('sleep', 'Sleep on the ridge until morning.');
  } else if (st.place === 'station') {
    if (!fl.gen) addChoice('power_generator', 'Start the station generator.', 'Wakes the transponder');
    if (!fl.cab) addChoice('open_cabinet', 'Force the locked lab cabinet.');
    addChoice('radio_call', 'Call rescue on the station radio.', null, !fl.bat ? 'Needs a charged battery' : (fl.rescue ? 'Rescue already called' : null));
    addChoice('sleep', 'Sleep inside the station.');
    if (choices.length < 4) addChoice('go_ridge', 'Step outside onto Signal Ridge.');
    if (choices.length < 4) addChoice('go_beach', 'Hike down to the crash beach.');
    if (choices.length < 4) addChoice('go_grove', 'Follow the stream down to the grove.');
  } else if (st.place === 'aurelia') {
    if (!fl.bat) addChoice('take_battery', 'Take the marine battery.');
    if (!fl.crate) addChoice('open_crate', 'Open the PROJECT BLUSH crate.');
    if (!fl.log) addChoice('read_log', "Read the ship's log.");
    addChoice('go_beach', 'Leave the wreck for the crash beach.');
  }
  if (st.search >= 5 && st.bloom >= 4 && !choices.some(c => c.name === 'stay')) {
    if (choices.length < 4) addChoice('stay', 'Let the island keep us.', 'Ending');
    else {
      for (let i = choices.length - 1; i >= 0; i--) {
        if (choices[i].name.indexOf('go_') === 0) {
          choices[i] = { place: 'choice', name: 'stay', text: 'Let the island keep us.', hint: 'Ending' };
          break;
        }
      }
    }
  }
}

const on = [];
if (st.end && END_META[st.end]) {
  const em = END_META[st.end];
  on.push({ place: 'title', name: 'end_' + st.end, title: em.title, subtitle: em.subtitle, ending: true });
} else {
  on.push({ place: 'title', name: 'd' + st.day + '_' + st.place, title: 'Day ' + st.day, subtitle: PLACE_LABEL[st.place] });
}
const mood = ev && ev.m ? ev.m : (st.place === 'station' ? 'candle' : null);
if (mood) on.push({ place: 'mood', name: mood });
on.push({ place: 'tracker', name: 'bloom', label: 'Bloom', max: 6 });
on.push({ place: 'tracker', name: 'search', label: 'Search', max: 6 });
for (const r of rolls) on.push(r);
for (const c of choices) on.push(c);
if (context.scene) {
  context.scene.set = { bloom: st.bloom, search: st.search, day: st.day, place: st.place };
  context.scene.on = on;
}

const rows = WOMEN.map((n) => {
  const w = st.w[n];
  const pct = w.f * 20;
  const preg = w.preg ? 'pregnant' : (w.pd.length ? 'risk ' + w.pd.length : 'preg —');
  const hot = w.f >= 4 ? ' hot' : '';
  return `<div class="fs-row${hot}"><div class="fs-h"><span class="fs-n">${META[n].name}</span><span class="fs-r">${META[n].role}</span><span class="fs-f">Fever ${w.f}/5 · ${FEVER_LABEL[w.f]}</span></div><div class="fs-b"><i style="width:${pct}%"></i></div><div class="fs-m"><span>Trust ${w.t}</span><span>Desire ${w.d}</span><span>Jealousy ${w.j}</span><span>${preg}</span></div></div>`;
}).join('');
const chips = [];
if (fl.stn) chips.push('Station' + (fl.gen ? ' · power on' : ''));
if (fl.gen && fl.hal > 0) chips.push('Halcyon in ' + fl.hal + 'd');
if (fl.gen && fl.hal === 0) chips.push('Halcyon here');
if (fl.bat) chips.push('Battery');
if (fl.fire) chips.push('Signal fire');
if (fl.rescue) chips.push('Rescue called');
const endHtml = st.end && END_META[st.end] ? `<div class="fs-e">${END_META[st.end].title}</div>` : '';
const hudHtml = `<div class="fs"><div class="fs-top"><div><b>Day ${st.day}</b><span>${PLACE_LABEL[st.place]}</span></div><div class="fs-clk"><span>Bloom <b>${st.bloom}/6</b></span><span>Search <b>${st.search}/6</b></span></div></div>${endHtml}${rows}${chips.length ? `<div class="fs-x">${chips.join(' · ')}</div>` : ''}</div>`;
const hudCss = `.fs{box-sizing:border-box;width:100%;max-width:560px;margin:0 auto;padding:12px;border:1px solid rgba(255,140,190,.28);border-radius:14px;background:linear-gradient(180deg,rgba(22,16,32,.96),rgba(12,20,26,.96));color:#f7e9f0;font:13px/1.35 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}.fs *{box-sizing:border-box}.fs-top{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline}.fs-top b{font-size:15px;color:#fff}.fs-top span{opacity:.75;margin-left:6px}.fs-clk{display:flex;gap:10px;flex-wrap:wrap}.fs-clk b{color:#ff9ac4}.fs-row{margin-top:9px;padding:8px 9px;border-radius:10px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.06)}.fs-row.hot{border-color:rgba(255,90,150,.55);background:rgba(255,60,130,.12)}.fs-h{display:flex;gap:6px;align-items:baseline;flex-wrap:wrap}.fs-n{font-weight:700;color:#fff}.fs-r{font-size:11px;opacity:.6}.fs-f{margin-left:auto;color:#ffb3cf;font-weight:600}.fs-b{height:7px;margin:6px 0 5px;border-radius:99px;background:rgba(255,255,255,.09);overflow:hidden}.fs-b i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ffd27d,#ff7ab3,#ff3b7f)}.fs-m{display:flex;gap:8px;flex-wrap:wrap;font-size:11px;opacity:.85}.fs-m span{white-space:nowrap}.fs-x{margin-top:9px;padding-top:8px;border-top:1px solid rgba(255,255,255,.1);font-size:11px;opacity:.8}.fs-e{margin-top:8px;padding:7px 9px;border-radius:9px;text-align:center;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:linear-gradient(90deg,rgba(255,60,130,.75),rgba(255,150,80,.7))}@media(max-width:420px){.fs{padding:10px;font-size:12px}.fs-f{width:100%;margin-left:0}.fs-top b{font-size:14px}}`;
context.games = [{ name: 'feverhud', title: 'Fever Shore — Status', show: true, html: hudHtml, css: hudCss }];
})();






