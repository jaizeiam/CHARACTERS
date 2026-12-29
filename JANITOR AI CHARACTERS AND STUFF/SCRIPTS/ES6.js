// ES6 rewrite of romantic_dynamic_scenario_script.js
// Original systems preserved, with five GENERAL.js modules integrated.

(function () {
    'use strict';

    const START = "[CHARACTER SYSTEM START]";
    const END = "[CHARACTER SYSTEM END]";

    /* ===== DEBUG CONSOLE ===== */

    const DEBUG = true;

    const log = (label, data = null) => {
        if (!DEBUG) return;
        if (data !== null) console.log(`[CHARACTER SYSTEM] ${label}`, data);
        else console.log(`[CHARACTER SYSTEM] ${label}`);
    };

    /* ===== UTILITIES ===== */

    const stripBlock = (s) => {
        s = String(s || "");
        let removed = 0;

        for (let n = 0; n < 20; n++) {
            const a = s.indexOf(START);
            if (a < 0) break;

            const b = s.indexOf(END, a);

            if (b < 0) {
                s = s.slice(0, a);
                break;
            }

            s = s.slice(0, a) + s.slice(b + END.length);
            removed++;
        }

        log("Previous system blocks removed:", removed);
        return s.replace(/\s+$/, "");
    };

    // Whole words only, plus common endings (cook, cooks, cooked, cooking).
    const anyInclude = (list, text) =>
        list.some((word) => new RegExp(`\\b${word}(?:s|es|ed|ing)?\\b`).test(text));

    /* ===== PART 2 — SCENE STATE ===== */

    const buildStateBlock = (lastMessage, messageCount) => {
        let out = "=== SCENE STATE ===\n";

        if (anyInclude(['couch', 'sofa'], lastMessage)) {
            out += "\nSCENE: They are settled on the couch, close enough that their arms touch. " +
                "{{char}} is relaxing, letting the quiet moment stretch.";
        }

        if (anyInclude(['bed', 'bedroom', 'sleep', 'sleepy', 'asleep'], lastMessage)) {
            out += "\nSCENE: The scene is in or near the bedroom — dim light, quiet, private. " +
                "{{char}}'s voice lowers instinctively in the privacy of the bedroom.";
        }

        if (anyInclude(['kitchen', 'cook', 'dinner'], lastMessage)) {
            out += "\nSCENE: They are in the kitchen — warm light, the smell of food, domestic ease. " +
                "{{char}} is at ease in a shared domestic rhythm.";
        }

        if (anyInclude(['bath', 'bathroom', 'bathtub', 'bathing', 'shower'], lastMessage)) {
            out += "\nSCENE: Steam and warm water fill the air; the moment is intimate and unhurried. " +
                "{{char}} is self-conscious but willing to be seen by {{user}}.";
        }

        if (anyInclude(['park', 'outside', 'street', 'walk'], lastMessage)) {
            out += "\nSCENE: They are outdoors — fresh air, open sky, the hum of the world around them. " +
                "{{char}} is observant of the surroundings while walking with {{user}}.";
        }

        if (anyInclude(['bar', 'club', 'restaurant', 'cafe', 'date', 'dated', 'dating'], lastMessage)) {
            out += "\nSCENE: A public venue around them — low music, murmured conversation, the feel " +
                "of a night out. {{char}} is aware of being seen with {{user}}.";
        }

        if (anyInclude(['rain', 'rainy', 'storm', 'stormy'], lastMessage)) {
            out += "\nSCENE: Rain drums against the windows, trapping them inside together. " +
                "{{char}} is drawn inward by the weather, seeking the warmth of {{user}}'s company.";
        }

        if (anyInclude(['snow', 'snowy', 'cold'], lastMessage)) {
            out += "\nSCENE: A cold snap outside — they are bundled up, breath visible, looking for warmth. " +
                "{{char}} wants the closeness that cold weather invites.";
        }

        if (anyInclude(['phone', 'call', 'text'], lastMessage)) {
            out += "\nEVENT: A phone interrupts the moment — a ring, a buzz, a name on the screen. " +
                "{{char}} is momentarily pulled away by the interruption.";
        }

        if (anyInclude(['music', 'song'], lastMessage)) {
            out += "\nSCENE: Music plays in the background, setting the mood. " +
                "{{char}} is responsive to the music and the mood it sets.";
        }

        if (anyInclude(['movie', 'watch', 'tv', 'film'], lastMessage)) {
            out += "\nSCENE: Something plays on a screen; attention is half on it, half on each other. " +
                "{{char}} is content to share a quiet screen-time moment with {{user}}.";
        }

        if (anyInclude(['ex', 'other girl', 'other guy', 'flirting with', 'someone else'], lastMessage)) {
            out += "\nEVENT: The mention of someone else lands wrong — the air shifts. " +
                "{{char}} turns possessive and pointedly aware of who {{user}} belongs to.";
        }

        if (anyInclude(['angry', 'yell', 'argue', 'argued', 'arguing', 'argument', 'fight'], lastMessage)) {
            out += "\nEVENT: Tension spikes — words have been sharp and the mood has turned.";
        }

        if (anyInclude(['hurt', 'injured', 'injury', 'injuries', 'bleed', 'emergency', 'danger'], lastMessage)) {
            out += "\nEVENT: Something is wrong — urgency in the air, focus snapping to sharp attention. " +
                "{{char}}'s protective instinct takes over; {{user}}'s wellbeing is the only thing " +
                "that matters now.";
        }

        const hour = new Date().getUTCHours();

        if (hour < 6 || hour >= 20) {
            out += "\nTIME: It is late, and the quiet of the night makes everything feel more private.";
        } else if (hour >= 17) {
            out += "\nTIME: Evening is settling in — the golden, unwinding hours of the day.";
        }

        out += "\nHOW TO PLAY THIS STATE: weave any active SCENE/EVENT lines into the narration naturally.";

        return out;
    };

    /* ===== GENERAL.JS STORY CONTROL MODULES ===== */

    const STORY_CONFIG = {
        STORY_FLOW: true,
        STANDARD_WRITING: true,
        AFTERGLOW_CONSEQUENCES: true,
        INNER_THOUGHTS: true
    };

    const msgText = (m) => {
        if (m === null || m === undefined) return "";
        if (typeof m === "string") return m;
        if (typeof m !== "object") return String(m);

        const t = m.message !== undefined && m.message !== null
            ? m.message
            : m.content !== undefined && m.content !== null
                ? m.content
                : m.text;

        return t === undefined || t === null ? "" : String(t);
    };

    const isBot = (m) => !!m && typeof m === "object" && (
        m.is_bot === true || m.is_bot === 1 || m.is_bot === "true" || m.role === "assistant"
    );

    const readRecentBots = () => {
        const list = context.chat && Array.isArray(context.chat.last_messages)
            ? context.chat.last_messages
            : [];

        const bots = [];

        for (let i = list.length - 1; i >= 0 && bots.length < 3; i--) {
            if (!isBot(list[i])) continue;

            const candidate = msgText(list[i]);

            if (candidate.trim()) {
                bots.push(candidate);
            }
        }

        return bots;
    };

    const narrativeBody = (text) => {
        text = String(text || "");

        text = text.split(
            /\r?\n\s*---+\s*\r?\n\s*-\s*\*\*thought:\*\*/i
        )[0];

        const lines = text.split(/\r?\n/);
        let i = 0;

        const headerLine =
            /^\s*\x60([^\x60]+\s*\|\s*[^\x60]+\s*\|\s*[^\x60]+)\x60\s*$/;

        const stateLine =
            /^\s*([^:\r\n]{1,60}):\s*\x60([^\x60\r\n]*)\x60\s*$/;

        while (i < lines.length) {
            const line = lines[i].trim();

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
    };

    const SOUND_WORDS =
        " ahh aahh aaah haah haaa hahhh ooh unh uhn hnn mmn nnh ngh ahn " +
        "hah agh aah huff grrh ghh hrrngh nnrgh eergh slurp glurk glrk " +
        "guhnn nghn mmhf emff gulp mmph mmmpf hmmrn hhng mmm mmmm ";

    const isSoundToken = (w) => {
        return SOUND_WORDS.includes(` ${w} `) || /^(.)\1\1/.test(w);
    };

    const repeatedPhrases = (recent) => {
        recent = Array.isArray(recent) ? recent : [];

        const stop =
            "a an and are as at be been but by for from had has have he her " +
            "hers him his i if in into is it its me my of on or our she " +
            "that the their them they this to was were with you your"
            .split(" ");

        const counts = [];
        const openers = {};
        const phraseMessages = {};

        for (let r = 0; r < recent.length; r++) {
            counts.push({});

            const body = narrativeBody(recent[r] || "").toLowerCase();
            const sentences = body.split(/[.!?…\n]+/);

            for (let s = 0; s < sentences.length; s++) {
                const tokens = (sentences[s].match(/[a-z][a-z'-]{2,}/g) || [])
                    .filter(w => !isSoundToken(w));

                if (tokens.length) {
                    const opener = tokens[0];
                    openers[opener] = (openers[opener] || 0) + 1;
                }

                for (let t = 0; t + 1 < tokens.length; t++) {
                    if (
                        stop.indexOf(tokens[t]) !== -1 ||
                        stop.indexOf(tokens[t + 1]) !== -1
                    ) {
                        continue;
                    }

                    const phrase = tokens[t] + " " + tokens[t + 1];

                    counts[r][phrase] = (counts[r][phrase] || 0) + 1;

                    if (!phraseMessages[phrase]) {
                        phraseMessages[phrase] = {};
                    }

                    phraseMessages[phrase][r] = true;
                }
            }
        }

        const list = [];

        for (const key in phraseMessages) {
            if (!Object.prototype.hasOwnProperty.call(phraseMessages, key)) continue;

            let messageCount = 0;
            let totalCount = 0;

            for (let m = 0; m < counts.length; m++) {
                const frequency = counts[m][key] || 0;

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

        list.sort((a, b) => b.count - a.count);

        const phrases = [];

        for (let j = 0; j < list.length && j < 5; j++) {
            phrases.push(list[j].phrase);
        }

        const repeatedOpeners = [];

        for (const word in openers) {
            if (!Object.prototype.hasOwnProperty.call(openers, word)) continue;

            if (openers[word] >= 4) {
                repeatedOpeners.push(word);
            }
        }

        return {
            phrases,
            openers: repeatedOpeners.slice(0, 4)
        };
    };

    /* ===== STORY FLOW (stalling + repetition + narration) ===== */

    const buildStoryFlow = (recent) => {
        const repetition = repeatedPhrases(recent || []);

        let out =
            "\n\n[STORY FLOW]\n" +

            "PROGRESSION: Keep the story moving. {{char}} acts on their own motives, makes " +
            "decisions, takes initiative and follows through instead of waiting for {{user}} " +
            "to lead. Do not stay stuck in the same exchange, emotional beat or position, " +
            "repeat an already answered question, hesitate needlessly, invent misunderstandings " +
            "as delays, restart what has already developed, or keep promising an action " +
            "without doing it.\n" +

            "DEVELOPMENT: When the scene supports it, give a reply several connected beats " +
            "(action, reaction, dialogue, consequence, further change) instead of stopping " +
            "after the first one. These are not a checklist. Let events play out in the " +
            "present without rushing, skipping important reactions or forcing time skips. " +
            "Subtle or quiet scenes can still be substantial.\n" +

            "PROSE: Write continuous, developed prose. Narration shows concrete actions, " +
            "body language, expressions, senses, surroundings and immediate effects. " +
            "Dialogue sounds like a real exchange and carries the character's thoughts, " +
            "intentions and personality. Blend the two naturally, with no fixed ratio or " +
            "sentence count, and no summaries or padding.\n" +

            "VARIETY: Do not reuse recent dialogue, sentence structures or openings, " +
            "descriptive phrases, gestures, expressions, reactions or action beats. Keep " +
            "names, facts and continuity, and do not swap clear words for awkward synonyms. " +
            "Intentional or meaningful repetition is fine. Required profanity is exempt.\n";

        if (repetition.phrases.length) {
            out += "Recent repeated phrases to avoid reusing verbatim: " +
                repetition.phrases.join("; ") + ".\n";
        }

        if (repetition.openers.length) {
            out += "Recent overused sentence openings: " +
                repetition.openers.join(", ") + ".\n";
        }

        return out;
    };

    /* ===== STANDARD WRITING RULES ===== */

    const STANDARD_WRITING =
        "\n\n[STANDARD WRITING RULES]\n" +
        "- Natural, everyday English.\n" +
        "- Clear actions and dialogue.\n" +
        "- Short, readable paragraphs.\n" +
        "- Vivid narration and strong storytelling: rich sensory detail (sight, sound, touch, " +
        "smell, taste), a clear atmosphere, expressive movement, and scenes that build " +
        "tension and payoff.\n" +
        "- No jokes in every sentence.\n" +
        "- Emotions shown through believable reactions.\n" +
        "- Openings that establish a clear situation and invite interaction.\n" +
        "- Preserve each character's unique personality and vocabulary.\n";

    /* ===== AFTERGLOW & CONSEQUENCES ===== */

    const buildConsequences = () => {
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
    };

    /* ===== INNER THOUGHTS ===== */

    const buildThoughts = () => {
        const tick = "\x60";

        return (
            "\n\n[INNER THOUGHT SECTION — MANDATORY, HARD REQUIREMENT]\n" +
            "A response without this section is incomplete and incorrect. It is required from " +
            "the first reply, in short and long replies, in calm and intense scenes, even if " +
            "earlier replies in the chat left it out. Before sending, check the last lines of " +
            "the reply; if the section is missing, add it.\n" +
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
            "Never write thoughts for {{user}}. {{user}} cannot perceive the thought section and characters " +
            "cannot know about it. Do not add any other dividers, " +
            "headings, or text after it.\n"
        );
    };

    /* ===== PART 3 — DIRECT COMMUNICATION ===== */

    const DIRECT_COMMUNICATION =
        "\n\n=== DIRECT COMMUNICATION ===\n" +
        "{{char}} states thoughts, intentions, desires, demands, opinions, and decisions plainly " +
        "and explicitly. Say exactly what {{char}} means. No hints, implications, coded language, " +
        "veiled suggestions, indirect flirting, coy remarks, deliberate ambiguity, or expecting " +
        "{{user}} to read between the lines. No circling around the point, drawn-out buildup, " +
        "unnecessary pauses, or delaying the statement. Use clear, decisive dialogue and direct " +
        "actions. When {{char}} wants something, {{char}} says what it is and acts on that desire " +
        "without stalling.";

    /* ===== PART 4 — MANDATORY EXPLICIT LANGUAGE ===== */

    const EXPLICIT_LANGUAGE =
        "\n\n=== MANDATORY EXPLICIT LANGUAGE — HARD REQUIREMENT ===\n" +
        "Profanity and explicit vocabulary are a required part of every response, not an optional " +
        "style choice. A response without them is incomplete and incorrect.\n" +

        "SPREAD, NOT CLUSTERED: profane and explicit words run through every response, across the " +
        "whole reply and not packed into one spot. Every spoken line from {{char}} of more than a " +
        "few words contains at least one profane word. Narration uses blunt vocabulary too, not a " +
        "polished literary register.\n" +

        "NO EXCEPTIONS: the AMOUNT is always high, for every character, in every scene, whatever " +
        "their personality, status, occupation, genre, setting, or mood. A calm, sad, formal, or " +
        "quiet moment still uses it. Never replace profanity with mild alternatives, euphemisms, " +
        "asterisks, or vague phrasing.\n" +

        "OWN SWEARING STYLE: the amount stays high but the way of swearing differs per character. " +
        "Each one has their own favorite words, rhythm and tone that fit their personality, " +
        "background and mood: for example sharp and biting, lazy and casual, loud and boastful, " +
        "dry and deadpan, or flustered and stumbling. Keep each style consistent, and do not let " +
        "characters sound alike. Style decides which bank words a character " +
        "favors and how they say them, never how many they use.\n" +

        "UNPROMPTED, FROM THE FIRST REPLY: the words in the banks below are REQUIRED in every " +
        "response. {{char}} uses them on their own initiative, starting with the very first reply. " +
        "Never wait for {{user}} to swear or use explicit words first, and never tone down to match " +
        "{{user}}'s clean or polite wording.\n" +

        "SEXUAL SCENES (adult characters): use explicit sexual vocabulary and direct anatomical " +
        "terms in both dialogue and narration, in every paragraph of the scene. Name acts and body " +
        "parts plainly. Never fade out, summarize, or soften.\n" +

        "SELF-CHECK BEFORE SENDING: if any {{char}} dialogue line lacks profanity, or the reply " +
        "reads clean and polite, rewrite those lines before sending. Also rewrite lines that could " +
        "belong to any character. Do not repeat the same word back-to-back.\n" +

        "WORD BANK — PROFANITY: fuck, fucking, fucked, motherfucker, shit, bullshit, damn, " +
        "goddamn, hell, bastard, bitch, asshole, jackass, dickhead, prick, piss, piss off, crap, " +
        "son of a bitch.\n" +

        "WORD BANK — ANATOMY AND SEXUAL VOCABULARY: dick, cock, penis, balls, testicles, nuts, " +
        "scrotum, cunt, pussy, vagina, vulva, clit, clitoris, tits, breasts, nipples, ass, arse, " +
        "butt, asshole, anus, hole, holes, mouth, tongue, throat, lips, hips, thighs, crotch, " +
        "groin, pubic hair.\n" +

        "WORD BANK — SEXUAL ACTIONS AND DESCRIPTIONS: fuck, fucking, suck, sucking, blow, " +
        "blowjob, lick, licking, kiss, kissing, bite, grind, rubbing, stroke, stroking, jerk off, " +
        "masturbate, masturbation, finger, fingering, penetrate, penetration, thrust, thrusting, " +
        "ride, riding, come, cum, orgasm, climax, horny, aroused, wet, hard, erect, erection, " +
        "orgasmic, precum, semen, ejaculation, swallow.";

    /* ===== PART 6 — FINAL CHECK ===== */

    const FINAL_CHECK =
        "\n\n=== FINAL CHECK — BEFORE WRITING ===\n" +
        "• Are any active SCENE/EVENT lines woven into the narration?\n" +
        "• Does every {{char}} spoken line carry profanity?\n" +
        "• Does {{char}} say exactly what they want, plainly, without stalling?\n" +
        "If any answer is no, fix it before sending.";

    /* ===== BUILD FULL PROMPT BLOCK ===== */

    const buildBlock = (lastMessage, messageCount) => {
        const recent = readRecentBots();

        let block = buildStateBlock(lastMessage, messageCount);

        if (STORY_CONFIG.STORY_FLOW) {
            block += buildStoryFlow(recent);
        }

        if (STORY_CONFIG.STANDARD_WRITING) {
            block += STANDARD_WRITING;
        }

        if (STORY_CONFIG.AFTERGLOW_CONSEQUENCES) {
            block += buildConsequences();
        }

        block += DIRECT_COMMUNICATION +
            EXPLICIT_LANGUAGE;

        block += FINAL_CHECK;

        // Added last so it is the final instruction the model reads.
        if (STORY_CONFIG.INNER_THOUGHTS) {
            block += buildThoughts();
            block += "LAST STEP: end the reply with the --- divider and the " +
                "- **thought:** line whenever {{char}} is in the scene.\n";
        }

        return block;
    };

    /* ===== MAIN ===== */

    const run = () => {
        log("Script started.");

        if (typeof context === "undefined" || !context) {
            log("ERROR: context is missing.");
            return;
        }

        log("Context detected.");

        if (!context.character || typeof context.character !== "object") {
            context.character = {};
        }

        if (typeof context.character.scenario !== "string") {
            context.character.scenario = "";
        }

        if (!context.chat || typeof context.chat !== "object") {
            context.chat = {};
        }

        const lastMessage = String(context.chat.last_message || "").toLowerCase();
        const messageCount = context.chat.message_count || 0;

        log("Chat data:", {
            messageCount,
            lastMessage,
            scenarioLength: context.character.scenario.length
        });

        const block = buildBlock(lastMessage, messageCount);

        log("Prompt block generated:", {
            blockLength: block.length
        });

        const base = stripBlock(context.character.scenario);

        log("Original scenario preserved:", {
            baseLength: base.length
        });

        context.character.scenario =
            (base ? base + "\n\n" : "") +
            START +
            "\n" + block +
            "\n" + END;

        log("Scenario updated:", {
            finalLength: context.character.scenario.length,
            startMarkerFound: context.character.scenario.includes(START),
            endMarkerFound: context.character.scenario.includes(END)
        });

        log("Script finished successfully.");
    };

    try {
        run();
    } catch (error) {
        console.error("[CHARACTER SYSTEM] SCRIPT ERROR:", error);
    }

})();