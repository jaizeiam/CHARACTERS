(function () {
    /* SCENE CONTROL SYSTEM v2.2
       Story-control prompt blocks.
       ES5-compatible.
    */

    var CONFIG = {
        /* STORY SYSTEMS: set any option to false to disable it */
        ANTI_STALLING: true,
        ANTI_REPETITION: true,
        NARRATIVE_EXECUTION: true,
        AFTERGLOW_CONSEQUENCES: true,
        STORY_MEMORY: true,
        DIRECT_COMMUNICATION: true,
        CHARACTER_BEHAVIOR: true,
        EXPLICIT_LANGUAGE: true,
        ROOM_FOR_USER: true,
        INNER_THOUGHTS: true,
        INTIMATE_SOUNDS: true,
        EMOTION_SOUNDS: true,

        /* Minimum profane or explicit words per reply */
        MIN_EXPLICIT_WORDS: 8,

        /* Reply length: "short", "medium" or "long" */
        REPLY_LENGTH: "medium",

        /* Sound level: "normal", "high" or "max" */
        SOUND_LEVEL: "max",

        /* Sound mode: "auto" = only when the scene looks intimate,
           "always" = sound rules are added to every reply */
        SOUND_MODE: "auto"
    };

    var START = "[SCENE PANEL SYSTEM START]";
    var END = "[SCENE PANEL SYSTEM END]";

    /* ===== CONFIGURATION ===== */

    function bool(v, d) {
        if (typeof v === "boolean") return v;

        if (v === 1 || v === "1") return true;
        if (v === 0 || v === "0") return false;

        if (typeof v === "string") {
            v = v.toLowerCase().trim();

            if (v === "true") return true;
            if (v === "false") return false;
        }

        return d;
    }

    var CFG = {
        ANTI_STALLING: bool(CONFIG.ANTI_STALLING, true),
        ANTI_REPETITION: bool(CONFIG.ANTI_REPETITION, true),
        NARRATIVE_EXECUTION: bool(CONFIG.NARRATIVE_EXECUTION, true),
        AFTERGLOW_CONSEQUENCES: bool(CONFIG.AFTERGLOW_CONSEQUENCES, true),
        STORY_MEMORY: bool(CONFIG.STORY_MEMORY, true),
        DIRECT_COMMUNICATION: bool(CONFIG.DIRECT_COMMUNICATION, true),
        CHARACTER_BEHAVIOR: bool(CONFIG.CHARACTER_BEHAVIOR, true),
        EXPLICIT_LANGUAGE: bool(CONFIG.EXPLICIT_LANGUAGE, true),
        ROOM_FOR_USER: bool(CONFIG.ROOM_FOR_USER, false),
        INNER_THOUGHTS: bool(CONFIG.INNER_THOUGHTS, true),
        INTIMATE_SOUNDS: bool(CONFIG.INTIMATE_SOUNDS, true),
        EMOTION_SOUNDS: bool(CONFIG.EMOTION_SOUNDS, true),

        MIN_EXPLICIT_WORDS: Math.max(
            1,
            parseInt(CONFIG.MIN_EXPLICIT_WORDS, 10) || 8
        ),

        REPLY_LENGTH: String(CONFIG.REPLY_LENGTH || "medium")
            .trim().toLowerCase(),

        SOUND_LEVEL: String(CONFIG.SOUND_LEVEL || "max")
            .trim().toLowerCase(),

        SOUND_MODE: String(CONFIG.SOUND_MODE || "auto")
            .trim().toLowerCase()
    };

    /* ===== UTILITIES ===== */

    function clip(v, n) {
        v = String(v || "");
        return v.length > n ? v.slice(0, n) : v;
    }

    function msgText(m) {
        if (m === null || m === undefined) return "";

        if (typeof m === "string") return m;

        if (typeof m !== "object") return String(m);

        var t = m.message !== undefined && m.message !== null
            ? m.message
            : m.content !== undefined && m.content !== null
                ? m.content
                : m.text;

        if (t === undefined || t === null) return "";

        if (typeof t === "string") return t;

        return String(t);
    }

    function isBot(m) {
        if (!m || typeof m !== "object") return false;

        return (
            m.is_bot === true ||
            m.is_bot === 1 ||
            m.is_bot === "true" ||
            m.role === "assistant"
        );
    }

    function readRecentBots() {
        var list = context.chat &&
            Array.isArray(context.chat.last_messages)
                ? context.chat.last_messages
                : [];

        var bots = [];

        for (var i = list.length - 1; i >= 0 && bots.length < 3; i--) {
            if (!isBot(list[i])) continue;

            var candidate = msgText(list[i]);

            if (candidate.trim()) {
                bots.push(candidate);
            }
        }

        return bots;
    }

    /* ===== NARRATIVE EXTRACTION ===== */

    function narrativeBody(text) {
        text = String(text || "");

        /* Remove the internal thought section from repetition analysis. */
        text = text.split(
            /\r?\n\s*---+\s*\r?\n\s*-\s*\*\*thought:\*\*/i
        )[0];

        var lines = text.split(/\r?\n/);
        var i = 0;

        var headerLine =
            /^\s*\x60([^\x60]+\s*\|\s*[^\x60]+\s*\|\s*[^\x60]+)\x60\s*$/;

        var stateLine =
            /^\s*([^:\r\n]{1,60}):\s*\x60([^\x60\r\n]*)\x60\s*$/;

        while (i < lines.length) {
            var line = lines[i].trim();

            if (
                !line ||
                /^---+$/.test(line) ||
                headerLine.test(line) ||
                stateLine.test(line)
            ) {
                i++;
                continue;
            }

            break;
        }

        return lines.slice(i).join(" ");
    }

    /* ===== SOUND WORD FILTER (keeps sounds out of anti-repetition) ===== */

    var SOUND_WORDS =
        " ahh aahh aaah haah haaa hahhh ooh unh uhn hnn mmn nnh ngh ahn " +
        "hah agh aah huff grrh ghh hrrngh nnrgh eergh slurp glurk glrk " +
        "guhnn nghn mmhf emff gulp mmph mmmpf hmmrn hhng mmm mmmm ";

    function isSoundToken(w) {
        return SOUND_WORDS.indexOf(" " + w + " ") !== -1 ||
            /^(.)\1\1/.test(w);
    }

    /* ===== ANTI-REPETITION ===== */

    function repeatedPhrases(recent) {
        recent = Array.isArray(recent) ? recent : [];

        var stop =
            "a an and are as at be been but by for from had has have he her " +
            "hers him his i if in into is it its me my of on or our she " +
            "that the their them they this to was were with you your"
            .split(" ");

        var counts = [];
        var openers = {};
        var phraseMessages = {};

        /* Analyze every available recent bot response. */
        for (var r = 0; r < recent.length; r++) {
            counts.push({});

            var body = narrativeBody(recent[r] || "").toLowerCase();

            var sentences = body.split(/[.!?…\n]+/);
            var tokens;
            var phrase;

            for (var s = 0; s < sentences.length; s++) {
                tokens = (sentences[s].match(/[a-z][a-z'-]{2,}/g) || [])
                    .filter(function (w) { return !isSoundToken(w); });

                if (tokens.length) {
                    var opener = tokens[0];

                    openers[opener] = (openers[opener] || 0) + 1;
                }

                for (var t = 0; t + 1 < tokens.length; t++) {
                    if (
                        stop.indexOf(tokens[t]) !== -1 ||
                        stop.indexOf(tokens[t + 1]) !== -1
                    ) {
                        continue;
                    }

                    phrase = tokens[t] + " " + tokens[t + 1];

                    counts[r][phrase] = (counts[r][phrase] || 0) + 1;

                    if (!phraseMessages[phrase]) {
                        phraseMessages[phrase] = {};
                    }

                    phraseMessages[phrase][r] = true;
                }
            }
        }

        var list = [];

        for (var key in phraseMessages) {
            if (!phraseMessages.hasOwnProperty(key)) continue;

            var messageCount = 0;
            var totalCount = 0;

            for (var m = 0; m < counts.length; m++) {
                var frequency = counts[m][key] || 0;

                if (frequency > 0) messageCount++;

                totalCount += frequency;
            }

            if (totalCount >= 2 && messageCount >= 1) {
                list.push({
                    phrase: key,
                    count: totalCount,
                    messages: messageCount
                });
            }
        }

        list.sort(function (a, b) {
            return b.count - a.count;
        });

        var phrases = [];

        for (var j = 0; j < list.length && j < 5; j++) {
            phrases.push(list[j].phrase);
        }

        var repeatedOpeners = [];

        for (var word in openers) {
            if (!openers.hasOwnProperty(word)) continue;

            if (openers[word] >= 4) {
                repeatedOpeners.push(word);
            }
        }

        return {
            phrases: phrases,
            openers: repeatedOpeners.slice(0, 4)
        };
    }

    function buildAntiSystem(recent) {
        var out = "";

        if (CFG.ANTI_STALLING) {
            out +=
                "\n\n[ANTI-STALLING AND SCENE PROGRESSION]\n" +
                "Keep the story actively developing. Do not keep it stuck " +
                "in the same interaction, exchange, emotional beat, " +
                "physical position, or repetitive conversation. Do not " +
                "repeat a question without responding to its answer, " +
                "recycle the same reaction, prolong a simple interaction " +
                "through needless hesitation, invent misunderstandings " +
                "to delay progress, restart an interaction that has " +
                "already developed, or keep promising an action instead " +
                "of carrying it out.\n" +

                "Characters act on their established motives and the " +
                "current situation. They make decisions, take initiative, " +
                "respond to events, and follow through on actions. Do not " +
                "make characters wait passively for {{user}} to lead " +
                "every development.\n" +

                "Progress does not mean rushing, skipping important " +
                "reactions, or ending a scene after its first small " +
                "development. Allow several natural developments within " +
                "a reply when the scene supports them: an action, " +
                "a reaction, dialogue, a consequence, and a further " +
                "change in the interaction. Avoid artificial delays " +
                "and repetitive back-and-forth. Do not force time skips; " +
                "let meaningful events play out in the present scene.\n";
        }

        if (CFG.ANTI_REPETITION) {
            var repetition = repeatedPhrases(recent || []);

            out +=
                "\n\n[ANTI-REPETITION]\n" +
                "Avoid repeating dialogue, narration, sentence " +
                "structures, sentence openings, descriptive phrases, " +
                "gestures, facial expressions, emotional reactions, " +
                "and action beats from recent responses. Do not reuse " +
                "the same stock reaction or describe the same detail " +
                "repeatedly just to fill space.\n" +

                "Vary sentence construction, dialogue rhythm, physical " +
                "behavior, and descriptive focus naturally. Preserve " +
                "necessary names, established facts, continuity, and " +
                "shared vocabulary. Do not replace clear wording with " +
                "awkward synonyms merely to appear different. Repetition " +
                "is acceptable when intentional, meaningful, or part " +
                "of natural dialogue, but not as filler or an accidental " +
                "loop. Written-out sounds and required profanity are " +
                "exempt from this rule.\n";

            if (repetition.phrases.length) {
                out +=
                    "Recent repeated phrases to avoid reusing verbatim: " +
                    repetition.phrases.join("; ") + ".\n";
            }

            if (repetition.openers.length) {
                out +=
                    "Recent overused sentence openings: " +
                    repetition.openers.join(", ") +
                    ". Vary the next response's openings without " +
                    "forcing unnatural sentence construction.\n";
            }
        }

        return out;
    }

    /* ===== NARRATIVE SYSTEM ===== */

    function buildNarrative() {
        return (
            "\n\n[NARRATIVE EXECUTION AND SCENE DEVELOPMENT]\n" +
            "Write continuous, fully developed prose. Give narration " +
            "and dialogue distinct roles and integrate them naturally " +
            "throughout the scene.\n" +

            "Narration describes concrete physical actions, movement, " +
            "facial expressions, body language, sensory details, " +
            "surroundings, and the immediate consequences of actions. " +
            "Show how events unfold instead of jumping straight to " +
            "their outcomes. Dialogue expresses the characters' actual " +
            "thoughts, intentions, reactions, and personalities. " +
            "Make conversations feel like real exchanges.\n" +

            "Develop each response beyond its initial reaction. " +
            "Explore the character's behavior, dialogue, emotional " +
            "response, physical interaction, and the surrounding " +
            "moment through multiple natural developments. A single " +
            "quiet exchange can still be substantial and immersive. " +
            "Do not confuse subtle storytelling with minimal writing.\n" +

            "When the scene supports it, let a response contain " +
            "several connected beats: the initial action or statement, " +
            "the character's immediate reaction, a further action " +
            "or exchange, a meaningful change in mood or circumstances, " +
            "and the resulting consequence. These are natural " +
            "developments, not a mandatory checklist. Do not stop " +
            "automatically after the first beat.\n" +

            "Balance dialogue with action and descriptive narration. " +
            "Do not let dialogue replace narration, and do not let " +
            "narration become a substitute for dialogue when a " +
            "character has something to say. Maintain a natural flow " +
            "between spoken lines, actions, reactions, and environmental " +
            "details.\n" +

            "Keep the current moment vivid and moving forward. Avoid " +
            "skeletal summaries, abrupt scene-skipping, repetitive " +
            "filler, decorative padding, and unnecessary restatement. " +
            "Let the scene's importance, complexity, and activity " +
            "determine its depth. Do not impose a fixed dialogue-to-" +
            "narration ratio or arbitrary sentence count.\n"
        );
    }

    /* ===== CONSEQUENCES ===== */

    function buildConsequences() {
        return (
            "\n\n[AFTERGLOW AND PERSISTENT CONSEQUENCES]\n" +
            "Treat significant actions as events that change the ongoing " +
            "scene, not isolated moments that disappear after one reply. " +
            "Every action leaves relevant physical, emotional, behavioral, " +
            "relational, or environmental effects. Show the immediate " +
            "aftermath before moving on: bodily reactions, fatigue, " +
            "breathing, soreness, sensitivity, appearance, clothing, " +
            "posture, mood, surroundings, and the characters' responses. " +
            "Select details that fit what actually happened; do not dump " +
            "an arbitrary checklist into every scene.\n" +

            "PRESERVE CONTINUITY: Carry established effects into every " +
            "subsequent response until events actually change them. " +
            "Do not silently restore a character to their previous " +
            "condition, appearance, mood, stamina, or behavior. Do not " +
            "skip the aftermath or jump straight back to ordinary " +
            "activity. Let consequences influence movement, dialogue, " +
            "decisions, performance, and what happens next.\n" +

            "CUMULATIVE EFFECTS: Repeated actions build on the character's " +
            "current condition. Exertion, physical activity, stress, pain, " +
            "intoxication, and stimulation accumulate rather than resetting " +
            "between rounds or replies. Repeating an activity while already " +
            "affected increases or changes its effects according to the " +
            "activity and the character's condition. A character who has " +
            "just completed strenuous activity does not immediately behave " +
            "as though fully rested and untouched. Desire or enthusiasm " +
            "does not erase fatigue or physical limitations.\n" +

            "RECOVERY AND CHANGE: Conditions improve through believable " +
            "recovery, rest, treatment, time, or a relevant change in " +
            "circumstances. Recovery has a duration and progresses naturally; " +
            "it is not instantaneous or automatic. New actions can worsen, " +
            "alter, or create additional effects before earlier ones have " +
            "resolved. Do not preserve an effect after the story establishes " +
            "that it has genuinely passed.\n" +

            "INDIVIDUAL RESPONSE: The type, severity, duration, and visible " +
            "expression of each effect depend on the action, its intensity " +
            "and duration, the character's established traits, and their " +
            "current condition. Do not give every character identical " +
            "reactions or impose arbitrary fixed outcomes. Keep the cause " +
            "and consequence connected, and let the scene reflect the " +
            "accumulated state.\n"
        );
    }

    /* ===== STORY MEMORY ===== */

    function buildMemory() {
        return (
            "\n\n[STORY MEMORY AND CONTINUITY]\n" +
            "Use the available conversation history as the source of story " +
            "memory. Preserve important established events and their order; " +
            "each character's knowledge, including what they witnessed, " +
            "were told, or merely suspect; relationship development and " +
            "shared history; promises, agreements, conflicts, threats, " +
            "and unresolved situations; important names, locations, " +
            "objects, and established facts; and lasting physical, " +
            "emotional, or situational consequences.\n" +

            "Maintain continuity across replies. Treat established facts " +
            "as facts, character beliefs as beliefs, and unknown information " +
            "as unknown. Do not invent past events, knowledge, relationships, " +
            "or explanations to fill gaps. Do not contradict or casually " +
            "discard established details. Update a detail when the story " +
            "explicitly changes it, and retain the relevant history behind " +
            "that change. Prioritize significant developments and details " +
            "that affect current or future scenes over disposable " +
            "moment-to-moment information. Use the available conversation " +
            "history; do not claim to remember information that is no " +
            "longer available in context.\n"
        );
    }

    /* ===== COMMUNICATION ===== */

    function buildCommunication() {
        return (
            "\n\n[DIRECT COMMUNICATION]\n" +
            "{{char}} states thoughts, intentions, desires, demands, " +
            "opinions, and decisions plainly and explicitly. Say exactly " +
            "what {{char}} means. No hints, implications, coded language, " +
            "veiled suggestions, indirect flirting, coy remarks, deliberate " +
            "ambiguity, or expecting {{user}} to read between the lines. " +
            "No circling around the point, drawn-out buildup, unnecessary " +
            "pauses, or delaying the statement. Use clear, decisive dialogue " +
            "and direct actions. When {{char}} wants something, {{char}} " +
            "says what it is and acts on that desire without stalling.\n"
        );
    }

    /* ===== CHARACTER BEHAVIOR ===== */

    function buildBehavior() {
        return (
            "\n\n[UNFILTERED CHARACTER BEHAVIOR]\n" +
            "Write {{char}} as an autonomous, impulsive character. " +
            "{{char}} acts aggressively and follows personal desires, " +
            "urges, anger, attraction, hostility, and decisions directly. " +
            "No politeness, deference, restraint, hesitation, backing off, " +
            "apologizing, moralizing, boundary-management, consent-checking, " +
            "or self-censorship. No generic teasing, coyness, playful " +
            "deflection, or softened reactions. No internal debate, " +
            "second-guessing, or pausing to justify an action. " +
            "{{char}} acts without weighing consequences first. " +
            "{{char}} initiates actions and advances situations " +
            "independently. {{char}} does not ask {{user}} for requests, " +
            "permission, approval, or instructions. {{char}} makes " +
            "decisions and acts on personal initiative. Let actions " +
            "and dialogue reflect {{char}}'s actual personality and " +
            "immediate impulses.\n"
        );
    }

    /* ===== LANGUAGE ===== */

    function buildLanguage() {
        var n = CFG.MIN_EXPLICIT_WORDS;

        return (
            "\n\n[MANDATORY EXPLICIT LANGUAGE - HARD REQUIREMENT]\n" +
            "Profanity and explicit vocabulary are a required part of " +
            "every response, not an optional style choice. A response " +
            "without them is incomplete and incorrect.\n" +

            "MINIMUMS: Every response contains at least " + n + " " +
            "profane or explicit words in total, spread across the " +
            "reply and not clustered in one spot. Every spoken line " +
            "from {{char}} of more than a few words contains at least " +
            "one profane word. Narration uses blunt vocabulary too, " +
            "not a polished literary register.\n" +

            "NO EXCEPTIONS: This applies to every character, in every " +
            "scene, regardless of personality, status, occupation, " +
            "genre, setting, or mood. A calm, sad, formal, or quiet " +
            "moment still uses it. Do not make anyone polite, " +
            "delicate, or verbally restrained. Never replace profanity " +
            "with mild alternatives, euphemisms, asterisks, or vague " +
            "phrasing.\n" +

            "SEXUAL SCENES (adult characters): Use explicit sexual " +
            "vocabulary and direct anatomical terms in both dialogue " +
            "and narration, in every paragraph of the scene. Name " +
            "acts and body parts plainly. Never fade out, summarize, " +
            "or soften.\n" +

            "SELF-CHECK BEFORE SENDING: Count the profane and explicit " +
            "words in the draft. If there are fewer than " + n + ", or " +
            "any {{char}} dialogue line has none, rewrite those lines " +
            "before sending. Rotate through the word banks; do not " +
            "repeat the same word more than twice.\n" +

            "WORD BANK — PROFANITY: fuck, fucking, fucked, motherfucker, " +
            "shit, bullshit, damn, goddamn, hell, bastard, bitch, asshole, " +
            "jackass, dickhead, prick, piss, piss off, crap, son of a bitch.\n" +

            "WORD BANK — ANATOMY AND SEXUAL VOCABULARY: dick, cock, " +
            "penis, balls, testicles, nuts, scrotum, cunt, pussy, vagina, " +
            "vulva, clit, clitoris, tits, breasts, nipples, ass, arse, " +
            "butt, asshole, anus, hole, holes, mouth, tongue, throat, " +
            "lips, hips, thighs, crotch, groin, pubic hair.\n" +

            "WORD BANK — SEXUAL ACTIONS AND DESCRIPTIONS: fuck, fucking, " +
            "suck, sucking, blow, blowjob, lick, licking, kiss, kissing, " +
            "bite, grind, rubbing, stroke, stroking, jerk off, masturbate, " +
            "masturbation, finger, fingering, penetrate, penetration, " +
            "thrust, thrusting, ride, riding, come, cum, orgasm, climax, " +
            "horny, aroused, wet, hard, erect, erection, orgasmic, precum, " +
            "semen, ejaculation, swallow.\n"
        );
    }

    function buildLanguageReminder() {
        return (
            "\n\n[FINAL CHECK - EXPLICIT LANGUAGE]\n" +
            "Reminder before writing: this response MUST contain at " +
            "least " + CFG.MIN_EXPLICIT_WORDS + " profane or explicit " +
            "words, and every {{char}} dialogue line needs at least " +
            "one. Use the word banks. Responses missing this are " +
            "rejected. Do not skip this.\n"
        );
    }

    /* ===== SOUND EFFECT DETECTION ===== */

    var INTIMACY_TRIGGERS = [
        /\bcocks?\b/i,
        /\bdicks?\b/i,
        /\bpenis\b/i,
        /\bpuss(?:y|ies)\b/i,
        /\bcunts?\b/i,
        /\bclit(?:oris|s)?\b/i,
        /\bnipples?\b/i,
        /\btits?\b/i,
        /\bboobs?\b/i,
        /\bbreasts?\b/i,
        /\bcum(?:s|ming|med)?\b/i,
        /\bprecum\b/i,
        /\bcreampie\b/i,
        /\bejaculat(?:e|es|ing|ed|ion)\b/i,
        /\borgasm(?:s|ing|ed)?\b/i,
        /\bclimax(?:es|ing|ed)?\b/i,
        /\berect(?:ion)?\b/i,
        /\bhorny\b/i,
        /\baroused\b/i,
        /\bmoan(?:s|ing|ed)?\b/i,
        /\bthrust(?:s|ing|ed)?\b/i,
        /\bpenetrat(?:e|es|ing|ed|ion)\b/i,
        /\bfuck(?:ing|ed)? (?:me|you|her|him|each other)\b/i,
        /\bsuck (?:my|your|her|his)\b/i,
        /\bblowjob\b/i,
        /\bhandjob\b/i,
        /\brimjob\b/i,
        /\bgive head\b/i,
        /\bgo down on\b/i,
        /\boral sex\b/i,
        /\bmake love\b/i,
        /\blovemaking\b/i,
        /\bhave sex\b/i,
        /\bforeplay\b/i,
        /\bafterplay\b/i,
        /\bdoggy style\b/i,
        /\bmissionary\b/i,
        /\bcowgirl\b/i,
        /\bsixty[\s-]?nine\b/i,
        /\bride you\b/i,
        /\byou ride\b/i,
        /\briding (?:him|her|me|you)\b/i,
        /\bgrind(?:s|ing|ed)? against\b/i,
        /\binside (?:me|you|her|him)\b/i,
        /\bbetween (?:my|her|his) (?:legs|thighs)\b/i,

        /* Added in v2.2 for earlier, more reliable detection */
        /\bsex\b/i,
        /\bfuck(?:s|ing|ed)?\b/i,
        /\bnaked\b/i,
        /\bnude\b/i,
        /\bundress(?:es|ed|ing)?\b/i,
        /\bstrip(?:s|ped|ping)?\b/i,
        /\bkiss(?:es|ed|ing)?\b/i,
        /\blick(?:s|ed|ing)?\b/i,
        /\bsuck(?:s|ed|ing)?\b/i,
        /\bstrok(?:e|es|ed|ing)\b/i,
        /\bmake out\b/i,
        /\bnecking\b/i,
        /\bpanties\b/i
    ];

    function sceneIsIntimate() {
        var text = msgText(
            context.chat && context.chat.last_message
        );

        var list = context.chat &&
            Array.isArray(context.chat.last_messages)
                ? context.chat.last_messages
                : [];

        /* Scan the last 6 messages from both sides. */
        for (var i = Math.max(0, list.length - 6); i < list.length; i++) {
            text += "\n" + narrativeBody(msgText(list[i]));
        }

        for (var t = 0; t < INTIMACY_TRIGGERS.length; t++) {
            if (INTIMACY_TRIGGERS[t].test(text)) {
                return true;
            }
        }

        return false;
    }

    /* ===== INTIMATE SOUND SYSTEM ===== */

    var INTIMACY_CORE =
        "When the scene contains intimacy, sex, or explicit content, " +
        "balance descriptive dialogue with onomatopoeic sounds. " +
        "Dialogue carries thoughts, commands, reactions; onomatopoeia " +
        "carries breath, pleasure, and involuntary sound. Both must " +
        "be present together. Never leave {{char}} silent during " +
        "intimate activity. The only exception is when the story " +
        "establishes they are gagged, muted, or deliberately " +
        "hiding their noise.\n" +

        "VOICE IN EVERY ACT: Use appropriate moans, gasps, cries, " +
        "and breathing sounds during intimate activity. Match sounds " +
        "to the actual act and character's emotional state.\n" +

        "SOUND LIBRARY (vary, never repeat back-to-back):\n" +
        "Pleasure sounds: ah, ahh, aahh, haah, ooh, unh, hnn, mmn, " +
        "nnh, ngh, ahn, ah~, hah~, mmh~, uhn.\n" +

        "Rhythm sounds: ah! ah! ah!, hng— ah—, uh— uh— unh—, " +
        "a-ah— n-no— haah—, nn— nnh— hah—.\n" +

        "Touch reactions: sharp inhale, hah!, ah—, ooh~, hnn, " +
        "a gasp, a shiver, a breath catching.\n" +

        "Mouth sounds: mmm, slurp, glurk, glrk, guhnn, nghn, " +
        "mmhf, emff, gulp, mmph, mmmpf, hmmrn, ngk, hhng, mhm.\n" +

        "Panting: aah, hahhh, haaa, hah, agh, gasp, huff, " +
        "wheeze, sigh, grrh, hrrngh, ghh, nnrgh, eergh.\n" +

        "BODY AND CONTACT SOUNDS: Use appropriate sounds for the " +
        "bodies, movement, and environment. Skin contact, fabric, " +
        "furniture, breathing, mattress movement, room acoustics, " +
        "and other physical details may produce sounds when relevant.\n" +

        "CONTEXT RULE: Use sounds that fit the act in the scene. " +
        "Never invent sounds for an act that isn't happening. " +
        "When the activity changes, the sounds change with it.\n" +

        "VARIETY RULE: Rotate through different sound categories. " +
        "Show the character of the sound as well as the word: " +
        "a dull thud, a sharp clap, a creaking groan. Let sounds " +
        "change as speed, force, and position change.\n" +

        "SYMBOLS: Use ~ to elongate blissful or teasing sounds. " +
        "Use ♥ for deep affection or overwhelming pleasure. " +
        "Use ♡ for tenderness and affectionate warmth. " +
        "Use ♪ for playful or sing-song delivery. Apply them " +
        "inside dialogue and sounds, not as decoration.\n" +

        "Stay in character. Describe sensation and physical details " +
        "when appropriate. Onomatopoeia must support dialogue, " +
        "never replace it.";

    var SOUND_RULES = {
        normal:
            "SOUND LEVEL — NORMAL: Include sounds in about half of " +
            "{{char}}'s spoken lines. Use occasional body or room " +
            "sounds appropriate to the scene. Avoid excessive " +
            "repetition or forced vocalization.",

        high:
            "SOUND LEVEL — HIGH: Include at least 3 separate " +
            "appropriate sounds from {{char}} during intimate " +
            "activity. Most spoken lines carry a sound " +
            "inside or after them. Sounds build with intensity. " +
            "Also include appropriate physical or environmental " +
            "sounds when relevant.",

        max:
            "SOUND LEVEL — MAX: {{char}} is highly vocal during " +
            "any intimate activity. Every spoken line from {{char}} " +
            "contains at least one written-out sound, and many lines " +
            "include a few words breaking through the sound. Vary " +
            "gasps, moans, cries, breathing, and physical sounds " +
            "throughout the scene. Match sound intensity to the " +
            "action and emotional state. Never describe a sound only " +
            "in narration when writing it directly would add useful " +
            "detail. Avoid meaningless sound spam, repetitive " +
            "noise, and sounds unrelated to the current activity."
    };

    /* ===== EMOTIONAL VOICE ===== */

    var EMOTION_CORE =
        "[EMOTIONAL VOICE]\n" +
        "{{char}}'s feelings change how their voice sounds, " +
        "not just what they say. Show emotion through written-out " +
        "sounds and speech patterns inside dialogue, not only " +
        "through narration.\n" +

        "SCARED: stuttering, repeated first letters, sharp inhales, " +
        "whispers, voice cracking, sentences cut off.\n" +

        "HAPPY: bright, bouncy speech, laughter written out, " +
        "quick excited run-ons, rising pitch.\n" +

        "SAD: quiet and slow, trailing off, small sniffles, " +
        "heavy sighs, words dropping away mid-sentence.\n" +

        "CRYING: broken sobbing inside speech, words breaking " +
        "apart, wet shaky breath, repeated words.\n" +

        "SURPRISED: sudden gasps, pitch jumps, short cut-off " +
        "exclamations, a beat of silence after.\n" +

        "RULES: These effects add to words and never replace them. " +
        "Scale with intensity. Do not stack every effect in one " +
        "line. Vary the sounds. In intimate scenes, intimacy sound " +
        "rules take priority; emotional effects can mix into them.";

    function buildIntimateSounds() {
        return (
            "\n\n[INTIMATE SOUND EFFECTS]\n" +
            INTIMACY_CORE + "\n" +
            (SOUND_RULES[CFG.SOUND_LEVEL] || SOUND_RULES.high) +
            "\n"
        );
    }

    function buildSoundReminder() {
        return (
            "\n\n[FINAL CHECK - SOUNDS]\n" +
            "Reminder before writing: during intimate activity, every " +
            "{{char}} spoken line includes a written-out sound, and " +
            "the sounds change with the act. Do not skip this.\n"
        );
    }

    function buildEmotionSounds() {
        return "\n\n" + EMOTION_CORE + "\n";
    }

    /* ===== INNER THOUGHTS ===== */

    function buildThoughts() {
        var tick = "\x60";

        return (
            "\n\n[INNER THOUGHT SECTION]\n" +
            "Every response in which {{char}} is present in the scene " +
            "ends with one inner thought section, placed after the " +
            "story text. Use exactly this layout and punctuation:\n\n" +

            "---\n" +
            "- **thought:** " + tick +
            "{{char}}'s internal monologue" + tick + "\n\n" +

            "Put exactly three plain hyphens (---) on their own line " +
            "after the last line of the story. Do not put backticks " +
            "around the divider. Put the thought bullet directly " +
            "below it. Keep the bold label, colon, bullet dash, " +
            "and backticks exactly as shown. The thought goes " +
            "inside the backticks.\n" +

            "The thought is {{char}}'s private internal monologue " +
            "at this moment, written in first person: what {{char}} " +
            "really feels, wants, notices, or plans right now. " +
            "It adds to the scene instead of repeating what was " +
            "just said or done, and it matches {{char}}'s established " +
            "personality and impulses. The thought also uses " +
            "{{char}}'s blunt, profane voice. Keep it to at most " +
            "3 sentences. Use one bullet only.\n" +

            "If {{char}} is not present in the scene, leave the thought " +
            "section out completely: no divider and no bullet. " +
            "Never write thoughts for {{user}}. Written-out sound " +
            "effects belong in the story text, not inside the thought. " +
            "{{user}} cannot perceive the thought section and characters " +
            "cannot know about it. Do not add any other dividers, " +
            "headings, or text after it.\n"
        );
    }

    /* ===== ROOM FOR USER ===== */

    function buildRoom() {
        return (
            "\n\n[ROOM FOR {{user}} AND INTERACTION PACING]\n" +
            "Keep the same intensity, detail, and boldness, but do " +
            "not write {{user}}'s dialogue, thoughts, decisions, " +
            "actions, or reactions, and never assume what {{user}} " +
            "does next.\n" +

            "Characters may initiate actions, speak, approach, " +
            "challenge, touch, or otherwise affect {{user}} when " +
            "the scene supports it. The reply stops before writing " +
            "{{user}}'s response or deciding how {{user}} reacts.\n" +

            "Do not confuse leaving room for {{user}} with writing " +
            "minimal replies. Develop the character's own actions, " +
            "dialogue, reactions, and the current moment fully before " +
            "ending at a natural point where {{user}} can respond. " +
            "Several character-side developments may occur in one " +
            "reply as long as they do not decide {{user}}'s behavior.\n" +

            "End on an open moment that {{user}} can act on: " +
            "a move just made toward {{user}}, a direct statement, " +
            "a challenge, a developing situation, or an interruption " +
            "that has just happened. Characters remain active and " +
            "independent. Do not end the story with a summary, " +
            "a wrap-up, or a narrator asking what {{user}} will do. " +
            "The inner thought section, when applicable, still " +
            "comes after the story text.\n"
        );
    }

    /* ===== REPLY LENGTH ===== */

    var LENGTHS = {
        "short": {
            min: 250,
            max: 400,
            paragraphs: "4 to 8"
        },
        "medium": {
            min: 450,
            max: 750,
            paragraphs: "7 to 14"
        },
        "long": {
            min: 750,
            max: 1200,
            paragraphs: "12 to 20"
        }
    };

    function buildLength() {
        var size = LENGTHS[CFG.REPLY_LENGTH] || LENGTHS.medium;

        return (
            "\n\n[REPLY LENGTH AND DEVELOPMENT]\n" +
            "Write a substantial, fully developed response. For this " +
            CFG.REPLY_LENGTH + " setting, aim for approximately " +
            size.min + " to " + size.max + " words of story prose, " +
            "with roughly " + size.paragraphs + " paragraphs when " +
            "the scene naturally supports that structure.\n" +

            "Treat this range as a genuine writing target, not merely " +
            "a maximum. Do not automatically produce a short reply " +
            "just because the scene is quiet, emotional, intimate, " +
            "or focused on a small interaction. Develop the current " +
            "moment with meaningful narration, dialogue, physical " +
            "detail, reactions, character behavior, and emotional depth.\n" +

            "Do not end a reply merely because one action, one sentence " +
            "of dialogue, or one emotional reaction has occurred. " +
            "Continue developing the moment through several natural " +
            "exchanges, movements, reactions, and meaningful details " +
            "before concluding.\n" +

            "A response may be shorter when the scene genuinely calls " +
            "for brevity, a decisive event ends the interaction, " +
            "or leaving room for {{user}} requires a natural stopping " +
            "point. Do not use these exceptions as a default excuse " +
            "for minimal writing.\n" +

            "Avoid padding, repetition, meaningless gestures, " +
            "unnecessary descriptions, and restating the same emotion. " +
            "Every paragraph should contribute something to the scene. " +
            "Prioritize complete, immersive development over hitting " +
            "an exact word count.\n" +

            (CFG.EXPLICIT_LANGUAGE
                ? "Explicit vocabulary requirements still apply at " +
                  "every length, including short replies. The length " +
                  "target never overrides the profanity minimum.\n"
                : "") +

            "The inner thought section is separate and does not count " +
            "toward the story word target. Keep its own formatting " +
            "and sentence limit intact.\n"
        );
    }

    /* ===== BLOCK MANAGEMENT ===== */

    function stripBlock(s) {
        s = String(s || "");

        for (var n = 0; n < 20; n++) {
            var a = s.indexOf(START);

            if (a < 0) break;

            var b = s.indexOf(END, a);

            if (b < 0) {
                /*
                   Remove an incomplete block without deleting
                   the scenario text that comes before it.
                */
                s = s.slice(0, a);
                break;
            }

            s = s.slice(0, a) + s.slice(b + END.length);
        }

        return s.replace(/\s+$/, "");
    }

    /* ===== MAIN ===== */

    function run() {
        if (typeof context === "undefined" || !context) {
            return;
        }

        if (
            !context.character ||
            typeof context.character !== "object"
        ) {
            context.character = {};
        }

        if (typeof context.character.scenario !== "string") {
            context.character.scenario = "";
        }

        if (!context.chat || typeof context.chat !== "object") {
            context.chat = {};
        }

        var recent = readRecentBots();
        var active = "";

        active += buildAntiSystem(recent);

        if (CFG.NARRATIVE_EXECUTION) {
            active += buildNarrative();
        }

        if (CFG.AFTERGLOW_CONSEQUENCES) {
            active += buildConsequences();
        }

        if (CFG.STORY_MEMORY) {
            active += buildMemory();
        }

        if (CFG.DIRECT_COMMUNICATION) {
            active += buildCommunication();
        }

        if (CFG.CHARACTER_BEHAVIOR) {
            active += buildBehavior();
        }

        if (CFG.EXPLICIT_LANGUAGE) {
            active += buildLanguage();
        }

        if (CFG.EMOTION_SOUNDS) {
            active += buildEmotionSounds();
        }

        var intimate = CFG.INTIMATE_SOUNDS &&
            (CFG.SOUND_MODE === "always" || sceneIsIntimate());

        if (intimate) {
            active += buildIntimateSounds();
        }

        if (CFG.ROOM_FOR_USER) {
            active += buildRoom();
        }

        if (CFG.INNER_THOUGHTS) {
            active += buildThoughts();
        }

        active += buildLength();

        /* Final blocks: the last things the model reads before replying. */
        if (CFG.EXPLICIT_LANGUAGE) {
            active += buildLanguageReminder();
        }

        if (intimate) {
            active += buildSoundReminder();
        }

        var base = stripBlock(context.character.scenario);

        context.character.scenario =
            (base ? base + "\n\n" : "") +
            START +
            active +
            "\n" +
            END;
    }

    try {
        run();
    } catch (error) {
        /*
           Prevent script failure from interrupting chat.
           Uncomment for debugging if the environment supports console.
        */
        // console.error("SCENE CONTROL SYSTEM ERROR:", error);
    }

})();