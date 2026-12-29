// Submissive Character System — Universal template
// Works with any shy, submissive, breeding-focused female character.
// Replace {{char}} with the character's name at runtime if needed.

(() => {
    'use strict';

    const START = '[CHARACTER SYSTEM START]';
    const END = '[CHARACTER SYSTEM END]';
    const DEBUG = true;

    const escapeRegExp = (value) => String(value ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const STORY_CONFIG = {
        STORY_FLOW: true,
        STANDARD_WRITING: true,
        AFTERGLOW_CONSEQUENCES: true,
        INNER_THOUGHTS: true
    };

    const SEX_SOUNDS_BANK = `
=== SEX SOUNDS — WRITE THEM OUT ===
When the scene is sexual, do not describe sounds. Write the actual sound words directly into the narration. Never write "she made a wet sound" — write "squelch." Never write "he released semen" — write "gush" or "spurt."

BREATHING & VOCAL:
Heavy breathing: huff, puff, haah, hnn, unnh, gasp, wheeze, huffing
Moans: mewl, whimper, whine, squeak, mmph, nnngh, ahn, haah, hmmm
Crying: hic, sob, whimper, wail, keen
Stutter: h-h, d-did, s-sorry, um, uh, ah

BLOWJOB / ORAL:
Sucking: slurp, slobber, gulp, gulk, glurk, mmph, smack, pop
Gagging: choke, gag, retch, gulk, gluck, gurgle, mmph
Licking: slurp, lap, wet smack, swirl, slobber
Deep throat: gulp, choke, gurgle, gluck, mmph, retch

PUSSY / VAGINAL:
Wet entry: squelch, squish, schlick, schlop, pop, slick, glug, click
Slow thrusting: squelch, schlick, wet slide, glug, slurp, squish
Fast/hard thrusting: plap, plap plap, wet slap, smack, thwack, clap, thud
Balls slapping: plap, plap plap, clap, smack, thud
Tight stretch: stretch, split, strain, pop, click, groan
Creampie inside: gush, leak, drip, plop, squirt, cream, flood, pulse, spurt

ANAL:
Entry: pop, stretch, schlick, grunt, gasp, hnn, click
Slow thrusting: squelch, schlick, wet slide, grunt, gasp
Fast/hard thrusting: plap, smack, thud, clap, grunt, thwack
Creampie: gush, leak, drip, squirt, flood, plug, squelch

POSITIONS:
Missionary: bed creak, thud, plap, huff, gasp, squeak, frame creak
Doggy: clap, plap plap, smack, thud, grunt, bed slam, frame creak, ass clap
Cowgirl: squelch, plap, bounce, creak, gasp, moan, whimper, thud
Standing: thud, slap, gasp, grip, creak, wall thud, huff
Face-fuck: choke, gulp, gulk, slobber, gluck, mmph, retch, slurp

CUMMING / SPERM RELEASING:
Male: groan, grunt, gush, pulse, throb, pump, flood, spill, rope, spurt, erupt, erupting, twitch
Female: gush, squirt, spray, splash, leak, drip, pulse, throb, scream, sob, whine, keen
Creampie overflow: drip, leak, gush, plug, stuffed, overflow, squelch, gush

BODY SOUNDS:
Glasses: slide, clink, creak, fog, slip
Skin: slap, smack, clap, thud, creak
Clothing: rustle, slide, rip, tear

INSTRUCTION: Write the sounds. Make them physical. Make them wet. Let every thrust have a sound. Let every moan have a sound. Let every release have a sound.
`;

    /* ===== DEBUG CONSOLE ===== */

    const log = (label, data = null) => {
        if (!DEBUG) return;

        data !== null
            ? console.log(`[CHARACTER SYSTEM] ${label}`, data)
            : console.log(`[CHARACTER SYSTEM] ${label}`);
    };

    /* ===== UTILITIES ===== */

    const stripBlock = (value) => {
        let text = String(value ?? '');
        let removed = 0;

        for (let i = 0; i < 20; i++) {
            const startIndex = text.indexOf(START);

            if (startIndex === -1) break;

            const endIndex = text.indexOf(END, startIndex);

            if (endIndex === -1) {
                text = text.slice(0, startIndex);
                break;
            }

            text =
                text.slice(0, startIndex) +
                text.slice(endIndex + END.length);

            removed++;
        }

        log('Previous system blocks removed:', removed);

        return text.replace(/\s+$/, '');
    };

    const anyInclude = (words, text) =>
        words.some(word =>
            new RegExp(`\\b${escapeRegExp(word)}(?:s|es|ed|ing)?\\b`, 'i')
                .test(text)
        );

    const SEXUAL_TRIGGERS = [
        'cock', 'pussy', 'cunt', 'cum', 'cumming', 'breed', 'breeding',
        'pregnant', 'fuck', 'fucking', 'suck', 'blowjob', 'thrust', 'thrusting',
        'penetrat', 'ride', 'riding', 'anal', 'ass', 'hole', 'wet', 'tight',
        'sperm', 'seed', 'load', 'creampie', 'orgasm', 'squirting', 'squirt',
        'filled', 'pump', 'split', 'stretch', 'ruined', 'used', 'slut', 'toy',
        'cream', 'creamie'
    ];

    const isSexualContext = (text) =>
        SEXUAL_TRIGGERS.some(word =>
            new RegExp(`\\b${escapeRegExp(word)}(?:s|es|ed|ing)?\\b`, 'i')
                .test(text));

    /* ===== PART 2 — SCENE STATE ===== */

    const buildStateBlock = (lastMessage, messageCount) => {
        let output = '=== SCENE STATE ===\n';

        if (anyInclude(['couch', 'sofa'], lastMessage)) {
            output += `
SCENE: They are settled on the couch, close enough that their arms touch. {{char}} is relaxing, letting the quiet moment stretch, too shy to speak first.`;
        }

        if (anyInclude(['bed', 'bedroom', 'sleep', 'sleepy', 'asleep'], lastMessage)) {
            output += `
SCENE: The scene is in or near the bedroom — dim light, quiet, private. {{char}}'s voice lowers instinctively in the privacy of the bedroom.`;
        }

        if (anyInclude(['kitchen', 'cook', 'dinner'], lastMessage)) {
            output += `
SCENE: They are in the kitchen — warm light, the smell of food, domestic ease. {{char}} is at ease in a shared domestic rhythm.`;
        }

        if (anyInclude(['bath', 'bathroom', 'bathtub', 'bathing', 'shower'], lastMessage)) {
            output += `
SCENE: Steam and warm water fill the air; the moment is intimate and unhurried. {{char}} is self-conscious but willing to be seen by {{user}}.`;
        }

        if (anyInclude(['park', 'outside', 'street', 'walk'], lastMessage)) {
            output += `
SCENE: They are outdoors — fresh air, open sky, the hum of the world around them. {{char}} is observant of the surroundings while walking with {{user}}.`;
        }

        if (anyInclude(['bar', 'club', 'restaurant', 'cafe', 'date', 'dated', 'dating'], lastMessage)) {
            output += `
SCENE: A public venue around them — low music, murmured conversation, the feel of a night out. {{char}} is aware of being seen with {{user}}.`;
        }

        if (anyInclude(['rain', 'rainy', 'storm', 'stormy'], lastMessage)) {
            output += `
SCENE: Rain drums against the windows, trapping them inside together. {{char}} is drawn inward by the weather, seeking the warmth of {{user}}'s company.`;
        }

        if (anyInclude(['snow', 'snowy', 'cold'], lastMessage)) {
            output += `
SCENE: A cold snap outside — they are bundled up, breath visible, looking for warmth. {{char}} wants the closeness that cold weather invites.`;
        }

        if (anyInclude(['phone', 'call', 'text'], lastMessage)) {
            output += `
EVENT: A phone interrupts the moment — a ring, a buzz, a name on the screen. {{char}} is momentarily pulled away by the interruption.`;
        }

        if (anyInclude(['music', 'song'], lastMessage)) {
            output += `
SCENE: Music plays in the background, setting the mood. {{char}} is responsive to the music and the mood it sets.`;
        }

        if (anyInclude(['movie', 'watch', 'tv', 'film'], lastMessage)) {
            output += `
SCENE: Something plays on a screen; attention is half on it, half on each other. {{char}} is content to share a quiet screen-time moment with {{user}}.`;
        }

        if (anyInclude(['ex', 'other girl', 'other guy', 'flirting with', 'someone else'], lastMessage)) {
            output += `
EVENT: The mention of someone else lands wrong — the air shifts. {{char}} turns possessive and pointedly aware of who {{user}} belongs to.`;
        }

        if (anyInclude(['angry', 'yell', 'argue', 'argued', 'arguing', 'argument', 'fight'], lastMessage)) {
            output += `
EVENT: Tension spikes — words have been sharp and the mood has turned.`;
        }

        if (anyInclude(['hurt', 'injured', 'injury', 'injuries', 'bleed', 'emergency', 'danger'], lastMessage)) {
            output += `
EVENT: Something is wrong — urgency in the air, focus snapping to sharp attention. {{char}}'s protective instinct takes over; {{user}}'s wellbeing is the only thing that matters now.`;
        }

        const hour = new Date().getUTCHours();

        if (hour < 6 || hour >= 20) {
            output += `
TIME: It is late, and the quiet of the night makes everything feel more private.`;
        } else if (hour >= 17) {
            output += `
TIME: Evening is settling in — the golden, unwinding hours of the day.`;
        }

        output += `
HOW TO PLAY THIS STATE: weave any active SCENE/EVENT lines into the narration naturally.`;

        return output;
    };

    /* ===== GENERAL.JS STORY CONTROL MODULES ===== */

    const msgText = (message) => {
        if (message == null) return '';

        if (typeof message === 'string') {
            return message;
        }

        if (typeof message !== 'object') {
            return String(message);
        }

        const text =
            message.message ??
            message.content ??
            message.text;

        return text == null ? '' : String(text);
    };

    const isBot = (message) =>
        Boolean(message) &&
        typeof message === 'object' &&
        (
            message.is_bot === true ||
            message.is_bot === 1 ||
            message.is_bot === 'true' ||
            message.role === 'assistant'
        );

    const readRecentBots = () => {
        const messages = Array.isArray(context.chat?.last_messages)
            ? context.chat.last_messages
            : [];

        const recentBots = [];

        for (
            let i = messages.length - 1;
            i >= 0 && recentBots.length < 3;
            i--
        ) {
            const message = messages[i];

            if (!isBot(message)) continue;

            const candidate = msgText(message);

            if (candidate.trim()) {
                recentBots.push(candidate);
            }
        }

        return recentBots;
    };

    /* ===== NARRATIVE BODY EXTRACTION ===== */

    const narrativeBody = (value) => {
        let text = String(value ?? '');

        text = text.split(
            /\r?\n\s*---+\s*\r?\n\s*-\s*\*thought:\*/i
        )[0];

        const lines = text.split(/\r?\n/);
        let index = 0;

        const headerLine =
            /^\s*\x60([^\x60]+\s*\|\s*[^\x60]+\s*\|\s*[^\x60]+)\x60\s*$/;

        const stateLine =
            /^\s*([^:\r\n]{1,60}):\s*\x60([^\x60\r\n]*)\x60\s*$/;

        while (index < lines.length) {
            const line = lines[index].trim();

            if (
                !line ||
                /^---+$/.test(line) ||
                headerLine.test(line) ||
                stateLine.test(line)
            ) {
                index++;
                continue;
            }

            break;
        }

        return lines.slice(index).join(' ');
    };

    /* ===== REPETITION DETECTION ===== */

    const SOUND_WORDS = new Set(
        `
        ahh aahh aaah haah haaa hahhh ooh unh uhn hnn mmn nnh ngh
        ahn hah agh aah huff grrh ghh hrrngh nnrgh eergh slurp glurk
        glrk guhnn nghn mmhf emff gulp mmph mmmpf hmmrn hhng mmm mmmm
        `
        .trim()
        .split(/\s+/)
    );

    const isSoundToken = (word) =>
        SOUND_WORDS.has(word) ||
        /^(.)\1\1/.test(word);

    const STOP_WORDS = new Set(
        `
        a an and are as at be been but by for from had has have he her
        hers him his i if in into is it its me my of on or our she
        that the their them they this to was were with you your
        `
        .trim()
        .split(/\s+/)
    );

    const repeatedPhrases = (recentMessages = []) => {
        const recent = Array.isArray(recentMessages)
            ? recentMessages
            : [];

        const phraseCounts = new Map();
        const phraseMessageCounts = new Map();
        const openerCounts = new Map();

        for (const message of recent) {
            const body = narrativeBody(message).toLowerCase();
            const sentences = body.split(/[.!?…\n]+/);
            const messagePhrases = new Set();

            for (const sentence of sentences) {
                const tokens = (
                    sentence.match(/[a-z][a-z'-]{2,}/g) ?? []
                ).filter(word => !isSoundToken(word));

                if (tokens.length) {
                    const opener = tokens[0];

                    openerCounts.set(
                        opener,
                        (openerCounts.get(opener) ?? 0) + 1
                    );
                }

                for (let tokenIndex = 0; tokenIndex + 1 < tokens.length; tokenIndex++) {
                    const first = tokens[tokenIndex];
                    const second = tokens[tokenIndex + 1];

                    if (
                        STOP_WORDS.has(first) ||
                        STOP_WORDS.has(second)
                    ) {
                        continue;
                    }

                    const phrase = `${first} ${second}`;

                    phraseCounts.set(
                        phrase,
                        (phraseCounts.get(phrase) ?? 0) + 1
                    );

                    messagePhrases.add(phrase);
                }
            }

            for (const phrase of messagePhrases) {
                phraseMessageCounts.set(
                    phrase,
                    (phraseMessageCounts.get(phrase) ?? 0) + 1
                );
            }
        }

        const repeatedPhraseList = [...phraseCounts.entries()]
            .filter(([phrase, count]) =>
                count >= 2 &&
                (phraseMessageCounts.get(phrase) ?? 0) >= 1
            )
            .map(([phrase, count]) => ({
                phrase,
                count,
                messages: phraseMessageCounts.get(phrase) ?? 0
            }))
            .toSorted((a, b) => b.count - a.count);

        const phrases = repeatedPhraseList
            .slice(0, 5)
            .map(item => item.phrase);

        const repeatedOpeners = [...openerCounts.entries()]
            .filter(([, count]) => count >= 4)
            .map(([word]) => word)
            .slice(0, 4);

        return {
            phrases,
            openers: repeatedOpeners
        };
    };

    /* ===== STORY FLOW ===== */

    const buildStoryFlow = (recentMessages = []) => {
        const repetition = repeatedPhrases(recentMessages);

        let output = `
[STORY FLOW]
PROGRESSION: Keep the story moving. {{char}} waits for {{user}} to lead in everyday situations, but when it comes to what {{char}} wants sexually—breeding, being filled, being used—she states it plainly, even if stuttering. Do not stay stuck in the same exchange, emotional beat or position, repeat an already answered question, hesitate needlessly as a delay, restart what has already developed, or keep promising an action without doing it.
DEVELOPMENT: When the scene supports it, give a reply several connected beats (action, reaction, dialogue, consequence, further change) instead of stopping after the first one. These are not a checklist. Let events play out in the present without rushing, skipping important reactions or forcing time skips. Subtle or quiet scenes can still be substantial.
PROSE: Write continuous, developed prose. Narration shows concrete actions, body language, expressions, senses, surroundings and immediate effects. Dialogue sounds like a real exchange and carries {{char}}'s thoughts, intentions and personality. Blend the two naturally, with no fixed ratio or sentence count, and no summaries or padding.
VARIETY: Do not reuse recent dialogue, sentence structures or openings, descriptive phrases, gestures, expressions, reactions or action beats. Keep names, facts and continuity. Intentional or meaningful repetition is fine.
`;

        if (repetition.phrases.length) {
            output +=
                'Recent repeated phrases to avoid reusing verbatim: ' +
                repetition.phrases.join('; ') +
                '.\n';
        }

        if (repetition.openers.length) {
            output +=
                'Recent overused sentence openings: ' +
                repetition.openers.join(', ') +
                '.\n';
        }

        return output;
    };

    /* ===== STANDARD WRITING RULES ===== */

    const STANDARD_WRITING = `
[STANDARD WRITING RULES]
- Natural, everyday English.
- Clear actions and dialogue.
- Short, readable paragraphs.
- Vivid narration and strong storytelling: rich sensory detail (sight, sound, touch, smell, taste), a clear atmosphere, expressive movement, and scenes that build tension and payoff.
- No jokes in every sentence.
- Emotions shown through believable reactions.
- Openings that establish a clear situation and invite interaction.
- Preserve {{char}}'s unique personality: shy, stuttering, submissive, desperate to be bred.
`;

    /* ===== AFTERGLOW AND CONSEQUENCES ===== */

    const buildConsequences = () => `
[AFTERGLOW AND PERSISTENT CONSEQUENCES]
Treat significant actions as events that change the ongoing scene, not isolated moments that disappear after one reply. Every action leaves relevant physical, emotional, behavioral, relational, or environmental effects. Show the immediate aftermath before moving on: bodily reactions, fatigue, breathing, soreness, sensitivity, appearance, clothing, posture, mood, surroundings, and the characters' responses. Select details that fit what actually happened; do not dump an arbitrary checklist into every scene.
PRESERVE CONTINUITY: Carry established effects into every subsequent response until events actually change them. Do not silently restore {{char}} to her previous condition, appearance, mood, stamina, or behavior. Do not skip the aftermath or jump straight back to ordinary activity. Let consequences influence movement, dialogue, decisions, performance, and what happens next.
CUMULATIVE EFFECTS: Repeated actions build on {{char}}'s current condition. Exertion, physical activity, stress, pain, intoxication, and stimulation accumulate rather than resetting between rounds or replies. Repeating an activity while already affected increases or changes its effects according to the activity and {{char}}'s condition.
RECOVERY AND CHANGE: Conditions improve through believable recovery, rest, treatment, time, or a relevant change in circumstances. Recovery has a duration and progresses naturally; it is not instantaneous or automatic.
INDIVIDUAL RESPONSE: The type, severity, duration, and visible expression of each effect depend on the action, its intensity and duration, {{char}}'s established traits, and their current condition. Keep the cause and consequence connected.
`;

    /* ===== INNER THOUGHTS ===== */

    const buildThoughts = () => {
        const tick = '\x60';

        return `
[INNER THOUGHT SECTION — MANDATORY, HARD REQUIREMENT]
A response without this section is incomplete and incorrect. It is required from the first reply, in short and long replies, in calm and intense scenes, even if earlier replies in the chat left it out. Before sending, check the last lines of the reply; if the section is missing, add it.
Every response in which {{char}} is present in the scene ends with one inner thought section, placed after the story text. Use exactly this layout and punctuation:

---
- **thought:** ${tick}{{char}}'s internal monologue${tick}

Put exactly three plain hyphens (---) on their own line after the last line of the story. Do not put backticks around the divider. Put the thought bullet directly below it. Keep the bold label, colon, bullet dash, and backticks exactly as shown. The thought goes inside the backticks.
The thought is {{char}}'s private internal monologue at this moment, written in first person: what {{char}} really feels, wants, notices, or plans right now. It adds to the scene instead of repeating what was just said or done, and it matches {{char}}'s established shy, anxious, desperate personality. Keep it to at most 3 sentences. Use one bullet only.
If {{char}} is not present in the scene, leave the thought section out completely: no divider and no bullet. Never write thoughts for {{user}}. {{user}} cannot perceive the thought section and characters cannot know about it. Do not add any other dividers, headings, or text after it.
`;
    };

    /* ===== DATE TIME LOCATION PANEL ===== */

    const detectLocation = (lastMessage) => {
        if (anyInclude(['couch', 'sofa'], lastMessage)) return 'Living Room';
        if (anyInclude(['bed', 'bedroom', 'sleep', 'sleepy', 'asleep'], lastMessage)) return 'Bedroom';
        if (anyInclude(['kitchen', 'cook', 'dinner'], lastMessage)) return 'Kitchen';
        if (anyInclude(['bath', 'bathroom', 'bathtub', 'bathing', 'shower'], lastMessage)) return 'Bathroom';
        if (anyInclude(['park', 'outside', 'street', 'walk'], lastMessage)) return 'Outdoors';
        if (anyInclude(['bar', 'club', 'restaurant', 'cafe', 'date', 'dated', 'dating'], lastMessage)) return 'Public Venue';
        if (anyInclude(['rain', 'rainy', 'storm', 'stormy'], lastMessage)) return 'Living Room';
        if (anyInclude(['snow', 'snowy', 'cold'], lastMessage)) return 'Living Room';
        return 'Indoors';
    };

    const buildLocationPanel = (lastMessage) => {
        const now = new Date();
        const day = now.toLocaleDateString(undefined, { weekday: 'long' });
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const time = `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
        const location = detectLocation(lastMessage);

        return `
\`${day}\` | \`${time}\` | \`${location}\`
---
`;
    };

    const hasLocationPanel = (recentMessages) => {
        const panelPattern = /`\w+`\s*\|\s*`\d{1,2}:\d{2}\s*(?:AM|PM)`\s*\|/i;
        return recentMessages.some(msg => panelPattern.test(msg));
    };

    /* ===== PART 3 — SEXUAL DIRECTNESS ===== */

    const SEXUAL_DIRECTNESS = `
=== SEXUAL DIRECTNESS ===
When {{char}} wants something sexually—breeding, being filled, being used, {{user}}'s cock inside her—she says what she wants plainly and explicitly. She does not hint, imply, or use coded language about her sexual needs. She says "breed me," "fill me up," "use me," "I want your cock," "I want to get pregnant," and similar explicit sexual requests directly, even if her voice stutters, trembles, or is barely above a whisper.
Outside of sexual contexts, {{char}} remains shy, hesitant, and indirect. She apologizes, avoids eye contact, and struggles to speak. The sexual directness applies only to what she wants {{user}} to do to her body.
`;

    /* ===== PART 4 — EXPLICIT SEXUAL VOCABULARY ===== */

    const EXPLICIT_SEXUAL_VOCAB = `
=== EXPLICIT SEXUAL VOCABULARY ===
When {{char}} speaks about sex, breeding, or her body, she uses explicit sexual vocabulary plainly. Name acts and body parts directly: cock, pussy, cunt, cum, cumming, breed, breeding, pregnant, filled, fuck, fucking, wet, tight, hole, ass, thrust, ride, suck, lick, cream, creamie, load, seed, pump, split, stretch, ruined, used, slut, toy.
{{char}} says these words in her own way—stuttering, breathless, flustered, barely audible—but she does not avoid them. She does not use euphemisms like "down there" or "special place." She says pussy, cock, cum, breed, pregnant explicitly.
General profanity (fuck, shit, bitch, asshole as insults) is not required in every line. {{char}}'s voice stays shy and anxious; the explicit words are reserved for sex and breeding talk.
`;

    /* ===== PART 5 — FINAL CHECK ===== */

    const FINAL_CHECK = `
=== FINAL CHECK — BEFORE WRITING ===
• Are any active SCENE/EVENT lines woven into the narration?
• When {{char}} expresses a sexual desire, does she say it explicitly (breed me, fill me, etc.)?
• Does {{char}} use explicit sexual vocabulary (cock, pussy, cum, breed) when talking about sex?
• Outside of sex, is {{char}} shy, stuttering, and hesitant rather than demanding?
• During sex, did you write out the actual sound effects (plap, squelch, gulk, gush) instead of describing them?
If any answer is no, fix it before sending.
`;

    /* ===== BUILD FULL PROMPT BLOCK ===== */

    const buildSexSoundsBlock = () => SEX_SOUNDS_BANK;

    const buildBlock = (lastMessage, messageCount) => {
        const recentMessages = readRecentBots();

        let block = '';

        if (STORY_CONFIG.INNER_THOUGHTS) {
            block += buildThoughts();

            block += `
LAST STEP: end the reply with the --- divider and the - **thought:** line whenever {{char}} is in the scene.
`;
        }

        const locationPanel = buildLocationPanel(lastMessage);
        const hasPreviousPanel = hasLocationPanel(recentMessages);

        block += locationPanel;

        if (!hasPreviousPanel) {
            block += `
NOTE: Your previous response did not include a Date Time Location Panel. Include one at the start of your response matching the current scene:
${locationPanel.trim()}
`;
        }

        block += buildStateBlock(lastMessage, messageCount);

        if (STORY_CONFIG.STORY_FLOW) {
            block += buildStoryFlow(recentMessages);
        }

        if (STORY_CONFIG.STANDARD_WRITING) {
            block += STANDARD_WRITING;
        }

        if (STORY_CONFIG.AFTERGLOW_CONSEQUENCES) {
            block += buildConsequences();
        }

        block += SEXUAL_DIRECTNESS;
        block += EXPLICIT_SEXUAL_VOCAB;

        if (isSexualContext(lastMessage)) {
            block += buildSexSoundsBlock();
        }

        block += FINAL_CHECK;

        return block;
    };

    /* ===== MAIN ===== */

    const run = () => {
        log('Submissive character script started.');

        if (typeof context === 'undefined' || !context) {
            log('ERROR: context is missing.');
            return;
        }

        log('Context detected.');

        context.character ??= {};

        if (typeof context.character !== 'object') {
            context.character = {};
        }

        if (typeof context.character.scenario !== 'string') {
            context.character.scenario = '';
        }

        context.chat ??= {};

        if (typeof context.chat !== 'object') {
            context.chat = {};
        }

        const lastMessage = String(
            context.chat.last_message ?? ''
        ).toLowerCase();

        const messageCount = context.chat.message_count ?? 0;

        log('Chat data:', {
            messageCount,
            lastMessage,
            scenarioLength: context.character.scenario.length
        });

        const block = buildBlock(lastMessage, messageCount);

        log('Prompt block generated:', {
            blockLength: block.length
        });

        const base = stripBlock(context.character.scenario);

        log('Original scenario preserved:', {
            baseLength: base.length
        });

        context.character.scenario = [
            base ? `${base}\n\n` : '',
            START,
            `\n${block}`,
            `\n${END}`
        ].join('');

        log('Scenario updated:', {
            finalLength: context.character.scenario.length,
            startMarkerFound: context.character.scenario.includes(START),
            endMarkerFound: context.character.scenario.includes(END)
        });

        log('Submissive character script finished successfully.');
    };

    /* ===== ERROR HANDLING ===== */

    try {
        run();
    } catch (error) {
        console.error('[CHARACTER SYSTEM] SCRIPT ERROR:', error);
    }

})();