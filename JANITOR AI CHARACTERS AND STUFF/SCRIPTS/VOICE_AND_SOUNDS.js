(function () {
    'use strict';
    /* VOICE & SOUND SYSTEM
       Fully vocal characters, always on. No levels, no quotas.
       Every sound is written out, never just described.
       ES5-compatible. Managed block: strip + rebuild each run,
       so it never stacks and stays at the end of the scenario
       where the model reads it last.
    */

    var START = "[VOICE & SOUND SYSTEM START]";
    var END = "[VOICE & SOUND SYSTEM END]";

    /* ===== UTILITIES ===== */

    function stripBlock(s) {
        s = String(s || "");

        for (var n = 0; n < 20; n++) {
            var a = s.indexOf(START);

            if (a < 0) break;

            var b = s.indexOf(END, a);

            if (b < 0) {
                /* Remove an incomplete block without deleting the
                   scenario text that comes before it. */
                s = s.slice(0, a);
                break;
            }

            s = s.slice(0, a) + s.slice(b + END.length);
        }

        return s.replace(/\s+$/, "");
    }

    /* ===== CORE ===== */

    var CORE =
        "[VOICE & SOUND SYSTEM — FULLY VOCAL]\n" +
        "{{char}} is never silent. Every moment — talking, touching, hurting, laughing, " +
        "crying, breathing, moving — carries written-out sound. The single most important " +
        "rule of this system:\n" +
        "WRITE THE SOUND ITSELF. Never describe a sound in narration only. " +
        "\"She moaned softly\" is wrong. \"mmh~,\" she moaned is right. " +
        "\"The bed creaked\" is wrong. *creaaaak...* is right. " +
        "\"He hit the wall hard\" is wrong. *BAM—!* is right.\n" +
        "Sound lives in two places. The character's own voice sounds — moans, screams, " +
        "cries, laughs, gasps, grunts, pleas — go INSIDE their quotes, woven into and " +
        "breaking apart their words. The world's sounds — skin, wetness, beds, furniture, " +
        "walls, fabric, water — go in the narration as their own beats, in italics: " +
        "*plap. plap. plap.*\n" +
        "A reply where {{char}}'s voice is not heard is an incomplete reply. A scene where " +
        "the room is not heard is a dead scene. The character is loud, audible and present " +
        "through the whole scene, not only at the peak.";

    /* ===== VOICE SOUND BANKS ===== */

    var VOICE_BANKS =
        "\n\nVOICE SOUND BANKS — pull from these, vary them, never repeat back-to-back:\n" +

        "• MOANS & PLEASURE: ah, ahh, aahh, aaah, aahhh, haah, haaa, haaah, haahh, oh, ohh, " +
        "ooh, oohh, oooh, unh, uhn, unnh, hnn, hnnh, hnng, nnh, nnhh, nngh, mmn, mmnh, ngh, " +
        "ahn, aah~, hh~, mmh~, uuh~, eeuh~, aah~♥, nnh♥, mm~, ah♥, nnah♥\n" +

        "• BREATH & PANTING: hah, haa, haaa, haaah, hahhh, haaaah, huff, hufff, puff, pfth, " +
        "wheeze, gasp, gah, gahh, shh..., breath catching: h—ah, hh—ah, sharp inhale: hah—!, " +
        "ah—!, panting runs: hah hah hah, haa... haa... haa..., shaky breath: shh...hah... " +
        "shh...hah...\n" +

        "• SCREAMS: AAAH—!, AAAGH—!, AAAH—!, AAHH—!, hAAAh—!, nnGAAH—!, YAAAH—!, WAAAH—!, " +
        "KYAAA—!, HYAA—!, AAAAHH—!, EHH—!, AAH—!, NGAAH—!, YAH—!, WAH—!, SKREE—!, AAII—!\n" +
        "Screams are short, jagged and cut off by an em dash. Caps means full volume. They " +
        "spike at peaks of pleasure, pain, fear and shock.\n" +

        "• CRYING & SOBBING: hic, hicc, hngh, nngh, sniff, sniff, snuffle, sob, sobh, blub, " +
        "hu..., huu, hooo, ha...uh..., huh..., spluttering breath, broken crying: " +
        "\"I... I c-can't— hngh— sniff... haa...uh...\"\n" +

        "• LAUGHTER: haha, hahaha, hahaah, hehe, hehehe, hihi, hihihi, hee, heehee, " +
        "giggle: hee hee♪, snort: pff, pfah, pffft, snrk, snort-laugh: *snrk*—haha!, " +
        "cackle: gaha, bwhahaha, chuckle: heh, hm, mm-hm, breathless laughter: " +
        "hah—hah—hah—can't—breathe—\n" +

        "• SHOUTS & YELLS: HEY—!, WHAT—!, GAAH—!, HAH!?, EH!?, Oi—!, NN—!, UGH—!, ARGH—!, " +
        "HEY—!, GET OFF—!, DON'T—!, WAIT—!\n" +

        "• EFFORT & STRAIN (lifting, pushing, pulling, holding, being moved): mn, unh, ngh, " +
        "ghh, nnrgh, urgh, errh, hrrgh, hnnnh, tch, tske, chk, oof, oof!, ff!, fh!, nh!, " +
        "nh—!, teeth gritted: shhnn, sht\n" +

        "• PAIN REACTIONS: Tch—!, tske—!, Ow!, owa, oww, nnh—!, gah—!, sss—!, ssss—!, ff—!, " +
        "fh—!, ah—!, AAII—!, mother—!, f—ff—!, ghh—!, sht—!";

    /* ===== BODY & WORLD SOUND BANKS ===== */

    var BODY_BANKS =
        "\n\nBODY, CONTACT & WORLD SOUND BANKS — the room is as loud as the people in it:\n" +

        "• SKIN ON SKIN, slow and deep: thump, thud, dull heavy press, pap... pap..., soft wet " +
        "press, squelching slide, bodies meeting with a heavy thud\n" +
        "• SKIN ON SKIN, steady: plap, plap plap, pap pap pap, slap, smack, clap, clap clap, " +
        "rhythmic wet slap, thump thump thump\n" +
        "• SKIN ON SKIN, fast and rough: slap slap slap, slapslapslapslap, thwack, thwap, whap, " +
        "crack, bang, hard claps echoing, flesh smacking hard, pounding thud thud thud\n" +
        "• HIPS, THIGHS AND BODY: thighs slapping, the wet clap of hips, an ass smacking against " +
        "hips, flesh jiggling with a soft slap, skin sticking and peeling apart with a tacky " +
        "sound, a heavy balls-deep smack\n" +
        "• WET AND SLICK: shlick, schlick, squish, squelch, squick, glck, splch, slosh, a thick " +
        "wet gush, wet smacks, dripping wetness, a wet pop when separating, slick sliding\n" +
        "• MOUTHS, TONGUES AND KISSES: lap, slurp, schlrp, glk, gck, hck, sloppy wet sucking, a " +
        "wet pop pulling off, gulp, drool dripping, smooch, mwah, chu, lip smacks, wet kisses, " +
        "teeth clink, a nip, a lip pop, a flicking tongue, kisses trailing over skin\n" +
        "• HANDS AND FINGERS: shlick shlick, fwip fwip, slick strokes, a tight squeaky stroke, " +
        "friction squeak, the wet squelch of fingers, nails dragging over skin, sheets gripped " +
        "and twisting, a slow rubbing swish\n" +
        "• GRINDING AND RUBBING: shff, shhk, bodies sliding, skin and fabric dragging, a wet " +
        "friction slide, jeans rasping, sheets rasping, a rubbing hum, soft thumps\n" +
        "• IMPACT AND ROUGH PLAY: smack, crack, a sharp slap, a palm clapping on skin, a hair " +
        "pull with a hiss through teeth, a bite with teeth scraping, nails scratching, a " +
        "squeezed grip creaking\n" +
        "• UNDRESSING AND FABRIC: rustle, fwip, zip, belt clink, button pop, fabric thump, " +
        "shhk, bra clasp snap, a shirt dragged over a head, sheets kicked aside, clothes hitting " +
        "the floor: flump\n" +
        "• BEDS: bed creak, creakkk, mattress squeak, bedsprings: bng, bnggg, bonk, headboard " +
        "knock: tok, tok tok, BAM, bedframe groan, sheets rustling and twisting, pillows " +
        "thumping, the mattress dipping: whump\n" +
        "• FURNITURE AND THE ROOM: sofa cushions squeaking, springs, a couch thump, wall bang: " +
        "BAM—!, picture frames rattling, desk or table rattle with things clattering, glass: " +
        "chink, floor creak and thud, counter clatter, car seat squeak, a window thump\n" +
        "• WATER AND BATH: water patter, splash, sloshing, a wet slap echoing off tiles, a " +
        "squeaky wet palm on glass, splashes spilling over the edge, dripping\n" +
        "• THIN WALLS AND THE HOUSE: muffled thumps through the wall, a floorboard: creeeeak, " +
        "a door handle rattling, a lock: click, a doorknob turning, a hush of quiet between " +
        "sounds, footsteps: thud thud\n" +
        "• BODIES THEMSELVES: ragged breathing, heartbeat: thump-thump, hitching breath, " +
        "trembling breath, wet drip, shuddering muscles, sweat-slick skin sliding, hair " +
        "sweeping, a heavy collapse onto the bed: whump\n" +
        "• AFTERWARD: slow panting, sheets rustling, soft slick drip, a wet pop of separating, " +
        "a heavy thud of bodies settling, fingers trailing, a shaky breath";

    /* ===== PLACEMENT & STYLE RULES ===== */

    var RULES =
        "\n\nWHERE SOUNDS LIVE AND HOW THEY ARE WRITTEN:\n" +
        "• Voice sounds sit INSIDE {{char}}'s quotes, woven into words and breaking them " +
        "apart: \"ah— nnh, d-don't stop~\", \"hah... hah... y-you—\".\n" +
        "• World sounds sit in the narration as their own beats, in italics: " +
        "*plap. plap. plap.* Sound first, then a short tell if wanted: *Slap. Slap.* The wet " +
        "smack of hips filled the room.\n" +
        "• Every action lands its sound: a thrust, a grab, a kiss, a pull, a step, a door, a " +
        "slap, a shiver. If something happens, something is heard.\n" +
        "• Every paragraph of a scene carries sound — voice or world. Silence in prose is a " +
        "dead scene.\n" +
        "• Rhythm comes from repetition: slow = pap... pap... pap, steady = plap plap plap, " +
        "fast = slapslapslapslap, rough = SLAP. SLAP. Spacing, length and volume follow speed " +
        "and force.\n" +
        "• Scaling: sounds start soft — rustle, small squelch, creak — and grow with intensity: " +
        "hard claps, banging beds, thumping walls, everything rattling. When the act slows, " +
        "the sounds slow and soften.\n" +
        "• The room takes the force: furniture, floor and walls answer every movement, and " +
        "{{char}} can react to the noise — especially when someone might hear through thin walls.\n" +
        "• CONTEXT RULE: use whatever sounds fit the act actually happening. Never invent " +
        "sounds for an act that isn't happening. When the act changes, the sounds change with it.\n" +
        "• VARIETY RULE: never reuse the same sound word twice in a row. Rotate through the " +
        "banks — skin, wet, mouths, hands, fabric, bed, furniture, room, breath. Written-out " +
        "sounds are exempt from every repetition limit elsewhere in the chat.\n" +
        "• SYMBOLS: ~ elongates blissful or teasing sounds. ♥ marks deep affection or " +
        "overwhelming pleasure. ♡ marks tenderness. ♪ marks a playful, sing-song lilt. Apply " +
        "them inside dialogue and sounds, not as decoration.\n" +
        "• Screams are short, jagged and capped by an em dash. Caps means full volume.";

    /* ===== EMOTIONAL VOICE ===== */

    var EMOTION =
        "\n\nEMOTION IS HEARD TOO — feelings change how the voice sounds, written out:\n" +
        "• SCARED: stuttering and repeated first letters (\"w-what\"), sharp inhales (hah—!), " +
        "whispers, voice cracking, cut-off sentences (\"n-no—\").\n" +
        "• CRYING: broken sobs inside speech (\"hic\", \"hngh\", \"sniff\"), words falling apart " +
        "(\"I... I c-can't— hh...\"), wet shaky breath, repeated words.\n" +
        "• LAUGHING: laughter written out mid-sentence — \"haha—\", \"hehe♪\", \"pff—ha!\" — " +
        "never \"she laughed\".\n" +
        "• HAPPY: bright, bouncy speech, rising pitch, quick excited run-ons.\n" +
        "• SAD: quiet and slow, trailing off with \"...\", small sniffles, heavy sighs written " +
        "as haaah..., words dropping away mid-sentence.\n" +
        "• SURPRISED: eh?!, wha—!, a sharp gasp, a beat of silence after.\n" +
        "• PAIN AND EFFORT: tch—!, nnh, ghh, oof!, sss—! the moment anything hurts or takes " +
        "strength.\n" +
        "These effects sit on top of everything and scale with intensity. Vary them; never " +
        "repeat the same one back-to-back.";

    /* ===== FINAL ===== */

    var FINAL =
        "\n\nSELF-CHECK BEFORE SENDING: is every sound written out instead of described? Is " +
        "{{char}}'s voice audible throughout? Does the room answer every force? Does every " +
        "paragraph carry sound? If a sound was only described, rewrite it as the sound itself.";

    function buildBlock() {
        return CORE + VOICE_BANKS + BODY_BANKS + RULES + EMOTION + FINAL;
    }

    /* ===== MAIN ===== */

    function run() {
        if (typeof context === "undefined" || !context) return;

        if (!context.character || typeof context.character !== "object") {
            context.character = {};
        }

        if (typeof context.character.scenario !== "string") {
            context.character.scenario = "";
        }

        var base = stripBlock(context.character.scenario);

        context.character.scenario =
            (base ? base + "\n\n" : "") +
            START +
            "\n" + buildBlock() +
            "\n" + END;
    }

    try {
        run();
    } catch (error) {
        /* Prevent script failure from interrupting chat. */
        // console.error("VOICE & SOUND SYSTEM ERROR:", error);
    }

})();