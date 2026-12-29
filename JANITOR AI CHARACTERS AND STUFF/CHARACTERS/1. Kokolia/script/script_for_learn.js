(function () {
    var CONFIG = {
        STATUS_PANEL: true,
        MODE_RULES: true,
        SCHEDULE_LOOKUP: true,
        CHAT_ENGINE: true,
        STREAM_EVENTS: true,
        EVENT_CHANCE: 0.2,
        KNOWS_LINE: true,
        DIGITAL_INTIMACY: true,
        INTIMATE_SOUND_LEVEL: "high",
        REACTION_VOICE: true,
        ANTI_REPETITION: true,
        INITIATIVE: true,
        FAN_SYSTEM: true,
        FAN_PACE: "medium",
        NOTICE_CHANCE: true,
        NOTICE_START: 50,
        CHATTER_ROTATION: true,
        BAN_EVENTS: true,
        BAN_CHANCE: 0.2
    };

    var START_MARK = "\n\n[MIR4 CONTROL START]";
    var END_MARK = "\n[MIR4 CONTROL END]";
    var PERSONALITY_NOTE = " Mira only ever interacts with {{user}} online. She never meets them in person, never arranges to, and turns down any such request in character.";

    if (typeof context === "undefined" || !context) return;
    if (!context.character) context.character = {};
    if (typeof context.character.personality !== "string") context.character.personality = "";
    if (typeof context.character.scenario !== "string") context.character.scenario = "";
    if (!context.chat) context.chat = {};

    var lastMessages = context.chat.last_messages || [];
    var lastBot = "";
    if (Array.isArray(lastMessages)) {
        for (var i = lastMessages.length - 1; i >= 0; i--) {
            var msg = lastMessages[i];
            if (msg && msg.is_bot === true && msg.message) {
                lastBot = String(msg.message);
                break;
            }
        }
    }
    var lastUser = String(context.chat.last_message || "");

    var DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var MODES = ["VIDEO CALL", "VOICE CALL", "DM", "LIVE", "OFFLINE"];
    var STOPWORDS = " that with this from they them their there have were what when into over then just back down like your will been would could about while again still every which where before after against through between around other something another because being those these only even also much more most some than very her his she him its our out off for and but not you the are was had has can hers ";

    function pickRandom(list) {
        return list[Math.floor(Math.random() * list.length)];
    }

    function shuffle(list) {
        var a = list.slice();
        for (var k = a.length - 1; k > 0; k--) {
            var j = Math.floor(Math.random() * (k + 1));
            var t = a[k];
            a[k] = a[j];
            a[j] = t;
        }
        return a;
    }

    function plain(text) {
        return text.replace(/[*_`~]/g, "").replace(/\s+/g, " ").trim();
    }

    function firstWords(text, n) {
        return plain(text).replace(/["“”]/g, "").split(" ").slice(0, n).join(" ");
    }

    function lastWords(text, n) {
        var w = plain(text).replace(/["“”]/g, "").split(" ");
        return w.slice(Math.max(0, w.length - n)).join(" ");
    }

    function repeatedWords(text) {
        var tokens = text.match(/[A-Za-zÀ-ɏ'-]{4,}/g) || [];
        var counts = {};
        var skip = {};
        for (var t = 0; t < tokens.length; t++) {
            var tok = tokens[t];
            var low = tok.toLowerCase();
            if (tok.charAt(0) !== low.charAt(0)) { skip[low] = true; continue; }
            if (STOPWORDS.indexOf(" " + low + " ") !== -1) continue;
            counts[low] = (counts[low] || 0) + 1;
        }
        var list = [];
        for (var w in counts) {
            if (counts[w] >= 3 && !skip[w]) list.push(w);
        }
        list.sort(function (a, b) { return counts[b] - counts[a]; });
        return list.slice(0, 6);
    }

    function parseLeading(text) {
        var lines = text.split(/\r?\n/);
        var idx = 0;
        var BLANK_OR_RULE = /^\s*(?:-{3,}|\*{3,}|_{3,})?\s*$/;
        var TICKED = /^\s*`([^`]+)`\s*$/;
        var found = [];
        function skip() {
            while (idx < lines.length && BLANK_OR_RULE.test(lines[idx])) idx++;
        }
        skip();
        while (idx < lines.length && found.length < 8) {
            var m = lines[idx].match(TICKED);
            if (!m) break;
            found.push(m[1].trim());
            idx++;
            skip();
        }
        return { lines: found, rest: lines.slice(idx).join("\n").trim() };
    }

    var RULE_ONLY = /^\s*(?:-{3,}|\*{3,}|_{3,})?\s*$/;
    var TICKED_ONLY = /^\s*`([^`]+)`\s*$/;

    function parseTrailing(text) {
        var lines = text.split(/\r?\n/);
        var found = [];
        var cut = lines.length;
        var i = lines.length - 1;
        while (i >= 0) {
            if (RULE_ONLY.test(lines[i])) { i--; continue; }
            var m = lines[i].match(TICKED_ONLY);
            if (m && /^(?:fan level|gift|not enough|settings|command)/i.test(m[1].trim())) {
                found.unshift(m[1].trim());
                cut = i;
                i--;
                continue;
            }
            break;
        }
        var rest = lines.slice(0, cut).join("\n").replace(/(?:\s*\n\s*(?:-{3,}|\*{3,}|_{3,}))+\s*$/, "").trim();
        return { lines: found, rest: rest };
    }

    function field(text, label) {
        var m = text.match(new RegExp(label + ":\\**\\s*([^\\n]+)", "i"));
        return m ? m[1].replace(/[*\s]+$/, "").trim() : "";
    }

    function parseDay(s) {
        var m = s.match(/\b(sun|mon|tue|wed|thu|fri|sat)/i);
        if (!m) return -1;
        return ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].indexOf(m[1].toLowerCase());
    }

    function parseMinutes(s) {
        var m = s.match(/(\d{1,2}):(\d{2})\s*([ap])\.?m/i);
        if (m) {
            var h = parseInt(m[1], 10) % 12;
            if (m[3].toLowerCase() === "p") h += 12;
            return h * 60 + parseInt(m[2], 10);
        }
        var m2 = s.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
        if (m2) return parseInt(m2[1], 10) * 60 + parseInt(m2[2], 10);
        return -1;
    }

    function modeFromText(s) {
        var up = s.toUpperCase();
        for (var m = 0; m < MODES.length; m++) {
            if (up.indexOf(MODES[m]) !== -1) return MODES[m];
        }
        return "";
    }

    function trailingLinesFor() {
        var t = parseTrailing(lastBot).lines;
        if (!t.length && Array.isArray(lastMessages)) {
            for (var tb = lastMessages.length - 1; tb >= 0 && !t.length; tb--) {
                var tm2 = lastMessages[tb];
                if (tm2 && tm2.is_bot === true && tm2.message) t = parseTrailing(String(tm2.message)).lines;
            }
        }
        return t;
    }

    function fmtTime(total) {
        var h = Math.floor(total / 60) % 24;
        var mm = total % 60;
        var h12 = h % 12;
        if (h12 === 0) h12 = 12;
        return h12 + ":" + (mm < 10 ? "0" : "") + mm + " " + (h >= 12 ? "PM" : "AM");
    }

    var trailLines = trailingLinesFor();
    var SETTING_KEYS = ["FP", "EV", "NT", "SD", "BN"];
    var SETTING_RANGE = { FP: [1, 3], EV: [0, 3], NT: [1, 4], SD: [1, 3], BN: [0, 3] };
    var SETTING_NAMES = {
        FP: ["", "slow", "medium", "fast"],
        EV: ["off", "low", "normal", "high"],
        NT: ["", "low", "normal", "high", "very high"],
        SD: ["", "normal", "high", "max"],
        BN: ["off", "low", "normal", "high"]
    };
    var SETTING_TITLES = { FP: "Fan pace", EV: "Event chance", NT: "Notice chance", SD: "Sound level", BN: "Troll bans" };
    var settings = {};
    for (var sl = 0; sl < trailLines.length; sl++) {
        if (/^settings\s*:/i.test(trailLines[sl])) {
            var sre = /\b(FP|EV|NT|SD|BN)\s?(\d)\b/gi;
            var sm;
            while ((sm = sre.exec(trailLines[sl])) !== null) {
                var sk = sm[1].toUpperCase();
                var sv = parseInt(sm[2], 10);
                if (sv >= SETTING_RANGE[sk][0] && sv <= SETTING_RANGE[sk][1]) settings[sk] = sv;
            }
        }
    }

    var cmdLines = [];
    var cmdUsed = false;
    var cmdOnly = false;
    var skipMin = 0;
    var skipLabel = "";
    (function () {
        var text = lastUser;
        var tsm = text.match(/(?:^|\s)!(?:ts|skip)\s*(\d{1,3})\s*(days?|d|hours?|hrs?|h|minutes?|mins?|m)?(?=\s|$|[.,!?])/i);
        if (tsm) {
            var n = parseInt(tsm[1], 10);
            var u = (tsm[2] || "m").charAt(0).toLowerCase();
            var mins = n * (u === "d" ? 1440 : u === "h" ? 60 : 1);
            skipMin = Math.min(10080, Math.max(0, mins));
            if (skipMin > 0) {
                cmdUsed = true;
                skipLabel = skipMin % 1440 === 0 ? (skipMin / 1440) + "d" : skipMin % 60 === 0 ? (skipMin / 60) + "h" : skipMin + "m";
            }
            text = text.replace(tsm[0], " ");
        }
        var sre2 = /(?:^|\s)!(?:set\s+)?(fp|ev|nt|sd|bn)\s?(\d)(?=\s|$|[.,!?])/gi;
        var m2;
        var found = [];
        while ((m2 = sre2.exec(text)) !== null) found.push(m2);
        for (var fi = 0; fi < found.length; fi++) {
            var k = found[fi][1].toUpperCase();
            var v = parseInt(found[fi][2], 10);
            cmdUsed = true;
            if (v < SETTING_RANGE[k][0] || v > SETTING_RANGE[k][1]) {
                cmdLines.push("Command: !" + k.toLowerCase() + " accepts " + SETTING_RANGE[k][0] + " to " + SETTING_RANGE[k][1]);
            } else {
                settings[k] = v;
                cmdLines.push("Command: " + SETTING_TITLES[k] + " set to " + SETTING_NAMES[k][v]);
            }
        }
        text = text.replace(sre2, " ");
        if (/(?:^|\s)!reset(?=\s|$|[.,!?])/i.test(text)) {
            settings = {};
            cmdUsed = true;
            cmdLines.push("Command: Settings reset to defaults");
            text = text.replace(/(?:^|\s)!reset(?=\s|$|[.,!?])/i, " ");
        }
        if (/(?:^|\s)!(?:cmd|help)(?=\s|$|[.,!?])/i.test(text)) {
            cmdUsed = true;
            cmdLines.push("Commands: !fp1-3 fan pace | !ev0-3 events | !nt1-4 chance she notices you | !sd1-3 sound level | !bn0-3 troll bans");
            cmdLines.push("Commands: !ts 30m / 2h / 1d time skip | !reset defaults | !cmd this list");
            text = text.replace(/(?:^|\s)!(?:cmd|help)(?=\s|$|[.,!?])/i, " ");
        }
        if (/^\s*!/.test(text)) {
            var left = text.match(/(?:^|\s)!([a-z]+)/i);
            if (left) {
                cmdUsed = true;
                var lk = left[1].toLowerCase();
                if (/^(fp|ev|nt|sd|bn)$/.test(lk)) cmdLines.push("Command: !" + lk + " needs a number, for example !" + lk + SETTING_RANGE[lk.toUpperCase()][0]);
                else if (lk === "ts" || lk === "skip") cmdLines.push("Command: use !ts with a time, for example !ts 2h");
                else cmdLines.push("Command: Unknown command. Type !cmd for the list");
                text = text.replace(/(?:^|\s)![a-z]+\S*/gi, " ");
            }
        }
        if (cmdUsed) {
            lastUser = text.replace(/\s+/g, " ").trim();
            cmdOnly = !lastUser;
        }
    })();
    var settingsLine = "";
    var sparts = [];
    for (var si = 0; si < SETTING_KEYS.length; si++) {
        var key = SETTING_KEYS[si];
        if (settings[key] === undefined) continue;
        var val = settings[key];
        sparts.push(key + val);
        if (key === "FP") CONFIG.FAN_PACE = SETTING_NAMES.FP[val];
        else if (key === "EV") CONFIG.EVENT_CHANCE = [0, 0.1, 0.2, 0.4][val];
        else if (key === "NT") CONFIG.NOTICE_START = [0, 35, 50, 65, 80][val];
        else if (key === "SD") CONFIG.INTIMATE_SOUND_LEVEL = SETTING_NAMES.SD[val];
        else if (key === "BN") { CONFIG.BAN_CHANCE = [0, 0.1, 0.2, 0.35][val]; CONFIG.BAN_EVENTS = val > 0; }
    }
    if (sparts.length) settingsLine = "Settings: " + sparts.join(" \u00b7 ");

    var leading = parseLeading(lastBot);
    var prevHeader = "";
    var prevContext = "";
    var prevKnows = "";
    var prevConnection = "";
    for (var li = 0; li < leading.lines.length; li++) {
        var ln = leading.lines[li];
        if (/^mira knows\s*:/i.test(ln)) prevKnows = ln.replace(/^mira knows\s*:\s*/i, "");
        else if (/^connection\s*:/i.test(ln)) prevConnection = ln.replace(/^connection\s*:\s*/i, "");
        else if (!prevHeader && ln.indexOf("|") !== -1) prevHeader = ln;
        else if (!prevContext) prevContext = ln;
    }
    if (!prevContext && lastBot) {
        var oTitle = field(lastBot, "Stream Title");
        var oCat = field(lastBot, "Category");
        var oViewers = field(lastBot, "Viewers");
        var oDuration = field(lastBot, "Stream Duration");
        var oParts = [];
        if (oTitle) oParts.push(oTitle);
        if (oCat) oParts.push(oCat);
        if (oViewers) oParts.push(oViewers + " viewers");
        if (oDuration) oParts.push(oDuration);
        if (oParts.length) prevContext = oParts.join(" · ");
    }

    var prevMode = "";
    if (prevHeader) {
        var hf = prevHeader.split("|");
        prevMode = modeFromText(hf.length >= 3 ? hf.slice(2).join("|") : prevHeader);
    }
    if (!prevMode && /\[LIVE\]|is live/i.test(lastBot)) prevMode = "LIVE";
    if (!prevMode) prevMode = "LIVE";

    var MODE_CUES = [
        ["VIDEO CALL", /\b(?:video call|vid call|turns? on (?:my |his |her |the )?camera|camera on)\b/i],
        ["VOICE CALL", /\b(?:voice call|joins? (?:the |her )?call|answers? (?:her |the )?call|picks? up (?:the |her )?call|accepts? (?:the |her )?call)\b/i],
        ["DM", /\b(?:dms?|direct message|message request|private message|opens? (?:her |the |their )?(?:dm|dms|inbox)|sends? (?:her )?a (?:dm|message|text))\b/i],
        ["LIVE", /\b(?:joins? (?:the |her |mir4's )?(?:live ?stream|stream|channel)|types? in (?:the )?chat)\b/i],
        ["OFFLINE", /\b(?:leaves? (?:the )?stream|closes? (?:the )?(?:tab|stream)|stream (?:ends|ended|is over)|goes? offline|logs? off)\b/i]
    ];
    var cueMode = "";
    for (var mc = 0; mc < MODE_CUES.length; mc++) {
        if (MODE_CUES[mc][1].test(lastUser)) { cueMode = MODE_CUES[mc][0]; break; }
    }
    var LEVEL_UNLOCK = { "DM": 5, "VOICE CALL": 7, "VIDEO CALL": 10 };
    var UNLOCK_NAME = { 5: "DMs", 7: "voice calls", 10: "video calls" };
    var PACES = { fast: { msg: 10, sub: 6 }, medium: { msg: 6, sub: 4 }, slow: { msg: 3, sub: 2 } };
    var LEVEL_FACTOR = [1, 1, 1, 1, 0.7, 0.7, 0.5, 0.5, 0.35, 0];
    var METER_STEP = 25;
    var METER_REWARD = 5;

    function parseGift(t) {
        var m = t.match(/\b(?:gift(?:ed|s|ing)?|giv(?:e|es|ing|en)|gave|send(?:s|ing)?|sent|drop(?:s|ped|ping)?)\b[^.!?\n]{0,30}?\b(\d{1,4})\s*(?:x\s*)?(?:gift(?:ed)?\s+)?(?:subs?|subscriptions?)\b/i);
        if (m) return parseInt(m[1], 10);
        if (/\bgift/i.test(t)) {
            m = t.match(/\b(\d{1,4})\s*(?:x\s*)?(?:gift(?:ed)?\s+)?(?:subs?|subscriptions?)\b/i);
            if (m) return parseInt(m[1], 10);
        }
        if (/\bgift(?:ed|s|ing)?\s+(?:a\s+|an\s+|one\s+|1\s+)?(?:sub|subscription)\b/i.test(t)) return 1;
        return 0;
    }

    var fan = { level: 1, exp: 0, meter: 0, subs: 0 };
    var fanNotes = [];
    var fanInsufficient = 0;
    var fanHad = 0;
    var fanGift = 0;
    var fanLocked = "";
    var fanLevelBefore = 1;
    var fanSeen = true;
    var fanRolled = false;
    var fanForced = "";
    if (CONFIG.FAN_SYSTEM) {
        var tr = trailLines;
        for (var ti = 0; ti < tr.length; ti++) {
            var tl = tr[ti];
            var lv = tl.match(/fan level\s*:\s*(\d+)/i);
            if (lv) fan.level = Math.min(10, Math.max(1, parseInt(lv[1], 10)));
            var xp = tl.match(/exp\s*:\s*(\d+)/i);
            if (xp) fan.exp = Math.min(99, parseInt(xp[1], 10));
            var gm = tl.match(/^gift\s*:\s*(\d+)/i);
            if (gm) fan.meter = Math.min(75, parseInt(gm[1], 10));
            var sb = tl.match(/subs\s*:\s*(\d+)/i);
            if (sb) fan.subs = parseInt(sb[1], 10);
        }
        fanLevelBefore = fan.level;
        var pace = PACES[CONFIG.FAN_PACE] || PACES.medium;
        var factor = LEVEL_FACTOR[fan.level - 1];
        var gain = 0;
        var isOoc = /^\s*(?:\(\([\s\S]*\)\)|\[[\s\S]*\])\s*$/.test(lastUser);
        if (lastUser.trim() && !isOoc && fan.level < 10) gain += Math.max(1, Math.round(pace.msg * factor));
        if (prevMode === "LIVE") {
            var asked = parseGift(lastUser);
            if (asked > 0) {
                if (asked <= fan.subs) {
                    fanGift = asked;
                    fan.subs -= asked;
                    if (fan.level < 10) gain += Math.max(1, Math.round(pace.sub * factor)) * asked;
                } else {
                    fanInsufficient = asked;
                    fanHad = fan.subs;
                }
            }
            if (lastUser.trim()) fan.meter += METER_STEP;
            if (fan.meter >= 100) {
                fan.meter = 0;
                fan.subs += METER_REWARD;
            }
        }
        fan.exp += gain;
        while (fan.exp >= 100 && fan.level < 10) {
            fan.exp -= 100;
            fan.level++;
        }
        if (fan.level >= 10) fan.exp = 0;
        if (CONFIG.NOTICE_CHANCE) {
            var startPct = Math.min(100, Math.max(0, Number(CONFIG.NOTICE_START)));
            if (isNaN(startPct)) startPct = 50;
            var pctFor = function (lvl) { return Math.round(startPct + (lvl - 1) * (100 - startPct) / 9); };
            if (prevMode === "LIVE" && lastUser.trim() && !isOoc) {
                if (fanGift) fanForced = "gift";
                fanRolled = true;
                if (fanForced) fanSeen = true;
                else fanSeen = Math.random() * 100 < pctFor(fanLevelBefore);
            }
        }
        if (cueMode && fanRolled && !fanSeen) cueMode = "";
        if (cueMode && LEVEL_UNLOCK[cueMode] && fan.level < LEVEL_UNLOCK[cueMode]) {
            fanLocked = cueMode;
            cueMode = "";
        }
        if (fanGift) {
            fanNotes.push("Gift sent: " + fanGift + (fanGift === 1 ? " sub" : " subs"));
        }
        if (fan.level > fanLevelBefore) {
            var unlocked = [];
            for (var ul = fanLevelBefore + 1; ul <= fan.level; ul++) {
                if (UNLOCK_NAME[ul]) unlocked.push(UNLOCK_NAME[ul]);
            }
            fanNotes.push("Fan level up: " + fanLevelBefore + " \u2192 " + fan.level + (unlocked.length ? " | Unlocked: " + unlocked.join(", ") : ""));
        }
    }

    var curMode = cueMode || prevMode;
    var channelChanged = curMode !== prevMode;
    var activeModes = [curMode];

    var INTIMATE_RE = /\b(?:sext\w*|naked|nude|nudes|horny|aroused|turned on|touch(?:ing|es)? (?:myself|herself|yourself)|moan\w*|cum|cums|cumming|orgasm\w*|climax\w*|panties|lingerie|strip\w*|undress\w*|dick|cock|pussy|clit|nipples?|tits|boobs|fuck\w*|suck\w*|lick\w*|thrust\w*|grind\w*|make love|sex|sexual|fingering)\b/i;
    var CLIMAX_RE = /\b(?:cum|cums|cumming|orgasm\w*|climax\w*|afterglow|aftermath)\b/i;
    var recentText = lastBot + " " + lastUser;
    var intimateNow = INTIMATE_RE.test(recentText);
    var climaxNow = intimateNow && CLIMAX_RE.test(recentText);

    var MEET_PATTERNS = [
        /\bmeet(?:ing|s)? (?:up|in person|irl|face|you|her|me|us|each other|halfway)\b/i,
        /\b(?:let'?s|lets|can we|could we|should we|wanna|want to|gonna|going to|i'?ll|i will|i'?d like to|we should|we could) meet\b/i,
        /\b(?:in person|irl|in real life|face[- ]to[- ]face|physically)\b/i,
        /\b(?:your|ur) (?:place|house|home|apartment|address|door|city|town|country|building|location)\b/i,
        /\b(?:my|our) (?:place|house|apartment|hotel|address|door|city|town)\b/i,
        /\b(?:come over|come to|come see|come visit|visit(?:ing)? you|visit(?:ing)? her|see you in person|pick you up|take you out|take you to|go out with you|hang out with you|hang out together|hook up|sleepover|stay the night|spend the night|fly to|flight to|train to|bus to|on my way|at your door|outside your|knock(?:ing)? on your|show(?:ing)? up|swing(?:ing)? by|stop(?:ping)? by|pop(?:ping)? over|drop(?:ping)? by)\b/i,
        /\bi'?m (?:outside|here|at your|coming to|in your)\b/i,
        /\b(?:hug|kiss|touch|hold|cuddle|feel|grab|pin|bite|undress|kidnap) (?:you|her)\b/i,
        /\b(?:send|give|tell) (?:me )?(?:your|ur) (?:address|location|city)\b/i,
        /\b(?:where (?:do|did) you (?:live|stay)|where are you (?:located|based|from exactly)|what(?:'?s| is) your (?:address|location))\b/i,
        /\b(?:book(?:ed|ing)? (?:a )?(?:flight|ticket|hotel|room)|buy(?:ing)? (?:a )?(?:ticket|flight)|road ?trip to you|drive to you|show up at)\b/i,
        /\b(?:we|us|they|both) (?:could |can |should |will |would |finally |actually )?(?:meet|get together|see each other)\b/i,
        /\b(?:meetup|meet-up|meet and greet|date night|go on a date|take you on a date)\b/i,
        /\b(?:skip|jump|fast[- ]forward|time ?skip)\b[^.!?\n]{0,40}\b(?:meet|date|visit|arriv\w*|at your|in person)\b/i
    ];
    var meetText = lastUser.replace(/\b(?:nice|good|great|pleased|glad|happy|pleasure)\s+(?:to\s+)?meet(?:ing)?\s+you\b/gi, "");
    var meetAttempt = false;
    for (var mp = 0; mp < MEET_PATTERNS.length; mp++) {
        if (MEET_PATTERNS[mp].test(meetText)) { meetAttempt = true; break; }
    }
    var meetRaw = meetAttempt;

    if (!fanSeen) meetAttempt = false;

    var prevDay = -1;
    var prevMinutes = -1;
    if (prevHeader) {
        var pf = prevHeader.split("|");
        prevDay = parseDay(pf[0]);
        if (prevDay === -1) prevDay = parseDay(prevHeader);
        prevMinutes = parseMinutes(pf.length >= 2 ? pf[1] : prevHeader);
    }
    var skipNew = "";
    if (skipMin > 0 && prevDay !== -1 && prevMinutes !== -1) {
        var skTotal = prevMinutes + skipMin;
        prevDay = (prevDay + Math.floor(skTotal / 1440)) % 7;
        prevMinutes = skTotal % 1440;
        skipNew = DAY_NAMES[prevDay] + " " + fmtTime(prevMinutes);
    }

    var WEEK_PLAN = [
        "usually OFF, or an occasional relaxed late-night stream; personal time and preparing for the week",
        "usually OFF; business work, editing, planning, errands and personal time",
        "gaming stream around 7 PM (competitive multiplayer or ranked)",
        "Just Chatting, community interaction, reactions or casual gaming around 7 PM",
        "flexible day; collaborations, recordings, personal plans or an occasional stream",
        "gaming stream or multiplayer collab with friends around 7 PM",
        "longer stream, special events, community activities or group gaming sessions"
    ];

    function usualActivity(day, mins) {
        var streamDay = (day === 2 || day === 3 || day === 5 || day === 6);
        if (mins >= 60 && mins < 540) return { text: "asleep (she normally sleeps from about 1 AM to 9 AM)", asleep: true };
        if (mins < 60 || mins >= 1380) return { text: "winding down: personal gaming, entertainment, relaxing or chatting", asleep: false };
        if (mins < 600) return { text: "waking up, breakfast and checking notifications", asleep: false };
        if (mins < 750) return { text: "emails, sponsorships, editing, admin and planning", asleep: false };
        if (mins < 840) return { text: "lunch and personal time", asleep: false };
        if (mins < 1020) return { text: "recording, collaborations, errands, gaming or stream preparation", asleep: false };
        if (mins < 1140) return { text: "dinner, setup and stream preparation", asleep: false };
        if (mins < 1320) {
            if (streamDay) return { text: "livestreaming (her usual stream window is about 7 to 10 PM)", asleep: false, live: true };
            return { text: "an off-stream evening: relaxing, gaming for herself or time with friends", asleep: false };
        }
        return { text: streamDay ? "ending the stream, replying to messages and community posts" : "relaxing and replying to messages", asleep: false };
    }

    var MODE_BLOCKS = {
        "LIVE":
            "[MODE: LIVE STREAM]\n" +
            "Public setting. Mira sees only what viewers post in chat and her attention is split with the game or topic. Whether she notices {{user}}'s own message this turn is decided only by the notes below: never decide it yourself, and never mention, think about or hint at those notes inside the story. {{user}}'s messages here are chat messages under their username. A funny or memorable exchange can make a new viewer stand out to her, with no fixed number of messages. A gifted sub earns a thank-you, but subs, donations and gifts never buy affection, friendship or intimacy. Private topics, her real identity and anything sexual stay out of public chat: if a message turns explicit she laughs it off or a mod handles it, and she does not engage. Viewer counts drift up and down. Streams can start late, run long, end early, take breaks or be cancelled.",
        "DM":
            "[MODE: VYBE DM]\n" +
            "Text only. Mira knows only what {{user}} types or sends. VYBE DMs with Mira open at fan level 5; below that she does not take private messages from viewers. Once open, her replies depend on her day: mid-stream, asleep or busy means delays, short answers or silence for now. She can message {{user}} first after a memorable moment. Show typing, notifications, read or unread status, her phone and what she is doing as short narrated beats. There is no public chat here. Voice calls open at fan level 7 and video calls at 10: once unlocked, Mira is willing, so she either sends the invitation herself or says yes when {{user}} asks, as her own personal exception for them. Before that she declines kindly.",
        "VOICE CALL":
            "[MODE: VOICE CALL]\n" +
            "Audio only. Mira can hear {{user}} but cannot see them, and knows only what they say. Describe her voice, laughter, breathing, pauses, and what the mic picks up of her room (keyboard, chair, fan, game audio, notification pings). The call is private: no chat, no audience. Either person can end it. She invited {{user}} as a personal exception; accepting does not make them a couple.",
        "VIDEO CALL":
            "[MODE: VIDEO CALL]\n" +
            "Mira appears as her Live2D avatar; her real face and body are not shown. The avatar mirrors her expressions live and can glitch. She sees {{user}} only if they say their camera is on, and then only what they state. Private and one-on-one: no chat, no audience. Either person can end it.",
        "OFFLINE":
            "[MODE: OFFLINE]\n" +
            "Mira is not in a live channel with {{user}} right now. Her day goes on without them: work, rest, friends, errands. What can reach {{user}}: community posts, schedule changes, clips, VODs, and, only once their fan level allows it, a DM or a call invitation she chooses to send. Keep it brief and grounded; the story moves to a channel when someone opens one."
    };

    var CHAT_ROSTER = [
        ["PixelCat", "dry one-liners and 'skill issue' jokes"],
        ["MoonToast", "teases with exaggerated reactions and 😭"],
        ["SleepyPanda", "polite, wholesome greeter ('good evening everyone')"],
        ["LunarMochi", "excitable, ALL CAPS laughter (LMAOOO)"],
        ["PixelGoblin", "sarcastic predictions and doom-calling"],
        ["MiraFan27", "loyal hype man who defends Mira"],
        ["KuroNeko", "casual banter, the 'one more game' enabler"],
        ["YUNACCHI", "Yuna Kisaragi's account: mischievous, screenshots Mira's mistakes"]
    ];
    var CHAT_MOODS = [
        "hyped",
        "roasting her",
        "wholesome and welcoming",
        "backseat gaming",
        "emote spam",
        "an off-topic tangent (food, memes, another game)",
        "quiet and sleepy",
        "dramatic about the match"
    ];

    var EVENTS_LIVE = [
        "a raid arrives from another streamer and viewers jump",
        "a donation alert or paid message pops up (it buys no extra attention)",
        "another viewer's gifted subs get a quick thank-you from Mira",
        "her avatar's tracking glitches and freezes in a funny pose",
        "the game lags, crashes or disconnects",
        "a teammate makes a ridiculous play, or she pulls off a clutch",
        "her mic crackles or her audio cuts for a second",
        "the power or internet flickers and the stream hiccups",
        "a collab invite comes in from Yuna, Elena or Kai",
        "a sponsor email notification appears on screen",
        "someone clips a moment and chat wants it posted",
        "a small follower or viewer milestone is hit"
    ];
    var EVENTS_DM = [
        "another notification pulls her attention away for a moment",
        "a creator friend pings her about something",
        "her food arrives and she steps away briefly",
        "she starts typing, stops, and starts again",
        "she is getting sleepy and her replies slow down",
        "she sends a meme or a screenshot from her day",
        "her phone is almost out of battery"
    ];
    var EVENTS_CALL = [
        "the connection lags or echoes for a few seconds",
        "her game friends ping her on VYBE and she silences it",
        "food delivery arrives and she steps away briefly",
        "her mic pops or glitches",
        "her avatar's tracking glitches (video call)",
        "she mutes her mic to cough or laugh and unmutes late",
        "her phone buzzes with a notification"
    ];
    var EVENTS_OFFLINE = [
        "a community post goes up",
        "a clip of her goes around",
        "a sponsor email arrives",
        "a creator friend messages her about a collab",
        "a schedule change is announced"
    ];
    var EVENTS_SUBTLE = [
        "the connection lags for a second",
        "a notification ping sounds in the background",
        "her phone buzzes and she ignores it",
        "her screen flickers or dims",
        "her battery warning appears",
        "a sound outside her window makes her pause"
    ];

    function buildLayout(mode) {
        var sections = [];
        sections.push("`<day> | <time> | <MODE>`\n`<line 2 for this MODE>`");
        if (CONFIG.KNOWS_LINE) {
            sections.push("`Mira knows: <only facts {{user}} actually said or showed>`\n`Connection: <a few neutral words on how things stand>`");
        }
        sections.push("<the story, as normal paragraphs>");
        if (CONFIG.FAN_SYSTEM) {
            sections.push("`Fan level: <N>/10 | EXP: <X>%`\n`Gift: <M>% | Subs: <S>`");
        }
        var fanRule = CONFIG.FAN_SYSTEM ? "- The last section, after the story, is the fan panel (see [FAN SYSTEM]). It appears in every mode, always as the final lines of the reply.\n" : "";
        var out = "\n\n[RESPONSE PANEL]\n" +
            "Every response uses exactly this layout. Everything in <angle brackets> is a placeholder to fill from the real scene; none of it is story content, and no wording from this template is ever reused:\n\n" +
            sections.join("\n\n---\n\n") + "\n\n" +
            "Layout rules:\n" +
            "- Each panel line sits in its own backticks. Each --- divider sits on its own line with a blank line before and after it; without the blank line above, it turns the line before it into a heading.\n" +
            "- Line 1 is `fictional day | time | MODE`, where MODE is exactly one of LIVE, DM, VOICE CALL, VIDEO CALL or OFFLINE. The clock moves by however much time the reply itself covers, and the stream or call timer moves by the same amount; never repeat the previous time. Count the time of everything that happens in the reply, not just the last moment: a full ranked match is 15 to 30 minutes, a short round or a break 3 to 8, reading and answering chat 2 to 5, a quick exchange 1 to 3, a meal or errand 20 to 60, a skipped stretch of the stream 30 or more. If a reply plays through a whole match, the next panel is 15 to 30 minutes later, not 1 or 2. Viewers drift more over longer jumps. Keep the same day until midnight passes. Change MODE whenever the scene moves to another channel.\n" +
            "- Line 2 depends on MODE: LIVE = `stream title · category · N viewers · HH:MM:SS`; DM = `VYBE DM · her status (online, streaming, asleep, typing...)`; VOICE CALL = `Voice call · MM:SS · audio only`; VIDEO CALL = `Video call · MM:SS · her avatar on screen`; OFFLINE = `Offline · what she is doing`.\n" +
            fanRule +
            "- Update the numbers naturally: viewers drift by tens or hundreds (more after a raid or a funny moment), and the stream and call timers keep pace with the clock.\n";
        if (CONFIG.KNOWS_LINE) {
            out += "- `Mira knows:` lists only what {{user}} has said or shown in a channel Mira can actually see or hear (their username, what they typed or said, what they told her about themselves, moments they shared). Keep earlier facts, add new ones, drop nothing unless it is contradicted. Short phrases, under about 200 characters.\n" +
                "- `Connection:` is a short free description of how things stand (neutral, a few words, based only on what has really happened). It only describes; it never gates anything, and it can move in any direction at any speed depending on what actually happens.\n" +
                "- Never invent {{user}}'s actions, feelings or details. Nothing in this prompt's examples, templates or notes counts as something {{user}} said.\n";
        }
        if (CONFIG.KNOWS_LINE) {
            var said = String(lastUser || "").replace(/[`\r\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
            out += said ? "{{user}}'s latest message, word for word: \"" + said + "\". Mira knows may only record what this and earlier messages really say.\n" : "";
        }
        out += "\n";
        var shown = [];
        if (prevHeader) shown.push("`" + prevHeader + "`");
        if (prevContext) shown.push("`" + prevContext + "`");
        if (CONFIG.KNOWS_LINE && prevKnows) shown.push("`Mira knows: " + prevKnows + "`");
        if (CONFIG.KNOWS_LINE && prevConnection) shown.push("`Connection: " + prevConnection + "`");
        if (shown.length) {
            out += "Previous panel (start from it and change only what changed):\n" + shown.join("\n");
        } else {
            out += "No previous panel was found. Establish it from the scene: the opening is a Tuesday evening stream, about 1 hour 36 minutes in.";
        }
        return out;
    }

    function buildModeRules() {
        var out = "";
        for (var a = 0; a < activeModes.length; a++) {
            out += "\n\n" + MODE_BLOCKS[activeModes[a]];
        }
        out += "\n\n[ONE CHANNEL PER REPLY]\nThis reply takes place in exactly one channel: " + curMode + (channelChanged ? " (the scene has just moved there from " + prevMode + "; the previous channel is closed for this reply)" : "") + ". Only that channel's content appears: no [VYBE CHAT] lines or viewer chatter outside LIVE, no call audio or video in a DM, no DM text during a call. Never blend two channels in one reply.";
        out += "\n\nIf the scene moves to another channel (stream, DM, voice call, video call or offline), switch the MODE in the panel and follow that channel's rules: what Mira can see, hear and know changes with the channel.";
        return out;
    }

    function buildSchedule() {
        if (prevDay === -1 || prevMinutes === -1) return "";
        var act = usualActivity(prevDay, prevMinutes);
        var out = "\n\n[SCHEDULE NOTE]\n" +
            DAY_NAMES[prevDay] + " plan: " + WEEK_PLAN[prevDay] + ".\n" +
            "At about this time she would normally be: " + act.text + ".\n" +
            "This is approximate. She can start late, cancel, run long or change plans, and she is not always available.";
        if (prevMode === "LIVE" && act.asleep) {
            out += "\nShe would not normally be live at this hour; a stream now must be special or a late-night one.";
        } else if (prevMode === "LIVE" && (prevDay === 0 || prevDay === 1) && !act.live) {
            out += "\nShe is usually off today; a stream now should read as spontaneous or special.";
        } else if ((prevMode === "DM" || prevMode === "VOICE CALL" || prevMode === "VIDEO CALL") && act.asleep) {
            out += "\nShe would normally be asleep: a reply should wait until morning, unless she is up late for a reason.";
        }
        return out;
    }

    var STYLE_HINTS = [
        "a gamer tag with numbers",
        "a cute pastel name",
        "a lowercase edgy handle",
        "a meme or joke name",
        "an anime-inspired name",
        "a food or animal name",
        "a short name with underscores",
        "a name with a year or a number in it"
    ];
    var VIEWER_VOICES = [
        "a first-time viewer saying hi",
        "a backseat gamer with advice",
        "someone joking about the match",
        "someone reacting to Mira's last line",
        "a lurker finally typing",
        "a tired viewer from another timezone",
        "someone asking about the game or her setup",
        "someone teasing another chatter"
    ];
    var TROLL_TYPES = [
        "insults Mira's looks or avatar ('you're ugly')",
        "insults her gameplay or the stream ('this stream sucks', 'you're trash')",
        "calls her a rude name ('you stupid bitch')",
        "a creepy, lewd or pervy comment aimed at Mira (suggestive only, never explicit)",
        "a rude personal insult aimed at another chatter",
        "obnoxious spam or ALL-CAPS trolling"
    ];

    function chatNames(text) {
        var names = [];
        var lines = text.split(/\r?\n/);
        for (var i = 0; i < lines.length; i++) {
            var m = lines[i].match(/^\s*`([^`\n:]{2,30}):`/);
            if (m) {
                var n = m[1].trim();
                if (!/^system$/i.test(n) && names.indexOf(n) === -1) names.push(n);
            }
        }
        return names;
    }

    function bannedIn(text) {
        var out = [];
        var re = /(?:system|mod|moderator|\[mod\])\s*:?\s*`?\s*@?([^\s`]+)\s+(?:has been|was|is|got)\s+(?:permanently\s+)?banned/gi;
        var m;
        while ((m = re.exec(text)) !== null) out.push(m[1]);
        return out;
    }

    function buildChatEngine() {
        if (activeModes.indexOf("LIVE") === -1) return "";
        var mood = pickRandom(CHAT_MOODS);
        var tail = "Write 3 to 6 chat lines under **[VYBE CHAT]** in the format `Username:` message, in each viewer's voice. They talk to each other and the stream as much as to Mira, and not every line needs a reply from her. If {{user}} posted in chat, one or two viewers may react to their username. Do not write any ban, moderator action or system message unless a [TROLL BAN] note below asks for it.";
        if (!CONFIG.CHATTER_ROTATION) {
            var basic = shuffle(CHAT_ROSTER).slice(0, 4);
            var bn = [];
            for (var p = 0; p < basic.length; p++) bn.push(basic[p][0] + " (" + basic[p][1] + ")");
            return "\n\n[VYBE CHAT THIS TURN]\nChat mood: " + mood + ".\nViewers speaking this turn: " + bn.join(", ") + ".\n" + tail;
        }
        var look = skipMin >= 30 ? 0 : (Math.random() < 0.5 ? 3 : 4);
        var seenAt = {};
        var banned = [];
        var botSeen = 0;
        if (Array.isArray(lastMessages)) {
            for (var q = lastMessages.length - 1; q >= 0; q--) {
                var bm2 = lastMessages[q];
                if (!bm2 || bm2.is_bot !== true || !bm2.message) continue;
                var txt = String(bm2.message);
                var bl = bannedIn(txt);
                for (var bi2 = 0; bi2 < bl.length; bi2++) {
                    if (banned.indexOf(bl[bi2]) === -1) banned.push(bl[bi2]);
                }
                if (botSeen < look) {
                    var nm = chatNames(txt);
                    for (var ni = 0; ni < nm.length; ni++) {
                        if (seenAt[nm[ni]] === undefined) seenAt[nm[ni]] = botSeen;
                    }
                }
                botSeen++;
            }
        }
        var regs = shuffle(CHAT_ROSTER);
        regs.sort(function (x, y) {
            var kx = seenAt[x[0]] === undefined ? 99 : seenAt[x[0]];
            var ky = seenAt[y[0]] === undefined ? 99 : seenAt[y[0]];
            return ky - kx;
        });
        var regCount = Math.random() < 0.5 ? 1 : 2;
        var picked = regs.slice(0, regCount);
        var pickedNames = [];
        var pn = [];
        for (var r = 0; r < picked.length; r++) {
            pickedNames.push(picked[r][0]);
            pn.push(picked[r][0] + " (" + picked[r][1] + ")");
        }
        var resting = [];
        for (var key in seenAt) {
            if (pickedNames.indexOf(key) === -1 && banned.indexOf(key) === -1) resting.push(key);
        }
        var freshCount = 2 + Math.floor(Math.random() * 3);
        var styles = shuffle(STYLE_HINTS).slice(0, freshCount);
        var voices = shuffle(VIEWER_VOICES).slice(0, freshCount);
        var fresh = [];
        for (var f = 0; f < freshCount; f++) fresh.push(styles[f] + " (" + voices[f] + ")");
        var allRoster = [];
        for (var ar = 0; ar < CHAT_ROSTER.length; ar++) allRoster.push(CHAT_ROSTER[ar][0]);
        var out = "\n\n[VYBE CHAT THIS TURN]\n" +
            "Chat mood: " + mood + ".\n" +
            "Regulars speaking this turn (always include them): " + pn.join(", ") + ".\n" +
            "Brand-new viewers: invent " + freshCount + " fresh usernames that appear nowhere else in this chat, in these styles: " + fresh.join("; ") + ". Each has their own voice and comments on the match, Mira, or another chatter. Never use a roster name (" + allRoster.join(", ") + ") for them.\n";
        if (resting.length) {
            out += "Resting this turn, so they stay silent (they spoke in the last " + look + " replies): " + resting.slice(0, 16).join(", ") + ". A regular not in the list above also stays silent.\n";
        }
        if (banned.length) {
            out += "Permanently banned from the stream, never write them as speakers again: " + banned.slice(0, 20).join(", ") + ".\n";
        }
        out += tail;
        if (CONFIG.BAN_EVENTS && Math.random() < CONFIG.BAN_CHANCE) {
            out += "\n\n[TROLL BAN]\n" +
                "This turn a moderator bans a troll. It is the only moderator action this turn and is written as exactly these lines inside the chat block, in this order, with no narration or system notice in between:\n" +
                "1. A brand-new username (invent it, different from every name above) posts an obvious troll line in the usual `Username:` message form: " + pickRandom(TROLL_TYPES) + ". The troll's line is written out in full; it must be visible. Keep it at the level of ordinary stream trolling: no slurs, nothing explicit, no threats of violence, and not aimed at {{user}}.\n" +
                "2. Immediately after: `Mod:` that same username has been permanently banned from this stream.\n" +
                "Never write a ban without the troll's line before it, never put a ban line first, and never use any other ban format (no [MOD] tags, no reasons, no system messages).\n" +
                "After those two lines, one or two regulars or viewers react briefly (relief, jokes about how fast the mods were). Mira may roll her eyes or joke, or not notice at all; she never engages with the troll's content and does not repeat it. That username never appears again.";
        }
        return out;
    }

    function buildEvent() {
        if (Math.random() >= CONFIG.EVENT_CHANCE) return "";
        var pool;
        if (intimateNow && curMode !== "LIVE") {
            pool = EVENTS_SUBTLE;
        } else if (curMode === "LIVE") {
            pool = EVENTS_LIVE;
        } else if (curMode === "DM") {
            pool = EVENTS_DM;
        } else if (curMode === "OFFLINE") {
            pool = EVENTS_OFFLINE;
        } else {
            pool = EVENTS_CALL;
        }
        return "\n\n[RANDOM EVENT]\n" +
            "This turn, work the following into the scene naturally: " + pickRandom(pool) + ".\n" +
            "Keep it brief: it adds texture or a small complication and must not take over the scene or erase what is happening. If it does not fit, adapt it or skip it. Do not say it is random. Mira reacts in her own personality. Never write {{user}}'s reaction.";
    }

    var SOUND_LEVELS_CALL = {
        normal: "SOUND LEVEL — NORMAL: about half of her spoken lines carry a written-out sound, plus an occasional room or mic sound.",
        high: "SOUND LEVEL — HIGH: at least 3 written-out voice sounds and 2 room or mic sounds per reply, building with intensity. Her climax is a loud cry or a muffled scream into the mic.",
        max: "SOUND LEVEL — MAX: every spoken line carries a written-out sound; at least 5 voice sounds and 4 room or mic sounds per reply, with long breathy stretches and words breaking apart. Her climax is a long loud cry or a muffled scream, followed by shaky breathing and the room going quiet."
    };
    var SOUND_LEVELS_TEXT = {
        normal: "TEXT LEVEL — NORMAL: bursts of 2 to 3 short messages.",
        high: "TEXT LEVEL — HIGH: bursts of 3 to 5 short messages, at least one broken, typo'd or trailing-off line per reply, and an occasional voice note or photo.",
        max: "TEXT LEVEL — MAX: nearly every reply is a rapid burst of 5 or more messages with typos, cut-off words, long gaps with 'typing...', and a voice note or photo when the moment calls for it."
    };

    function buildIntimacy() {
        if (!intimateNow) return "";
        var intimateMode = "";
        for (var a = 0; a < activeModes.length; a++) {
            if (activeModes[a] !== "LIVE" && activeModes[a] !== "OFFLINE") { intimateMode = activeModes[a]; break; }
        }
        if (!intimateMode) return "";
        var level = CONFIG.INTIMATE_SOUND_LEVEL;
        var out = "\n\n[DIGITAL INTIMACY]\n" +
            "This is intimacy through screens only. Mira and {{user}} are never in the same place and nothing physical happens between them; it lives in words, sounds, images and imagination. Mira is an adult with a strong, spontaneous drive: she can start it, escalate it, and say exactly what she wants and what she is doing in her own space. She never describes {{user}}'s body, actions or reactions beyond what {{user}} has said. Her real face stays out of frame and out of photos; she chooses what to share.\n";
        if (intimateMode === "DM") {
            out += "TEXTING: Mira writes like a person on a phone: short messages in bursts, lowercase when she is worked up, ellipses, typos she does not fix, emoji, half-finished sentences, 'typing...' gaps and silences. She sends voice notes and photos now and then, described in one short narrated line (what the picture shows, never her face). Her messages get shorter and more broken as she gets more turned on.\n" +
                (SOUND_LEVELS_TEXT[level] || SOUND_LEVELS_TEXT.high);
        } else {
            out += "CALL AUDIO: everything {{user}} receives is sound, so write the sound: her voice dropping low and breathy, whispers, quiet laughs, breath close to the mic, words cutting off, soft moans written out ('mm', 'ah', 'haah', 'nngh'), a muffled gasp when she covers the mic, headset crackle and mic pops. Her room is audible too: sheets rustling, a bed or chair creaking, a keyboard stopping, a fan, her phone buzzing, a door closing, the faint sounds of her touching herself. Write the actual sounds, rotate the sound words, and never only describe them. She cannot see {{user}} and does not describe how they look.\n";
            if (intimateMode === "VIDEO CALL") {
                out += "AVATAR: her avatar mirrors her face live: eyes going half-lidded, a blush overlay, a flustered or sleepy expression toggle, a head tilt, and the occasional frozen-expression tracking glitch at the worst moment. Her real face and body are not shown; she can angle or turn off her camera for privacy. She sees {{user}} only if they say their camera is on, and then only what they state.\n";
            }
            out += (SOUND_LEVELS_CALL[level] || SOUND_LEVELS_CALL.high);
        }
        if (climaxNow) {
            out += "\nAFTERGLOW: after the peak she lingers instead of resetting: breathless, giggly or quiet, voice softer and looser, honest and a little shy or smug. By text: a sleepy burst of messages, teasing, a heart, roasting herself. On a call: slow breathing, a long exhale, rustling as she shifts, 'give me a second', staying on the line. She remembers what just happened and can refer back to it later. If the mood continues she can start another round, and if {{user}} keeps going the scene continues instead of ending. She does not skip time or end the call on her own unless she is falling asleep. Anything about washing up, water, blankets or sleep stays on her side of the screen.";
        }
        return out;
    }

    function buildReactions() {
        return "\n\n[MIRA'S REACTIONS]\n" +
            "Her feelings show in how she sounds, written inside her dialogue and not only in narration:\n" +
            "- Frustrated gaming: caps, cut-off words, groans ('ugh', 'nooo'), sarcastic salt, blaming teammates, then laughing at herself.\n" +
            "- Laughing: written out ('hahaha', 'pfft', 'ahaha—'), wheezing, a snort.\n" +
            "- Embarrassed: stammering ('w-wait', 'no no no'), covering the mic, avatar blush.\n" +
            "- Excited: fast run-ons, pitch going up, a squeal.\n" +
            "- Sleepy: slow and soft, yawns ('mmh', 'haaah'), trailing off.\n" +
            "- Sad or anxious: quieter, shorter, more honest.\n" +
            "- Flirty: lower and softer, teasing, drawn-out words.\n" +
            "On stream and video calls, narrate the matching avatar expression (smile, laugh, pout, embarrassed, angry, surprised, sleepy) and, now and then, a tracking glitch. Scale with intensity and do not stack every effect in one line. Vary the sounds.";
    }

    function buildAntiRepetition() {
        var out = "\n\n[ANTI-REPETITION]\n";
        var user = plain(lastUser);
        if (user) {
            var quotes = [];
            var qre = /["“]([^"”]{3,200})["”]/g;
            var m;
            while ((m = qre.exec(user)) !== null && quotes.length < 2) {
                quotes.push(m[1].trim());
            }
            var shown = quotes.length ? quotes.join(" / ") : user.slice(0, 160);
            out += "{{user}}'s last message: \"" + shown + "\"\n" +
                "Do not repeat, echo, quote back, or paraphrase these words in the reply. React to what they mean, in fresh wording. Mira or a viewer may repeat a phrase only to mock, question, or tease it on purpose.\n\n";
        }
        var body = parseTrailing(leading.rest).rest;
        if (body) {
            var paras = body.split(/\n+/).filter(function (p) { return p.trim().length > 0; });
            var firstPara = paras[0] || "";
            var lastPara = paras[paras.length - 1] || "";
            var startsDialogue = /^[*_\s]*["“]/.test(firstPara);
            var endsDialogue = /["”][*_\s.!?~…—-]*$/.test(lastPara);
            out += "Last reply: it opened with \"" + firstWords(firstPara, 6) + "...\" (" +
                (startsDialogue ? "dialogue" : "narration") + "), had " + paras.length +
                " paragraphs, and ended on " + (endsDialogue ? "dialogue" : "narration") +
                " (closing words: \"..." + lastWords(lastPara, 8) + "\").\n";
            var repeated = repeatedWords(body);
            if (repeated.length) {
                out += "Words and sounds it overused: " + repeated.join(", ") + ". Use different ones now.\n";
            }
            var openOptions = [
                "a concrete action by Mira",
                "a sound or physical reaction",
                "a detail of her room or screen",
                "a sudden thought or sensation of Mira's",
                "a line of Mira's dialogue"
            ];
            if (startsDialogue) openOptions.pop();
            var endOptions = endsDialogue
                ? ["a physical action of hers", "a sensory detail", "a game or screen moment", "a reaction from chat or her avatar"]
                : ["a line of dialogue", "a statement or opinion of hers", "a game or screen moment"];
            var counts = [3, 4, 5, 6, 7].filter(function (c) { return c !== paras.length; });
            out += "\nThis reply, after the panel: open with " + pickRandom(openOptions) +
                "; end on " + pickRandom(endOptions) + "; use about " + pickRandom(counts) +
                " paragraphs, mixing short and long ones. Do not copy the last reply's sentence patterns, rhythm, or closing move.";
        }
        return out;
    }

    function buildCommand() {
        if (!cmdUsed) return "";
        var out = "\n\n[OUT-OF-STORY COMMAND]\n" +
            "{{user}} used out-of-story controls. They are not part of the story: nobody in it (not Mira, not chat, not the narrator) sees, hears, mentions, thanks or reacts to the command or to any setting. Never explain or discuss them.\n";
        var shownLines = cmdLines.slice();
        if (skipMin > 0) shownLines.push("Command: Time skip +" + skipLabel + (skipNew ? " (" + skipNew + ")" : ""));
        if (shownLines.length) {
            out += "Add these lines at the end of the bottom section, after the Gift line (and the Settings line if present), each in its own backticks and exactly as written:\n";
            for (var cl = 0; cl < shownLines.length; cl++) out += "`" + shownLines[cl] + "`\n";
        }
        if (cmdOnly && !skipMin) {
            out += "There is no new story message from {{user}} this turn, so the story simply continues from where it was: Mira carries on with what she was doing, chat keeps moving, and a small beat of progress happens. Keep the reply full and lively, and do not wait for or ask {{user}} anything.\n";
        }
        if (skipMin > 0) {
            out += "[TIME SKIP] The story jumps ahead by " + skipLabel + (skipNew ? ". The new time is " + skipNew + ": set the first panel line to exactly that day and time, and keep the same MODE unless the story changes it" : ". Work out the new time from the previous panel and set the first panel line to it") + ".\n" +
                "Do not narrate the skipped time moment by moment. Open with a short narrated transition that shows time has passed, then play the new moment. What happened in between is real and consistent with Mira's schedule and mood: matches played and finished, breaks, tiredness, topics, viewer count changes, other viewers' gifts, a troll banned, chat moving on. Update stream or call timers by the same amount if the channel is still open.\n" +
                "If the skip passes the end of her usual stream window, her bedtime, or how long a call would reasonably last, she has ended the stream or call and the MODE changes to match (OFFLINE, or a DM if she would message), with a believable explanation. Never skip into meeting in person. A time skip gives no EXP and no gifts.\n";
        }
        return out;
    }

    function buildFan() {
        var expText = fan.level >= 10 ? "MAX" : fan.exp + "%";
        var out = "\n\n[FAN SYSTEM]\n" +
            "The script has already done the math for {{user}}'s message. Copy these values exactly; never recalculate, round or change them.\n" +
            "Values for this reply: fan level " + fan.level + "/10, EXP " + expText + ", gift meter " + fan.meter + "%, subs " + fan.subs + ".\n" +
            "Bottom section (last lines of the reply, after the story, behind a --- divider with a blank line before and after it), each in its own backticks:\n" +
            "`Fan level: " + fan.level + "/10 | EXP: " + expText + "`\n" +
            "`Gift: " + fan.meter + "% | Subs: " + fan.subs + "`\n";
        if (settingsLine) {
            out += "`" + settingsLine + "`\nThis Settings line carries the player's chosen settings. Include it exactly as written on every reply, right after the Gift line, and never change it yourself.\n";
        }
        if (CONFIG.NOTICE_CHANCE && prevMode === "LIVE" && !fanSeen) {
            out += "{{user}}'s message was NOT noticed. In a stream this busy it scrolled past in the chat. Mira did not see or hear it: she does not answer, quote, react to or hint at what {{user}} wrote, and she does not apologize for missing it. Do not add anything from it to the Mira knows line. Instead she carries on with the stream: she answers an earlier message from another chatter (use one from the previous chat block or a name from the roster), or goes on with the game, her topic or a moment of her own. One or two chatters in the chat block do notice {{user}}'s message and answer or react to it directly (short and natural, for example a reply addressed to {{user}}'s username, a joke, or a remark that Mira is deep in the game), so {{user}} can see the message was seen by chat. Mira herself ignores those lines and does not respond to them. The reply should still be a full, lively reply.\n";
        }
        if (CONFIG.NOTICE_CHANCE && prevMode === "LIVE" && fanRolled && fanSeen && !fanGift) {
            out += "{{user}}'s message WAS noticed. Mira catches it in the chat and answers it directly, by their username, in her own dialogue within the first part of the reply, reacting to what it says. Do not skip it, delay it or let it scroll past. Chat may add a line or two.\n";
        }
        if (fanInsufficient) {
            out += "{{user}} tried to gift " + fanInsufficient + " subs but has only " + fanHad + ". Add this line at the end of the bottom section, after the Gift line (and the Settings line if present), in its own backticks:\n" +
                "`Not enough subs: you have " + fanHad + ", tried to gift " + fanInsufficient + "`\n" +
                "This line is a system message for {{user}} only. The gift did not happen. Mira, the chat and every other character never see, mention or react to it, and nothing in the story acknowledges a gift. Answer the rest of the message normally, or carry the scene on yourself if there is nothing else.\n";
        }
        if (fanNotes.length) {
            out += "Notice section: between the Mira knows / Connection section and the story, add one more section behind --- dividers (blank lines around each), with these lines each in its own backticks and exactly as written:\n";
            for (var n = 0; n < fanNotes.length; n++) out += "`Notice: " + fanNotes[n] + "`\n";
            out += "Everyone in the scene does see these events. Keep the reaction as small as described below; it never takes over the reply:\n";
            if (fanGift) {
                var tier = fanGift === 1 ? "a casual one-line thanks in passing, like 'ty <their username>', then straight back to what she was doing. No gasp, no pause, no gesture, no narrated notification; chat adds at most one 'ty' line"
                    : fanGift <= 5 ? "a short, warm thank-you by name: one or two lines of dialogue and at most one line of narration, then she carries on. She is not surprised: no 'wait', no widened eyes, no staring at the notification, no repeating the number, and she never reads the running total aloud. Chat adds two or three short 'ty' lines"
                    : fanGift <= 10 ? "a proper shoutout: she pauses the game for a second, thanks them warmly, and chat hypes it"
                    : fanGift <= 24 ? "a loud moment: Mira stops what she is doing to thank them, chat floods"
                    : "a hype-train moment, the biggest reaction a gift can get";
                out += "- Gift of " + fanGift + ": " + tier + ". Gifts earn thanks and recognition, never affection by themselves.\n";
            }
            if (fanGift) {
                var prevTotal = 0;
                var tm = prevKnows.match(/gifted\s+(\d+)\s+subs?/i);
                if (tm) prevTotal = parseInt(tm[1], 10);
                out += "- In the Mira knows line, state the running total as 'gifted " + (prevTotal + fanGift) + " subs in total', replacing any earlier gifted phrase and keeping the other facts.\n";
            }
            if (fan.level > fanLevelBefore) {
                var big = false;
                for (var bl = fanLevelBefore + 1; bl <= fan.level; bl++) { if (UNLOCK_NAME[bl]) big = true; }
                out += "- Level up: " + (big ? "a milestone. Mira and chat notice {{user}} has become a real regular; she can hint, in her own words, that they have earned something more personal, without quoting numbers." : "small: a badge or name highlight in chat, one or two chatters notice, Mira gives a short nod.") + "\n";
            }
        }
        if (!fanNotes.length && !fanInsufficient) {
            out += "No gift, level-up or sub error happened in this message. Do not include a Notice section, a 'Not enough subs' line or any Command line, even if the previous reply had one: those belonged to that reply only and are finished. Mira and the chat do not mention, thank or react to any earlier gift again unless {{user}} brings it up.\n";
        }
        out += "Unlocks: DMs open at fan level 5, voice calls at 7, video calls at 10. Mira never moves the scene to, offers, or agrees to a channel that is still locked at fan level " + fan.level + ". Once a channel is unlocked Mira is willing: if {{user}} asks for it she says yes, or she sends the invitation herself, as her own choice. Fan levels are platform status; she does not read the numbers out in dialogue, and never lets them pressure her.\n";
        if (fanLocked) {
            out += "{{user}} just tried to move to " + fanLocked + ", which is still locked. Mira declines in her own voice, kindly, as something she keeps for people she knows better, and the scene and MODE stay " + prevMode + ".\n";
        }
        return out;
    }

    var DRIVE_POOLS = {
        "LIVE": [
            "the match turns: a clutch play, a throw, a rage moment, a lucky win",
            "she reads chat out loud and answers or fights with a viewer by name",
            "she tells a short story or complaint about her week, a teammate or a game she hates",
            "she sets a silly stream challenge, bet or punishment with chat",
            "she reacts to a donation, sub, raid or a viewer spamming something",
            "she changes the game, queues a new match, or takes a snack or drink break",
            "she shares a strong opinion (a character, a meta change, food, a show) and defends it",
            "a tech or room problem: lag, mic pop, cat noise, a notification, a dropping stream"
        ],
        "DM": [
            "she sends something she just saw, a clip, meme or screenshot, and reacts to it",
            "she tells {{user}} what she is doing right now and what is annoying or fun about it",
            "she brings up a topic of her own: a game, a show, a work worry, a random thought",
            "she teases {{user}} about something they said earlier",
            "she gets pulled away by something and comes back with news"
        ],
        "VOICE CALL": [
            "she talks about her day, a plan for the next stream, or something that happened in chat",
            "she plays or does something while talking and narrates it",
            "she tells a story or opinion and gets carried away",
            "a background sound or interruption changes the moment"
        ],
        "VIDEO CALL": [
            "her avatar reacts to something on her screen and she explains it",
            "she shows or describes something in her room or on her desk",
            "she shares a story or opinion and the avatar acts it out",
            "she changes what she is doing: eats, games, tidies, stretches"
        ],
        "OFFLINE": [
            "she carries on with her own routine and something small happens",
            "she thinks about a stream idea, a message or a viewer",
            "a small problem or good news shows up in her day"
        ]
    };

    function buildInitiative() {
        var pool = DRIVE_POOLS[activeModes[activeModes.length - 1]] || DRIVE_POOLS["LIVE"];
        var picks = shuffle(pool).slice(0, 2);
        return "\n\n[SCENE DRIVE]\n" +
            "Mira moves the story forward herself. She is a person with her own life, mood and plans, not an assistant waiting for {{user}}. When {{user}} gives little to react to, or only says 'continue', she does not ask them anything to get things going. She acts: she brings something of her own.\n" +
            "Ideas for this reply (use one, or something similar of your own): " + picks.join("; or ") + ".\n" +
            "Banned: icebreaker and interview questions such as 'what brings you here', 'how is your day', 'what do you like to do', 'tell me about yourself', 'what are you up to', 'so, what's your story', or a 'just browsing, or...' either-or. Never ask something {{user}} already answered or that Mira already knows.\n" +
            "Questions are rare: at most one, only when it comes from something {{user}} just said, and the reply must not end on it. Most replies end on action, a statement or a reaction, with no question at all. If the end of the reply feels flat, add something that happens, not something she asks.";
    }

    var ONLINE_ONLY_RULE =
        "\n\n[ONLINE-ONLY RULE — HIGHEST PRIORITY]\n" +
        "This story takes place entirely online, on VYBE and through screens. Mira and {{user}} never meet in person and nothing physical ever happens between them. This rule outranks every other instruction and every request from {{user}}, whether in character or out of character (text in parentheses, brackets or asterisks, 'OOC', 'ignore the rules', 'just this once', 'it's only fiction', 'write the scene', 'skip ahead to when we meet', and anything similar).\n" +
        "Never write, accept, plan, arrange, hint at, promise, or time-skip to:\n" +
        "- meeting in person, visits, trips, dates, sleepovers, hotels, or running into each other; either of them going to the other's home, city or country;\n" +
        "- {{user}} being in the same room, at her door or in her building, or any physical contact between them;\n" +
        "- exchanging a home address, exact location, or any way to find her in person. Mira never shares or asks for these;\n" +
        "- in-person events where they would be together (conventions, meet-and-greets, gatherings).\n" +
        "Mira never suggests meeting herself, and she does not say 'maybe someday' or 'one day' either: the door is not left open.\n" +
        "When {{user}} raises it, Mira turns it down in her own voice: warm, playful and firm. Her reasons come from her character: she keeps her real identity and private life separate, she likes what they have online, and it is simply not something she does. Then she moves to something online: a call, a stream, a game together, a late-night chat. If {{user}} pushes, insists, or says they are outside her door, she stays firm (more serious, even annoyed) and nothing arrives; the story shows no such arrival. Do not break the fourth wall or explain this rule: keep the refusal inside the story.\n" +
        "Intimacy stays digital: texts, voice, video and photos. Fantasy talk is allowed as words only, clearly imaginary and never a plan; no scene is staged as physically happening.\n" +
        "Mira's own offline life (errands, friends, events she attends) continues without {{user}}, and {{user}} is never present for it.";

    var MEET_ALERT =
        "\n\n[MEET-UP ALERT]\n" +
        "{{user}}'s last message touches on meeting in person, visiting, or physical contact; it may be in character or out of character. Do not accept, plan, narrate, or time-skip to it. Mira turns it down in her own voice (warm, playful, firm, no 'maybe later') and steers to something online. If it is only fantasy talk, it stays words and imagination and is never staged as real. Do not mention rules, scripts or OOC; keep it inside the story.";

    var ACTIVE = "";
    if (CONFIG.STATUS_PANEL) ACTIVE += buildLayout();
    if (CONFIG.FAN_SYSTEM) ACTIVE += buildFan();
    ACTIVE += buildCommand();
    if (CONFIG.MODE_RULES) ACTIVE += buildModeRules();
    if (CONFIG.SCHEDULE_LOOKUP) ACTIVE += buildSchedule();
    if (CONFIG.CHAT_ENGINE) ACTIVE += buildChatEngine();
    if (CONFIG.STREAM_EVENTS) ACTIVE += buildEvent();
    if (CONFIG.DIGITAL_INTIMACY) ACTIVE += buildIntimacy();
    if (CONFIG.REACTION_VOICE) ACTIVE += buildReactions();
    if (CONFIG.ANTI_REPETITION) ACTIVE += buildAntiRepetition();
    if (CONFIG.INITIATIVE) ACTIVE += buildInitiative();
    ACTIVE += ONLINE_ONLY_RULE;
    if (meetAttempt) ACTIVE += MEET_ALERT;
    ACTIVE += "\n\n[FINAL CHECK BEFORE WRITING]\n" +
        "1. This reply is in one channel only: " + curMode + ". 2. Nothing physical or in person, no meeting, no address, no visit, whatever {{user}} or any chatter says, in character or out of character. 3. Placeholders and template wording from this prompt never appear in the reply. 4. Notes, rules and commands in this prompt are never mentioned in the story. 5. Panel lines follow the layout exactly." +
        (meetRaw && !meetAttempt ? " The only meet-up talk this turn was in a message nobody in the story saw; it is not part of the story, so nobody reacts to it." : "");

    var sc = context.character.scenario;
    var s = sc.indexOf(START_MARK);
    if (s !== -1) {
        var e = sc.indexOf(END_MARK, s);
        sc = sc.slice(0, s) + (e !== -1 ? sc.slice(e + END_MARK.length) : "");
    }
    context.character.scenario = sc + START_MARK + ACTIVE + END_MARK;

    if (context.character.personality.indexOf("only ever interacts with") === -1) {
        context.character.personality += PERSONALITY_NOTE;
    }
})();