// Golden Dick Blessing Encounter — Janitor AI custom script
// ============================================================
// A small companion script for THE REINCARNATION OF GOLDEN DICK.
//
// It does NOT edit the character card. On each eligible reply it:
//   1. removes its own old block (if any),
//   2. counts user turns in context.state (when Chat state is on),
//   3. once enough user turns have passed, rolls a 30% chance using
//      context.chat.luck, which stays the same when a reply is
//      regenerated,
//   4. on a hit, appends a small guidance block telling the AI
//      to introduce a natural adult NPC woman who wants to get
//      fucked.
//
// Only new and regenerated replies count. Memory summaries,
// suggestions, continuations, and moment openings are skipped.
// The block is only added on a hit. On every other turn the old
// block is stripped and the card is left untouched.
//
// Turn tracking uses Chat state when it is enabled. If Chat state is
// off, the script falls back to message_count and MIN_MESSAGE_COUNT.
// ============================================================

/* global module */

(() => {
    'use strict';

    // ------------------------------------------------------------
    // 1. CONFIG — the knobs you can safely change
    // ------------------------------------------------------------

    const CONFIG = {
        // Print a readable trace to the browser console. Set false to silence it.
        DEBUG: true,

        // Turn the whole script on or off without deleting it.
        ENABLED: true,

        // Where the guidance block is placed: "scenario" or "personality".
        // The original text in that field is always preserved.
        TARGET_FIELD: 'scenario',

        // First roll happens on the third eligible user turn, matching
        // the old "message_count >= 6" point. Needs Chat state turned on.
        MIN_TURNS: 3,

        // Fallback when Chat state is off: message_count >= 6.
        MIN_MESSAGE_COUNT: 6,

        // 0.30 = 30% base chance on each eligible user message.
        CHANCE: 0.3,

        // The roll is skipped completely when the recent scene or
        // location matches any of these patterns. Matching is
        // case-insensitive and checks the last user message plus
        // the most recent bot message.
        SKIP_PATTERNS: [
            // Facing the Gonner Queen / the Black Court.
            /\b(vorga|gonner queen|queen of the gonners)\b/i,
            /\b(black court|black throne|throne room)\b/i,

            // Breaking or freeing the Goddess / the slut tree.
            /\b(goddess|golden pussy)\b.{0,60}\b(seal|break|free|unseal|fuck|split|rite|ritual)\b/i,
            /\b(seal|break|free|unseal|fuck|split)\b.{0,60}\b(goddess|golden pussy|slut tree)\b/i,
            /\b(slut tree)\b.{0,60}\b(break|free|unseal|fuck|split|wither|die|dying|rite|ritual)\b/i,

            // Combat, danger, and pursuits.
            /\b(fight|fighting|battle|combat|ambush|ambushed|attack|attacked|attacking|duel|skirmish|brawl|siege|strike|strikes|slay|slaying|kill|killing|stab|stabbing|slash|slashing)\b/i,
            /\b(draw|drawing|raise|raising|swing|swinging)\b.{0,30}\b(sword|blade|weapon|axe|knife|dagger|bow)\b/i,
            /\b(enemy|enemies|guards?|patrol|hunters?|soldiers?|assassins?)\b.{0,40}\b(attack|charge|surround|draw|strike|ambush|block|fight|kill|close in)\b/i,
            /\b(chase|chasing|chased|flee|fleeing|escape|escaping|run for your life)\b/i
        ],

        // Locations where a strange woman arriving would break the scene.
        SKIP_LOCATION_PATTERNS: [
            /\b(private (?:bed)?chamber|bedchamber|bedroom|locked room|sealed (?:vault|tomb|chamber)|inner sanctum|hidden crypt|locked cell|dungeon cell)\b/i,
            /\b(void|dream|a vision|memory|underwater|bottom of the (?:sea|ocean)|pocket dimension|nowhere between worlds)\b/i,
            /\b(?:door|gates?) (?:is|are|was|were) (?:locked|sealed|barred)\b/i
        ],

        // Text injected on a hit. The script only tells the AI what kind
        // of encounter to introduce; it leaves the woman's name, look,
        // voice, and exact approach to the AI so she fits the scene.
        PROMPT: {
            TITLE: '=== BLESSING ENCOUNTER ===',
            LINES: [
                'Introduce one new adult NPC woman in this reply. She is not one of the main cast and has not appeared in this scene before. Give her a name, a distinct look, a clear voice, and a plausible reason to be in this place.',
                'She is a mortal woman of the Golden World, hungry after three years of sealed cunts, and she wants to get fucked. Let her show it: she notices the Golden Dick, approaches {{user}} naturally, and makes her interest or offer in her own way.',
                'Make her arrival feel organic to the location and the action. Do not announce a random event, do not interrupt an intimate moment or serious conversation, and do not make her appear from nowhere.',
                'Skip this completely if the current moment is a major story beat — facing Queen Vorga, breaking or freeing the Goddess, active combat, a chase, a ritual climax, or any pivotal confrontation — or if the location makes no sense for a stranger to arrive. If there is no natural opening in this reply, ignore this instruction and never mention it.',
                'Under the card\'s Player Agency rules, you may write {{user}}\'s dialogue and actions, but do not decide whether he accepts or refuses her, and never write his thoughts, feelings, arousal, or orgasm. End at her opening or offer and leave that choice to the player. Keep all canon and end with the HUD as usual.'
            ]
        }
    };

    // Unique markers. They let the script find and replace only its own
    // block while leaving the rest of the character's scenario untouched.
    const START = '[GOLDEN_DICK_ENCOUNTER START]';
    const END = '[GOLDEN_DICK_ENCOUNTER END]';
    const LOG_PREFIX = '[GOLDEN_BLESSING]';

    // ------------------------------------------------------------
    // 2. SMALL HELPERS — defensive code so bad context never crashes
    // ------------------------------------------------------------

    const isObject = (value) =>
        value !== null && typeof value === 'object' && !Array.isArray(value);

    const log = (label, data) => {
        if (!CONFIG.DEBUG) return;
        if (typeof console === 'undefined' || !console || typeof console.log !== 'function') return;

        if (data !== undefined) {
            console.log(`${LOG_PREFIX} ${label}`, data);
        } else {
            console.log(`${LOG_PREFIX} ${label}`);
        }
    };

    const logError = (label, error) => {
        if (typeof console !== 'undefined' && console && typeof console.error === 'function') {
            console.error(`${LOG_PREFIX} ${label}`, error);
        }
    };

    const normalizeMessageCount = (value) => {
        const n = Number(value);
        if (!Number.isFinite(n) || n < 0) return 0;
        return Math.floor(n);
    };

    const messageText = (message) => {
        if (message == null) return '';
        if (typeof message === 'string') return message;
        if (typeof message !== 'object') return String(message);

        const value = message.message ?? message.content ?? message.text;
        return value == null ? '' : String(value);
    };

    const isBotMessage = (message) => {
        if (!isObject(message)) return false;

        return (
            message.is_bot === true ||
            message.is_bot === 1 ||
            message.is_bot === 'true' ||
            message.role === 'assistant' ||
            message.role === 'bot'
        );
    };

    const getLastBotText = (ctx) => {
        const messages = Array.isArray(ctx?.chat?.last_messages)
            ? ctx.chat.last_messages
            : [];

        for (let i = messages.length - 1; i >= 0; i -= 1) {
            if (!isBotMessage(messages[i])) continue;

            const text = messageText(messages[i]).trim();
            if (text) return text;
        }

        return '';
    };

    const matchesAny = (patterns, text) => {
        if (!Array.isArray(patterns) || !String(text ?? '').trim()) return '';
        const value = String(text);

        for (const pattern of patterns) {
            if (pattern instanceof RegExp) {
                pattern.lastIndex = 0;
                if (pattern.test(value)) return pattern.toString();
            } else if (typeof pattern === 'string' && pattern.trim()) {
                try {
                    if (new RegExp(pattern, 'i').test(value)) return pattern;
                } catch (error) {
                    logError('Bad skip pattern:', error);
                }
            }
        }

        return '';
    };

    // ------------------------------------------------------------
    // 3. BLOCK MANAGEMENT — strip old block, then append fresh block
    // ------------------------------------------------------------

    const stripManagedBlock = (value) => {
        let text = String(value ?? '');
        let removed = 0;

        for (let i = 0; i < 25; i += 1) {
            const startIndex = text.indexOf(START);
            if (startIndex === -1) break;

            const endIndex = text.indexOf(END, startIndex + START.length);

            if (endIndex === -1) {
                text = text.slice(0, startIndex);
                removed += 1;
                break;
            }

            text = text.slice(0, startIndex) + text.slice(endIndex + END.length);
            removed += 1;
        }

        return {
            text: text.replace(/\s+$/, ''),
            removed
        };
    };

    // ------------------------------------------------------------
    // 4. ENCOUNTER LOGIC
    // ------------------------------------------------------------

    // Returns one stable random number in [0, 1) for this message.
    // context.chat.luck stays the same across regenerate, so a failed
    // roll cannot be retried for a different result.
    const randomUnit = (ctx) => {
        const luck = Array.isArray(ctx?.chat?.luck) ? ctx.chat.luck : null;
        const n = Number(luck && luck.length ? luck[0] : NaN);
        if (!Number.isFinite(n)) return 0.999999999;
        return Math.min(0.999999999, Math.max(0, n));
    };

    const buildSceneText = (ctx, lastMessage) => {
        const userText = String(lastMessage ?? '').trim();
        const botText = getLastBotText(ctx);
        const combined = [userText, botText].filter(Boolean).join('\n');
        return combined.slice(-2500).trim();
    };

    const sceneSkipReason = (text) => {
        const sceneHit = matchesAny(CONFIG.SKIP_PATTERNS, text);
        if (sceneHit) return `major-scene:${sceneHit}`;

        const locationHit = matchesAny(CONFIG.SKIP_LOCATION_PATTERNS, text);
        if (locationHit) return `location:${locationHit}`;

        return '';
    };

    const buildEncounterBlock = () => {
        const prompt = isObject(CONFIG.PROMPT) ? CONFIG.PROMPT : {};
        const lines = Array.isArray(prompt.LINES)
            ? prompt.LINES
                .filter((line) => typeof line === 'string' && line.trim())
                .map((line) => `- ${line.trim()}`)
            : [];

        if (!lines.length) return '';

        const title = typeof prompt.TITLE === 'string' && prompt.TITLE.trim()
            ? prompt.TITLE.trim()
            : '=== BLESSING ENCOUNTER ===';

        return [title, ...lines].join('\n');
    };

    // Reads context and returns the complete guidance block plus a report.
    const buildBlock = (ctx) => {
        const mode = ctx?.chat?.mode;
        const isEligibleMode =
            mode === undefined || mode === 'new' || mode === 'regenerate';
        const lastMessage = String(ctx?.chat?.last_user_message ?? '').trim();
        const messageCount = normalizeMessageCount(ctx?.chat?.message_count);
        const state = isObject(ctx?.state) ? ctx.state : null;

        const result = {
            text: '',
            fired: [],
            rolled: false,
            skipReason: '',
            mode: mode ?? '(unset)',
            messageCount,
            turnCount: null,
            tracking: state ? 'chat-state' : 'message-count',
            roll: null,
            lastUserPreview: lastMessage.replace(/\s+/g, ' ').slice(0, 80)
        };

        if (!CONFIG.ENABLED) {
            result.skipReason = 'disabled';
            return result;
        }

        if (!isEligibleMode) {
            result.skipReason = `mode:${String(mode)}`;
            return result;
        }

        if (!lastMessage) {
            result.skipReason = 'no-user-message';
            return result;
        }

        if (state) {
            const turns = normalizeMessageCount(state.turns) + 1;
            state.turns = turns;
            result.turnCount = turns;

            if (turns < normalizeMessageCount(CONFIG.MIN_TURNS)) {
                result.skipReason = 'min-turns';
                return result;
            }
        } else {
            result.turnCount = messageCount;

            if (messageCount < normalizeMessageCount(CONFIG.MIN_MESSAGE_COUNT)) {
                result.skipReason = 'min-messages';
                return result;
            }
        }

        const skip = sceneSkipReason(buildSceneText(ctx, lastMessage));
        if (skip) {
            result.skipReason = skip;
            return result;
        }

        const rawChance = Number(CONFIG.CHANCE);
        const chance = Number.isFinite(rawChance)
            ? Math.min(1, Math.max(0, rawChance))
            : 0;

        result.rolled = true;
        result.roll = randomUnit(ctx);

        if (result.roll >= chance) {
            return result;
        }

        const text = buildEncounterBlock();
        if (!text) {
            result.skipReason = 'empty-prompt';
            return result;
        }

        result.text = text;
        result.fired.push('BLESSING_ENCOUNTER');
        return result;
    };

    // ------------------------------------------------------------
    // 5. MAIN — safe context access and idempotent write-back
    // ------------------------------------------------------------

    const run = (ctx) => {
        if (!isObject(ctx)) {
            log('No usable context; exiting without changes.');
            return null;
        }

        if (!isObject(ctx.character)) ctx.character = {};
        if (!isObject(ctx.chat)) ctx.chat = {};

        const requestedTarget = CONFIG.TARGET_FIELD;
        const target = requestedTarget === 'personality' ? 'personality' : 'scenario';

        if (requestedTarget !== target) {
            log(`Unknown TARGET_FIELD "${String(requestedTarget)}"; using "scenario".`);
        }

        const beforeRaw = typeof ctx.character[target] === 'string'
            ? ctx.character[target]
            : '';

        const stripped = stripManagedBlock(beforeRaw);
        const base = stripped.text;
        const built = buildBlock(ctx);

        const nextValue = built.text
            ? (base ? `${base}\n\n` : '') + `${START}\n${built.text}\n${END}`
            : base;

        ctx.character[target] = nextValue;

        log('Run snapshot:', {
            target,
            mode: built.mode,
            tracking: built.tracking,
            messageCount: built.messageCount,
            turnCount: built.turnCount,
            rolled: built.rolled,
            roll: built.roll,
            skipReason: built.skipReason || '(none)',
            lastUserPreview: built.lastUserPreview || '(empty)'
        });
        log('Old managed blocks removed:', stripped.removed);
        log('Sections fired:', built.fired.length ? built.fired.join(', ') : '(none)');

        if (built.text) {
            log(`Injected block (${built.text.length} chars):\n${built.text}`);
        } else {
            log('No guidance produced; any old block was cleaned up.');
        }

        log('Target length:', {
            before: beforeRaw.length,
            after: ctx.character[target].length
        });

        return {
            target,
            removed: stripped.removed,
            fired: built.fired,
            block: built.text,
            beforeLength: beforeRaw.length,
            afterLength: ctx.character[target].length,
            rolled: built.rolled,
            roll: built.roll,
            skipReason: built.skipReason,
            mode: built.mode,
            tracking: built.tracking,
            messageCount: built.messageCount,
            turnCount: built.turnCount
        };
    };

    // Optional: lets the local Node test harness import the pieces above.
    // Janitor AI does not define `module`, so this does nothing there.
    const api = {
        CONFIG,
        START,
        END,
        normalizeMessageCount,
        getLastBotText,
        matchesAny,
        stripManagedBlock,
        randomUnit,
        buildSceneText,
        sceneSkipReason,
        buildEncounterBlock,
        buildBlock,
        run
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }

    // Auto-run in Janitor AI (and anywhere else that provides a global `context`).
    try {
        run(typeof context !== 'undefined' ? context : null);
    } catch (error) {
        logError('Unhandled script error:', error);
    }
})();
