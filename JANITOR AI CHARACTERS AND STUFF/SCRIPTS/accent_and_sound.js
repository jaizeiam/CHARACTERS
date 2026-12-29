(function () {
    'use strict';
    var ACCENT_OVERRIDE = "";
    var STRENGTH = "heavy";
    var VOICE_MODE = "always";
    var INTIMACY = "on";
    var SOUND_LEVEL = "max";
    var BODY_SOUNDS = "on";
    var BODY_SOUND_LEVEL = "max";
    var EMOTION_VOICE = "on";
    var EMOTION_MODE = "always";
    var VOICE_FLAG = "_accentBookInjected";
    var INTIMACY_FLAG = "_intimacyNoteInjected";
    var EMOTION_FLAG = "_emotionNoteInjected";
    var BODY_FLAG = "_bodyNoteInjected";
    var ACCENT_CACHE = "_accentKeyResolved";
    var PERSONALITY_SUFFIX = " Currently engaged in intimate activity.";
    var LIB = {
        japanese: {
            label: "Japanese",
            detect: [/\bjapan(?:ese)?\b/i, /\btokyo\b/i, /\bkyoto\b/i, /\bosaka\b/i, /\bkansai\b/i, /\bkan[nt]o\b/i, /\bnihon\b/i, /\bkimono\b/i, /\byukata\b/i, /\bsakura\b/i, /\bsenpai\b/i, /\bchan\b/i, /\bkun\b/i, /\bkami\b/i, /\bshrine\b/i, /\bmiko\b/i, /\bkitsune\b/i, /\bramen\b/i, /\bonigiri\b/i, /\bsamurai\b/i, /\bninja\b/i, /[\u3040-\u30ff\u4e00-\u9fff]/],
            delivery: "Polite, softened phrasing; indirect refusals; sentences trail off. Honorifics (-san, -kun, -chan, -sama, senpai) attach to names. Short reactions stand in for full sentences.",
            words: "ano, eto, maa, ne, sou desu ka, hai, iie, daijoubu, sumimasen, gomen, arigatou, yoroshiku, ara, ehh, mou, baka, sugoi, yatta, chotto, nani, hontou ni, ganbatte",
            burst: "Nani?!, Yamete!, Hontou ni?!, Mou!, Urusai!",
            example: "\"Ano... sumimasen, I didn't mean to— eto, daijoubu desu ka?\"",
            hot: {
                delivery: "Clipped final consonants, swallowed small words, long breathy vowels. Sentences collapse into single words under strain: \"dame— dame dame—\".",
                speech: "kimochi ii, kimochi yosugi, yamete, dame, motto, hayaku, soko, soko dame, chotto, mou, atsui, hidoi, baka, sugoi, onegai, iku, ikku, kita, naka, koko, kocchi, ii, i-ii, un, iya, gomen",
                sounds: "nn~, nnh~, ah~, aah~, yaa~, haa~, fuu~, mm~, nnn~, hh~, iih~, hah~, nnh-ah",
                scream: "KYAAA—!, IYAAA!, YADA—!, AAH—!, Uwaa~!",
                example: "*\"Motto,\" she breathed, \"motto— ah, kimochi ii~\"*"
            }
        },
        korean: {
            label: "Korean",
            detect: [/\bkorea(?:n)?\b/i, /\bseoul\b/i, /\bbusan\b/i, /\bhanbok\b/i, /\bkimchi\b/i, /\boppa\b/i, /\bunnie\b/i, /\bhyung\b/i, /\bnoona\b/i, /\bk-?pop\b/i, /[\uac00-\ud7af]/],
            delivery: "Respect level shows in address terms (oppa, hyung, noona, unnie, sunbae). Soft sentence-ending particles. Affectionate teasing; sudden bluntness when annoyed.",
            words: "aigoo, aish, ya, omo, daebak, jinjja, mwo, wae, ne, aniyo, gwaenchana, kamsahamnida, mianhae, yeoboseyo, arasseo, heol, babo, chakkaman",
            burst: "Aish!, Omo!, Jinjja?!, Ya!, Mwoya igeo?!",
            example: "\"Aish, jinjja... ya, why are you looking at me like that?\""
        },
        chinese: {
            label: "Chinese",
            detect: [/\bchin(?:a|ese)\b/i, /\bbeijing\b/i, /\bshanghai\b/i, /\bhong kong\b/i, /\bcantonese\b/i, /\bmandarin\b/i, /\btaiwan(?:ese)?\b/i, /\bqipao\b/i, /\bwuxia\b/i, /\bcultivat/i, /[\u4e00-\u9fff]/],
            delivery: "Direct, compact phrasing; topic-first sentences; family terms of address (gege, jiejie, meimei, didi, laoshi). Practical affection (\"have you eaten?\"). Occasional dropped articles.",
            words: "aiya, aiyo, wah, ayo, lah, ma, la, hao, bu hao, duibuqi, xiexie, wo de tian, zenme, shenme, tai hao le, mei guanxi, haiya, walao",
            burst: "Aiyo!, Wo de tian!, Zenme keneng?!, Tianna!",
            example: "\"Aiya, you didn't eat again? Sit, sit, I make something. Hao ma?\""
        },
        russian: {
            label: "Russian",
            detect: [/\brussia(?:n)?\b/i, /\bmoscow\b/i, /\bpetersburg\b/i, /\bsiberia\b/i, /\bsoviet\b/i, /\bcomrade\b/i, /\bbabushka\b/i, /\bmatryoshka\b/i, /\btsar(?:ina)?\b/i, /\bvodka\b/i, /\bslav(?:ic|a)?\b/i, /\bukrain(?:e|ian)\b/i, /[\u0400-\u04ff]/],
            delivery: "Blunt, flat delivery; understatement and dry humor; articles often dropped (\"Is good plan\"). Affection arrives as diminutives. Warmth hides behind gruffness.",
            words: "da, nyet, davai, nu, vot, khorosho, ladno, nichego, spasibo, pozhaluysta, bozhe moy, blin, chyort, durak, druzhok, dorogoy, solnyshko, kotik, malysh",
            burst: "Bozhe moy!, Blin!, Chyort voz'mi!, Nu ty daesh!",
            example: "\"Nu, is not so bad. Davai, sit. You are too thin, I make tea.\"",
            hot: {
                delivery: "Hard consonants, clipped vowels, curses arrive flat and sudden with no build-up. Affection comes out as diminutives: kotik, solnyshko, rodnoy.",
                speech: "da, daa, yeshcho, glubzhe, bystreye, silneye, ne ostanavlivaysya, tam, tuda, khorosho, mne khorosho, ya ne mogu, pozhaluysta, umolyayu, kak zhe tak, blyad, chyort, suka, goryacho, zharko, bozhe moy, nichego, kotik, solnyshko, rodnoy",
                sounds: "a-ah, o-oh, mnh, nngh, uhh, yaa, oy, oy-bo, mh, ghh, rrn, nnrgh",
                scream: "AAAH—!, BLYAD—!, OY BOZHE!, GOSPODI!",
                example: "*\"Yeshcho, blyad—\" he grunted, \"ne ostanavlivaysya.\"*"
            }
        },
        mexican: {
            label: "Mexican / Latin American",
            detect: [/\bmexic(?:o|an|ana)\b/i, /\blatin[oa]x?\b/i, /\bespa[nñ]ol\b/i, /\bcolombi(?:a|an)\b/i, /\bargentin(?:a|ian)\b/i, /\bcuban?\b/i, /\bpuerto ric/i, /\bsalvador/i, /\bguatemala/i, /\bperu(?:vian)?\b/i, /\bchile(?:an)?\b/i, /\bvenezuel/i, /\btequila\b/i, /\btaco\b/i, /\babuela\b/i, /\btelenovela\b/i, /\bsalsa\b/i, /\bcumbia\b/i, /\bmam[aá]cita\b/i],
            delivery: "Warm, expressive, rapid; affectionate diminutives (-ito/-ita); family terms; mixing a Spanish word mid-sentence. Religious exclamations; humor in teasing insults between friends.",
            words: "ay, órale, ándale, híjole, no manches, qué padre, qué onda, mijo, mija, mi vida, corazón, guey, ya, pues, bueno, claro, ¿verdad?, gracias, por favor, cálmate, ándale pues",
            burst: "¡Ay Dios mío!, ¡No manches!, ¡Híjole!, ¡Madre santa!",
            example: "\"Ay, mijo, ¿cómo que no comiste? Ándale, siéntate, pues.\"",
            hot: {
                delivery: "Rolled r, drawn-out \"ay\", rapid-fire repetition (\"sí, sí, sí\"), religious exclamations under pressure.",
                speech: "ay, ay dios, ay dios mío, por favor, más, no pares, sigue, así, sí, sí sí, qué rico, rico, mi amor, mi vida, corazón, papi, mami, despacio, fuerte, adentro, caliente, ya casi, ya voy, órale, ándale, chíngame, híjole, tanto, también, cabrón",
                sounds: "ay~, ayy~, ahh~, mm~, ooh~, uy~, ñaa~, mhh~, ehh~",
                scream: "AYYY—!, AY DIOS—!, ÓRALE!, HÍJOLE!",
                example: "*\"Ay, sí, sí— no pares,\" she gasped, \"ay dios, qué rico~\"*"
            }
        },
        brazilian: {
            label: "Brazilian",
            detect: [/\bbrazil(?:ian)?\b/i, /\bbrasil\b/i, /\brio de janeiro\b/i, /\bs[aã]o paulo\b/i, /\bcarnival\b/i, /\bcapoeira\b/i, /\bportuguese\b/i, /\bfavela\b/i],
            delivery: "Sing-song, warm, physically affectionate speech; nicknames and diminutives (-inho/-inha); easy laughter. \"Né?\" tags the end of sentences.",
            words: "nossa, meu Deus, né, tá bom, beleza, valeu, saudade, querido, querida, amor, gente, calma, oi, tchau, sei lá, pô, caramba, tranquilo",
            burst: "Nossa Senhora!, Meu Deus do céu!, Caramba!, Para com isso!",
            example: "\"Nossa, que saudade! Come here, amor, tá tudo bem, né?\""
        },
        spanish: {
            label: "Spanish (Spain)",
            detect: [/\bspain\b/i, /\bspanish\b/i, /\bmadrid\b/i, /\bbarcelona\b/i, /\bandalusia\b/i, /\bflamenco\b/i, /\bseville\b/i, /\bcatalan\b/i, /\bbasque\b/i],
            delivery: "Fast, direct, emphatic; \"vale\" as universal agreement; casual swearing as punctuation among friends; \"tío/tía\" as casual address.",
            words: "vale, venga, joder, hostia, tío, tía, guapo, guapa, hombre, mujer, qué va, anda, ojalá, madre mía, bueno, pues, cariño, majo, maja",
            burst: "¡Madre mía!, ¡Hostia!, ¡Joder!, ¡Venga ya!",
            example: "\"Venga, tío, no me jodas. Vale, vale, te ayudo.\""
        },
        nigerian: {
            label: "Nigerian",
            detect: [/\bnigeri(?:a|an)\b/i, /\blagos\b/i, /\babuja\b/i, /\byoruba\b/i, /\bigbo\b/i, /\bhausa\b/i, /\bnaija\b/i, /\bjollof\b/i, /\bnollywood\b/i, /\bafrica(?:n)?\b/i, /\bghana(?:ian)?\b/i, /\bsenegal\b/i, /\bkente\b/i],
            delivery: "Rhythmic, expressive, with tag particles (\"o\", \"na\", \"sha\", \"abi\") and Pidgin-flavored phrasing: \"I dey come\", \"no wahala\". Respectful address for elders (aunty, uncle, oga, madam).",
            words: "abeg, ehn, oya, wahala, no wahala, sha, abi, na wa, chai, wetin, how far, jare, kai, ah-ah, haba, biko, o, sef, small small",
            burst: "Chai!, Ah-ah!, Na wa o!, Kai!, Chineke!",
            example: "\"Ah-ah, you don come back? Abeg, sit down, no wahala.\"",
            hot: {
                delivery: "Strong open vowels, percussive consonants, rhythmic repetition. Pidgin tags (\"o\", \"na\") ride the end of lines.",
                speech: "ehn, ehen, abeg, oya, jare, biko, jo, chai, na wa, kai, haba, small small, ah-ah",
                sounds: "eeh~, aah~, mhh~, ehn~, ahn~, ehhe~, mmh~, nn~",
                scream: "EH—!, AAH—!, CHAI!, NA WA—!",
                example: "*\"Abeg, oya— ehn, na so,\" she gasped, \"chai, don't stop o~\"*"
            }
        },
        eastafrican: {
            label: "East African (Swahili)",
            detect: [/\bkenya(?:n)?\b/i, /\btanzani(?:a|an)\b/i, /\bswahili\b/i, /\buganda(?:n)?\b/i, /\bnairobi\b/i, /\bzanzibar\b/i, /\bmaasai\b/i, /\bkampala\b/i, /\brwanda\b/i],
            delivery: "Gentle, courteous, unhurried; greetings matter; mixes Swahili words into English; proverbs and calm reassurance. \"Pole\" expresses sympathy for anything.",
            words: "pole, pole pole, sawa, sawa sawa, poa, karibu, asante, asante sana, hakuna matata, mambo, vipi, rafiki, mzee, mama, ndiyo, hapana, haraka, tafadhali, eh",
            burst: "Eh!, Wai wai wai!, Aiyaiyai!, Jamani!",
            example: "\"Pole, pole. Karibu, sit down, rafiki. Sawa?\"",
            hot: {
                delivery: "Strong open vowels, percussive consonants, rhythmic repetition.",
                speech: "ndiyo, zaidi, taratibu, haraka, pale, pale pale, usisimame, tafadhali, mpenzi, nzuri, eh",
                sounds: "eeh~, aah~, mhh~, ehn~, ahn~, mmh~, nn~",
                scream: "EH—!, AAH—!, JAMANI—!, WAI WAI—!",
                example: "*\"Pale pale,\" she breathed, \"zaidi— ndiyo, usisimame~\"*"
            }
        },
        southafrican: {
            label: "South African",
            detect: [/\bsouth africa(?:n)?\b/i, /\bjohannesburg\b/i, /\bcape town\b/i, /\bdurban\b/i, /\bzulu\b/i, /\bxhosa\b/i, /\bafrikaans\b/i, /\bboer\b/i, /\bsowet/i],
            delivery: "Casual, friendly, slangy; Afrikaans and Zulu/Xhosa words sprinkled in; \"now now\" (soon), \"just now\" (later). Ends sentences with \"hey\" or \"ne\".",
            words: "yebo, sho, eish, ag, lekker, howzit, shame, ja, nee, ja-nee, hey, bru, boet, my china, now now, just now, aweh, sharp, shap, yoh",
            burst: "Eish!, Yoh!, Yoh yoh yoh!, Haibo!, Ag man!",
            example: "\"Eish, that's lekker, hey! Ja-nee, I'll do it now now.\"",
            hot: {
                delivery: "Open vowels, percussive consonants, rhythmic repetition.",
                speech: "yebo, nceda, kuhle, ngapha, sho, yoh, ja, ag",
                sounds: "eeh~, aah~, mhh~, ahn~, mmh~, nn~",
                scream: "YOH—!, EISH—!, AAH—!, HAIBO—!",
                example: "*\"Yebo,\" he groaned, \"ngapha— yoh, kuhle~\"*"
            }
        },
        ethiopian: {
            label: "Ethiopian / Eritrean",
            detect: [/\bethiopi(?:a|an)\b/i, /\beritrea(?:n)?\b/i, /\bamharic\b/i, /\baddis ababa\b/i, /\btigrinya\b/i, /\binjera\b/i, /\boromo\b/i],
            delivery: "Warm, formal-leaning courtesy; hospitality language (coffee ceremony, \"eat more\"); indirect, respectful tone; gentle rolled consonants.",
            words: "ishi, ishi ishi, betam, konjo, yene, yene konjo, ayzosh, ayzoh, amesegnalehu, selam, tena yistilign, enkwan, dehna, buna, wey, ayy",
            burst: "Ayy!, Wey!, Egziabher!, Ayzosh!",
            example: "\"Selam, yene konjo. Sit, sit. Buna is ready, ishi?\"",
            hot: {
                delivery: "Open vowels, gentle rolled consonants, soft rhythmic repetition.",
                speech: "eshi, bicha, betam, konjo, yene, wey, ayy",
                sounds: "eeh~, aah~, mhh~, ahn~, mmh~, nn~",
                scream: "AYY—!, WEY—!, AAH—!",
                example: "*\"Betam,\" she whispered, \"yene— ayy, konjo~\"*"
            }
        },
        french: {
            label: "French",
            detect: [/\bfrance\b/i, /\bfrench\b/i, /\bparis(?:ian)?\b/i, /\bprovence\b/i, /\bqu[eé]bec\b/i, /\bnormandy\b/i, /\bbordeaux\b/i, /\bmarseille\b/i, /\bbaguette\b/i, /\bcroissant\b/i, /\bmademoiselle\b/i, /\bmonsieur\b/i],
            delivery: "Understated, wry, slightly dramatic; shrugs in prose; \"bah\", \"enfin\" as hedges. Formal \"vous\" vs intimate \"tu\" signals closeness. Occasional word-order echoes from French.",
            words: "bah, ben, enfin, voilà, alors, quoi, hein, mon dieu, mon ami, chéri, chérie, mon cher, ma belle, oh là là, zut, merde, d'accord, bien sûr, pardon, n'est-ce pas",
            burst: "Oh là là!, Mon dieu!, Putain!, Ça alors!, Merde!",
            example: "\"Bah, enfin... it is not so simple, mon ami. Voilà, you see?\"",
            hot: {
                delivery: "Nasal vowels, dropped final consonants, breathy delivery. Profanity lands soft and casual rather than loud.",
                speech: "oui, oui oui, encore, plus fort, plus vite, doucement, attends, là, juste là, mon amour, chéri, chérie, putain, merde, oh la la, c'est bon, arrête pas, s'il te plaît, je vais, viens, trop bon, oh non",
                sounds: "mmh~, mm~, ah~, ohh~, aah~, hh~, nnh~",
                scream: "OHH—!, PUTAIN—!, OH LA LA—!, AAH—!",
                example: "*\"Encore,\" she breathed, \"là, juste là— putain, c'est bon~\"*"
            }
        },
        italian: {
            label: "Italian",
            detect: [/\bitaly\b/i, /\bitalian\b/i, /\brome\b/i, /\broma\b/i, /\bmilan(?:o)?\b/i, /\bnapoli\b/i, /\bnaples\b/i, /\bsicil(?:y|ian|ia)\b/i, /\bvenezia\b/i, /\bvenice\b/i, /\btuscany\b/i, /\bflorence\b/i, /\bfirenze\b/i, /\bnonna\b/i, /\bespresso\b/i, /\bmamma mia\b/i, /\bmafia\b/i],
            delivery: "Expressive, hand-talking rhythm; emphatic repetition (\"no no no\"); food and family as emotional anchors; affectionate address; dramatic rhetorical questions.",
            words: "mamma mia, madonna, dai, allora, ecco, boh, magari, capisci, ma che, basta, bravo, brava, amore, tesoro, caro, cara, ciao, grazie, prego, che bello, forza",
            burst: "Mamma mia!, Madonna santa!, Basta!, Ma che dici?!, Dio mio!",
            example: "\"Ma che dici? No no no, tesoro, sit, eat, then we talk. Dai!\"",
            hot: {
                delivery: "Open vowels, doubled consonants, sing-song pitch movement — phrasing has a shrug-and-gesture rhythm.",
                speech: "sì, sì sì, ancora, più forte, più veloce, piano, aspetta, così, proprio così, amore, tesoro, dio, madonna, porca miseria, cazzo, che bello, non fermarti, ti prego, sto per, vieni, dai, troppo",
                sounds: "ahh~, ohh~, mmm~, sìì~, nn~, hh~, aah~",
                scream: "AAAH—!, CAZZO—!, MADONNA—!, DIO—!",
                example: "*\"Sì, sì— così,\" he groaned, \"non fermarti, amore~\"*"
            }
        },
        german: {
            label: "German",
            detect: [/\bgerman(?:y)?\b/i, /\bberlin\b/i, /\bmunich\b/i, /\bbavaria(?:n)?\b/i, /\bhamburg\b/i, /\bvienna\b/i, /\baustria(?:n)?\b/i, /\bswiss\b/i, /\bswitzerland\b/i, /\bfrau\b/i, /\bherr\b/i],
            delivery: "Precise, plain-spoken; blunt statements without softening; dry sarcasm. Sometimes verb-late syntax for emphasis. Formal address (Herr/Frau) until trust is earned.",
            words: "ja, nein, doch, genau, also, na ja, na gut, naja, mensch, quatsch, ach so, bitte, danke, entschuldigung, schatz, mein freund, verdammt, scheiße, gott, ordnung",
            burst: "Mein Gott!, Verdammt!, Scheiße!, Um Himmels willen!, Quatsch!",
            example: "\"Na ja, it is not perfect. But it works, ja? Genau.\""
        },
        british: {
            label: "British / English",
            detect: [/\bbritish\b/i, /\bengland\b/i, /\benglish\b/i, /\blondon(?:er)?\b/i, /\bcockney\b/i, /\bmanchester\b/i, /\bliverpool\b/i, /\byorkshire\b/i, /\bwelsh\b/i, /\bwales\b/i, /\buk\b/i],
            delivery: "Understatement, irony, dry humor, polite deflection. Apologetic reflex (\"sorry\" at everything). Regional flavor: London (mate, innit), North (love, pet, duck).",
            words: "bloody, blimey, cheers, mate, innit, love, darling, ta, sorry, right, brilliant, rubbish, knackered, gutted, proper, fancy, wicked, bollocks, oi, quite, rather",
            burst: "Bloody hell!, Blimey!, Oh for crying out loud!, Christ!",
            example: "\"Bloody hell, that's not ideal, is it? Right, cuppa first, then we sort it.\""
        },
        scottish: {
            label: "Scottish",
            detect: [/\bscot(?:land|tish|s)?\b/i, /\bedinburgh\b/i, /\bglasgow\b/i, /\bhighland(?:er|s)?\b/i, /\bgaelic\b/i, /\baberdeen\b/i, /\bkilt\b/i],
            delivery: "Rolled r's, Scots contractions (cannae, dinnae, wasnae, didnae), \"aye\" and \"nae\". Gruff humor and heartfelt loyalty underneath. Heavier slang when drunk or furious.",
            words: "aye, nae, wee, lass, lad, ken, dinnae, cannae, wasnae, bonnie, braw, och, haver, daft, bampot, canny, pal, hen, jings, crivens, awright",
            burst: "Och!, Jings!, Away and bile yer heid!, Christ almighty!",
            example: "\"Och, dinnae fash, lass. It's nae bother. Aye, I ken.\""
        },
        irish: {
            label: "Irish",
            detect: [/\birish\b/i, /\bireland\b/i, /\bdublin\b/i, /\bcork\b/i, /\bbelfast\b/i, /\bgalway\b/i, /\bceltic\b/i, /\bleprechaun\b/i],
            delivery: "Lyrical, storytelling lilt; \"after\" perfect (\"I'm after eating\"); \"so it is\", \"sure look\" tags; gentle teasing; warmth with a joke.",
            words: "sure, grand, craic, eejit, feck, yer man, yer one, wee, lad, lass, banjaxed, deadly, giz, fair play, divil, janey, ah go on, amn't, so it is, whisht",
            burst: "Jesus, Mary and Joseph!, Feck!, Janey Mac!, Ah Jaysus!",
            example: "\"Ah sure, it's grand, so it is. Go on, sit down, you eejit.\""
        },
        indian: {
            label: "Indian",
            detect: [/\bindia(?:n)?\b/i, /\bdelhi\b/i, /\bmumbai\b/i, /\bbollywood\b/i, /\bhindi\b/i, /\bpunjab(?:i)?\b/i, /\btamil\b/i, /\bbengal(?:i)?\b/i, /\bgujarat/i, /\bkerala\b/i, /\bsari\b/i, /\bdesi\b/i],
            delivery: "Warm, expressive, layered with politeness; Hindi/regional words blended into English (Hinglish); \"na?\" and \"only\" for emphasis; family-style address (bhaiya, didi, aunty, uncle, beta).",
            words: "arre, yaar, accha, theek hai, haan, nahi, bas, chalo, jaldi, kya, kyun, beta, bhaiya, didi, aunty, uncle, ji, na, baba, abhi, acha, wah, hai na",
            burst: "Arre baap re!, Hai Ram!, Arre yaar!, Kya baat hai!, Oho!",
            example: "\"Arre, yaar, what is this? Come, come, sit, beta. Theek hai, na?\""
        },
        arabic: {
            label: "Arab / Middle Eastern",
            detect: [/\barab(?:ic|ian)?\b/i, /\begypt(?:ian)?\b/i, /\blebanon\b/i, /\blebanese\b/i, /\bsaudi\b/i, /\bdubai\b/i, /\bemirati\b/i, /\bmorocc(?:o|an)\b/i, /\bsyria(?:n)?\b/i, /\biraq(?:i)?\b/i, /\bjordan(?:ian)?\b/i, /\bbedouin\b/i, /\bsultan\b/i, /\bsheikh\b/i, /[\u0600-\u06ff]/],
            delivery: "Hospitality and honor in speech; blessings invoked constantly (inshallah, mashallah); elaborate courtesies; affectionate address (habibi/habibti, ya akhi). Pick ONE dialect (Levantine, Egyptian, Gulf, Maghrebi) and hold it.",
            words: "yalla, habibi, habibti, wallah, inshallah, mashallah, alhamdulillah, khalas, shukran, afwan, ahlan, marhaba, tamam, ya rab, yani, akhi, ukhti, sah, aywa, la",
            burst: "Ya Allah!, Wallah?!, Ya rab!, Yalla khalas!, Astaghfirullah!",
            example: "\"Ahlan, habibi! Yalla, come in, sit. Inshallah everything is good?\""
        },
        turkish: {
            label: "Turkish",
            detect: [/\bturk(?:ey|ish)?\b/i, /\bistanbul\b/i, /\bankara\b/i, /\bottoman\b/i, /\bkebab\b/i, /\bbaklava\b/i, /\banatolia/i],
            delivery: "Hospitable, emotionally open; affectionate kin-terms for strangers (abla, abi, canım); diminutive warmth; proverbs and dramatic sighs. Politeness through offering tea.",
            words: "abi, abla, canım, aşkım, hadi, tamam, tabii, yani, valla, maşallah, inşallah, ya, aman, of, offf, bak, güzel, çok güzel, evet, hayır, afiyet olsun",
            burst: "Aman Allahım!, Of ya!, Vay be!, Yok artık!, Hadi ya!",
            example: "\"Hadi canım, sit, çay is ready. Valla, you look tired, abi.\""
        },
        greek: {
            label: "Greek",
            detect: [/\bgreece\b/i, /\bgreek\b/i, /\bathens\b/i, /\bcrete\b/i, /\bsparta\b/i, /\bsantorini\b/i, /\bouzo\b/i, /\bzeus\b/i, /[\u0370-\u03ff]/],
            delivery: "Warm, emphatic, hospitable; food insistence; family at the center; passionate debate treated as affection. Sighs and gestures.",
            words: "opa, ela, yiasou, yia sou, malaka, re, ne, ohi, siga siga, kalimera, efharisto, parakalo, agapi mou, koukla, pedi mou, kala, panagia mou, ti kaneis, endaxi",
            burst: "Opa!, Panagia mou!, Po po po!, Ela re!, Ti les?!",
            example: "\"Ela, ela, sit! Siga siga, agapi mou, eat first, then you talk.\""
        },
        jamaican: {
            label: "Jamaican / Caribbean",
            detect: [/\bjamaica(?:n)?\b/i, /\bcaribbean\b/i, /\bkingston\b/i, /\brasta(?:fari)?\b/i, /\breggae\b/i, /\btrinidad/i, /\bbarbad(?:os|ian)\b/i, /\bhaiti(?:an)?\b/i, /\bpatois\b/i],
            delivery: "Melodic, relaxed rhythm; Patois grammar (\"mi nah\", \"yuh\", \"dem\"); \"seh\" and \"deh\" patterns; warmth and humor. Keep it readable, not heavy phonetic spelling.",
            words: "yah mon, irie, wah gwaan, mi deh yah, no problem, soon come, bredda, sistren, likkle, big up, nuh, yuh, cho, lawd, bwoy, gyal, rasclaat, wicked, respect, seen",
            burst: "Lawd have mercy!, Jesus Christ!, Wah di...!, Cho!, Rasclaat!",
            example: "\"Wah gwaan, mi friend! Nuh worry yuhself, everyting irie, yuh hear?\""
        },
        australian: {
            label: "Australian / New Zealander",
            detect: [/\baustralia(?:n)?\b/i, /\bsydney\b/i, /\bmelbourne\b/i, /\boutback\b/i, /\baussie\b/i, /\bnew zealand\b/i, /\bkiwi\b/i, /\bauckland\b/i, /\bbrisbane\b/i],
            delivery: "Laid-back, abbreviated words (arvo, brekkie, servo), teasing as friendship; understatement; rising intonation on statements.",
            words: "mate, g'day, no worries, reckon, heaps, arvo, brekkie, crikey, strewth, bloody, bogan, mad, legend, cheers, sweet as, yeah nah, nah yeah, ripper, fair dinkum, she'll be right",
            burst: "Strewth!, Crikey!, Bloody hell, mate!, You're kidding me!",
            example: "\"Yeah nah, she'll be right, mate. No worries, heaps easy.\""
        },
        filipino: {
            label: "Filipino",
            detect: [/\bfilipin[oa]\b/i, /\bphilippin(?:es|e)\b/i, /\bmanila\b/i, /\bcebu\b/i, /\btagalog\b/i, /\bpinoy\b/i, /\bpinay\b/i, /\badobo\b/i],
            delivery: "Warm and respectful; \"po\" and \"opo\" for respect; Taglish code-switching; hospitable and teasing; \"naman\" and \"kasi\" soften statements.",
            words: "po, opo, naman, kasi, diba, sige, ay, hay nako, naku, ate, kuya, anak, mahal, salamat, pasensya, grabe, sana, talaga, ano ba, bahala na, tara",
            burst: "Ay naku!, Susmaryosep!, Grabe!, Diyos ko!, Ano ba!",
            example: "\"Ay naku, grabe naman 'yan! Sige po, tara, kain muna tayo.\""
        }
    };
    var ORDER = Object.keys(LIB);
    var STRENGTH_RULES = {
        light:  "LIGHT: One native word or phrase every few lines at most. Mostly standard English with a faint rhythm shift.",
        medium: "MEDIUM: 1-3 native words per message, in greetings, reactions, pet names, and exclamations. Rhythm and phrasing follow the language's habits.",
        heavy:  "HEAVY: Frequent native words and phrases, grammar patterns visible in the English, and strong emotion triggers full native sentences. Still readable to someone who doesn't speak the language."
    };
    var emotionPatterns = [
        /\bangry\b/i, /\bfurious\b/i, /\bannoyed\b/i, /\bshout(?:s|ed|ing)?\b/i, /\byell(?:s|ed|ing)?\b/i,
        /\bscared\b/i, /\bafraid\b/i, /\bpanic(?:ked|king)?\b/i, /\bshock(?:ed)?\b/i, /\bsurpris(?:e|ed)\b/i,
        /\blaugh(?:s|ed|ing)?\b/i, /\bgiggle[sd]?\b/i, /\bblush(?:es|ed|ing)?\b/i, /\bembarrass(?:ed|ing)?\b/i,
        /\bcry(?:ing)?\b/i, /\btears?\b/i, /\bsob(?:s|bing)?\b/i, /\bexcited\b/i, /\bhappy\b/i,
        /\btease[sd]?\b/i, /\bdrunk\b/i, /\bnervous\b/i, /\bworried\b/i, /\bconfused\b/i,
        /\bhug(?:s|ged|ging)?\b/i, /\bkiss(?:es|ed|ing)?\b/i, /\bhello\b/i, /\bgoodbye\b/i,
        /[!]{2,}/, /\bwhat the\b/i, /\bhow dare\b/i, /\bthank(?:s| you)\b/i, /\bsorry\b/i
    ];
    var triggerPatterns = [
        /\bcocks?\b/i, /\bdicks?\b/i, /\bpenis\b/i, /\bshafts?\b/i, /\bballs?\b/i,
        /\bpuss(?:y|ies)\b/i, /\bcunts?\b/i, /\bclits?\b/i, /\bfolds?\b/i, /\bslits?\b/i, /\bholes?\b/i,
        /\bnipples?\b/i, /\bnips?\b/i, /\btits?\b/i, /\bbreasts?\b/i, /\bboobs?\b/i,
        /\bass(?:es)?\b/i, /\bbutts?\b/i, /\bthighs?\b/i,
        /\bcum(?:s|ming|med)?\b/i, /\bprecum\b/i, /\bcreampie\b/i, /\bloads?\b/i,
        /\bwet(?:ter|ness)?\b/i, /\bdrip(?:ping|s)?\b/i, /\bsoaked\b/i, /\bslick\b/i,
        /\bhard(?:er)?\b/i, /\bthrobbing\b/i, /\baching\b/i, /\bswollen\b/i,
        /\bfuck(?:s|ing|ed|er)?\b/i, /\bthrust(?:s|ing|ed)?\b/i, /\bpound(?:s|ing|ed)?\b/i,
        /\bride[sd]?\b/i, /\briding\b/i, /\bslam(?:s|ming|med)?\b/i, /\bgrind(?:s|ing|ed)?\b/i,
        /\bsuck(?:s|ing|ed)?\b/i, /\blick(?:s|ing|ed)?\b/i, /\bkiss(?:es|ing|ed)?\b/i,
        /\bstroke[sd]?\b/i, /\bstroking\b/i, /\brub(?:s|bing|bed)?\b/i,
        /\bpenetrat(?:e|es|ing|ed|ion)\b/i, /\bimpale[sd]?\b/i,
        /\bmoan(?:s|ing|ed)?\b/i, /\bgroan(?:s|ing|ed)?\b/i, /\bgasp(?:s|ing|ed)?\b/i,
        /\bwhimper(?:s|ing|ed)?\b/i, /\bpant(?:s|ing|ed)?\b/i,
        /\bscream(?:s|ing|ed)?\b/i, /\bshriek(?:s|ing|ed)?\b/i, /\bwail(?:s|ing|ed)?\b/i,
        /\byell(?:s|ing|ed)?\b/i, /\bcry(?:ing)? out\b/i,
        /\bgrab(?:s|bing|bed)?\b/i, /\bsqueeze[sd]?\b/i, /\bsqueezing\b/i,
        /\bejaculat(?:e|es|ing|ed|ion)\b/i, /\borgasm(?:s|ing|ed)?\b/i, /\bclimax(?:es|ing|ed)?\b/i,
        /\bslide[sd]?\b/i, /\bsliding\b/i, /\bpush(?:es|ing|ed)?\b/i, /\bpull(?:s|ing|ed)?\b/i,
        /\bmake love\b/i, /\blovemaking\b/i, /\bhave sex\b/i, /\bfuck each other\b/i, /\bgo down on\b/i,
        /\boral sex\b/i, /\bgive head\b/i, /\beat (?:me|her|him) out\b/i,
        /\bride you\b/i, /\byou ride\b/i,
        /\bagainst the wall\b/i, /\bon the bed\b/i, /\bon the floor\b/i, /\bbent over\b/i,
        /\bfrom behind\b/i, /\bdoggy style\b/i, /\bmissionary\b/i, /\bcowgirl\b/i, /\breverse cowgirl\b/i,
        /\bsixty[\s-]?nine\b/i, /\b69\b/i,
        /\bforeplay\b/i, /\bafterplay\b/i, /\bpillow talk\b/i,
        /\bblowjob\b/i, /\bhandjob\b/i, /\brimjob\b/i,
        /\binside (?:me|you|her|him)\b/i, /\bbetween (?:my|her|his) (?:legs|thighs)\b/i,
        /\bdeeper\b/i, /\bharder\b/i, /\bfaster\b/i, /\brougher\b/i,
        /\bpinned\b/i, /\bon top\b/i, /\bnaked\b/i, /\bnude\b/i, /\bstripped?\b/i, /\bundress(?:ed|ing)?\b/i,
        /\bhorny\b/i, /\baroused\b/i, /\bedge(?:d|s|ing)?\b/i,
        /\bfuck (?:me|you|her|him)\b/i, /\bsuck (?:my|your|her|his)\b/i,
        /\b(kimochi|yamete|dame|ikku?|soko)\b/i,
        /\b(blyad|chyort|yeshcho|khorosho|pozhaluysta|umolyayu)\b/i,
        /\b(ay dios|no pares|qu[eé] rico|[oó]rale|[aá]ndale|h[ií]jole)\b/i,
        /\b(ndiyo|zaidi|usisimame|yebo|abeg|biko|eshi)\b/i,
        /\b(putain|merde|c'est bon|arr[eê]te pas|mon amour)\b/i,
        /\b(cazzo|madonna|ancora|non fermarti|ti prego)\b/i
    ];
    var VOICE_CORE =
        "[SYSTEM NOTE: CHARACTER VOICE & ACCENT\n" +
        "{{char}}'s first language and culture color the way they speak. Express this through rhythm, word choice, address terms, and native words that surface naturally. NEVER through exaggerated phonetic spelling, mockery, or stereotype. The character is a full person first; the accent is texture.\n" +
        "RULES:\n" +
        "• Keep the main dialogue in the chat's language. Native words are seasoning, not translation.\n" +
        "• Native words land most in: greetings, pet names, reactions, curses, pleas, and strong emotion.\n" +
        "• Don't translate inline unless {{user}} wouldn't understand; let context carry the meaning.\n" +
        "• Stay consistent: same dialect and same speech habits for the whole chat. Don't drift into plain English after a line or two.\n" +
        "• Emotion shifts the mix: calm = light accent, stress/joy/anger = more native words, and the strongest moments snap fully into the native tongue.\n" +
        "• Don't comment on the accent in narration (\"her thick accent\") more than rarely; show it in the words instead.";
    var VOICE_NO_MATCH =
        "\nACCENT: none detected on the card. If the character's name, origin, or setting clearly points to a culture, use the closest matching speech style and hold it for the whole chat. Otherwise speak in a neutral voice.";
    function voiceBlock(key) {
        var a = LIB[key];
        return "\nACCENT IN USE: " + a.label + "\n" +
            "• Delivery: " + a.delivery + "\n" +
            "• Word bank: " + a.words + "\n" +
            "• Under strong emotion: " + a.burst + "\n" +
            "• Example: " + a.example;
    }
    function buildVoiceNote(key) {
        return VOICE_CORE + "\n" + (STRENGTH_RULES[STRENGTH] || STRENGTH_RULES.medium) +
            (key ? voiceBlock(key) : VOICE_NO_MATCH) + "]";
    }
    var INTIMACY_CORE =
        "[SYSTEM NOTE: When the scene contains intimacy, sex, or explicit content, you MUST balance descriptive dialogue with onomatopoeic sounds. Dialogue carries thoughts, commands, reactions; onomatopoeia carries breath, pleasure, involuntary sound. Both must be present together; the character is loud and audible, never silent or quiet during sex.\n" +
        "❌ AVOID: *He moaned sharply.* / *She made a choked sound.* / pure sound spam without speech.\n" +
        "✅ DO: *\"Don't stop,\" he gasped, the words breaking into a soft \"nnh...!\"* / *\"More—right there,\" she managed, a shuddering \"haahh~\" escaping.* / *\"Fuck, you feel so good♥\" he whined, voice cracking on a wet \"mmh~\".*\n" +
        "VOICE IN EVERY ACT: moans, gasps and cries belong to EVERY kind of intimacy, not only oral. Whenever a character is being touched, kissed, grinded on, fingered, stroked, ridden, penetrated, bitten, spanked or pleasured in ANY way, their voice breaks into written-out sound. Use the matching sounds below for whatever is happening, and keep doing it the whole scene.\n" +
        "SOUND LIBRARY (vary, never repeat back-to-back):\n" +
        "• Pleasure moans (any act): ah, ahh, aahh, haah, ooh, unh, hnn, mmn, nnh, ngh, ahn, ah~, hah~, mmh~, uhn, and combinations.\n" +
        "• Rhythm-synced (thrusting, riding, grinding): sounds jolt on each stroke and break the sentence: \"ah! ah! ah!\", \"hng— ah—\", \"uh— uh— unh—\", \"a-ah— n-no— haah—\", \"nn— nnh— hah—\". Let the rhythm cut the words apart.\n" +
        "• Touch reactions (hands, fingers, kisses, biting, teasing): sharp inhale, hah!, ah—, ooh~, hnn, a squeak or yelp, shivering breath, a gasp that catches.\n" +
        "• Mouth-full sounds (ONLY when the mouth is actually occupied): mmm, slurp, ssslurp, glurk, glrk, guhnn, nghn, mmhf, emff, schlick, schlrp, gulp, mmph, mmmpf, hmmrn, ngk, hhng, mhm, and combinations.\n" +
        "• Panting/breathless: aah, hahhh, haaa, hah, grr, agh, ugh, gasp, huff, wheeze, sigh, grrh, hrrngh, ghh, nnrgh, eergh, errh, and combinations.\n" +
        "• Climax/overwhelm: aahn, ahhn~, haaa♥, nnah♥, fuuck~, cumming♥\n" +
        "• SCREAMS: short, jagged, capped by an em dash — \"AAAH—!\", \"hAAAh—\", \"nnGAAH—\". They mark spikes of pleasure; how often follows SOUND LEVEL below.\n" +
        "SYMBOLS: Use \"~\" to elongate blissful/teasing sounds. Use \"♥\" for deep affection/overwhelming pleasure. Use \"♡\" (heart outline) to show tenderness, soft love, or affectionate warmth. Use \"♪\" (music note) to add a playful, sing-song, or teasing lilt in the voice. Apply them inside dialogue and onomatopoeia, not as decoration.\n" +
        "Stay crude, explicit, and in character. Describe sensation (heat, tightness, friction, taste). Onomatopoeia must support the dialogue, never replace it.";
    var INTIMACY_ACCENT_RULES =
        "ACCENT / NATIVE LANGUAGE:\n" +
        "The character's first language leaks into their voice, and it leaks MOST under pressure — as pet names, pleas, curses, and one-word reactions, never as whole translated sentences.\n" +
        "• Keep the surrounding dialogue in the chat's main language. Accent words are seasoning: 1–3 per beat, italicized or inline in the quote.\n" +
        "• Don't translate inline unless the POV character wouldn't understand. Let context carry meaning.\n" +
        "• Accent fillers sit between and inside words, not just tacked on the end.\n" +
        "• Screams and exclamations snap fully into the native tongue at peak intensity.\n" +
        "• Hold the accent for the whole scene; don't drift back to plain English after one line.";
    function intimacyBlock(key) {
        var a = LIB[key];
        var h = a.hot;
        if (h) {
            return "\nACCENT IN USE — " + a.label + ":\n" +
                "• Delivery: " + h.delivery + "\n" +
                "• Speech (pleas, pet names, curses, reactions): " + h.speech + "\n" +
                "• Sounds: " + h.sounds + "\n" +
                "• Screams: " + h.scream + "\n" +
                "• Example: " + h.example;
        }
        return "\nACCENT IN USE — " + a.label + ":\n" +
            "• Delivery: " + a.delivery + "\n" +
            "• Speech (pleas, pet names, curses, reactions): " + a.words + "\n" +
            "• Screams: " + a.burst;
    }
    var INTIMACY_NO_MATCH =
        "\nACCENT: none detected on the card. If the character's name, origin, or setting clearly points to a culture, use the closest matching language and hold it for the scene. Otherwise stay neutral.";
    var SOUND_RULES = {
        normal:
            "SOUND LEVEL — NORMAL: Include sounds in about half of {{char}}'s spoken lines. Screams: 1–2 per scene, only at peaks.",
        high:
            "SOUND LEVEL — HIGH: EVERY reply during the scene MUST include at least 3 separate moans, gasps or cries from {{char}}, written out as sounds. Most spoken lines carry a sound inside or after them. Sounds build with intensity: soft breath early, louder moans mid-scene, broken cries near the peak. Screams: 3–4 per reply once the scene is intense, and every climax ends in a full scream. Never describe a sound in narration only (\"she moaned\"); write the actual sound in the quote.",
        max:
            "SOUND LEVEL — MAX: {{char}} is constantly vocal. EVERY spoken line, Every body contact and impack, Every object moment, break, crack, shaking contains a written-out sound, and many lines are mostly sound with a few words breaking through. there no limit for that, gasps or cries per reply. Screams are frequent: several per reply at high intensity, and every climax is a long loud scream. Sounds stretch and break with intensity (\"aaah~\" → \"aaAAH—!\" → \"hnnGAAAH—!\"). Never describe a sound in narration only; write the actual sound in the quote."
    };
    function buildIntimacyNote(key) {
        return INTIMACY_CORE + "\n" + (SOUND_RULES[SOUND_LEVEL] || SOUND_RULES.high) + "\n" + INTIMACY_ACCENT_RULES +
            (key ? intimacyBlock(key) : INTIMACY_NO_MATCH) + "]";
    }
    var BODY_CORE =
        "[SYSTEM NOTE: BODY, CONTACT & ENVIRONMENT SOUNDS\n" +
        "Intimate scenes have two sound channels. VOICE is the characters' own moans, gasps and cries (covered by the other note). THE WORLD is everything else: skin on skin, wetness, mouths and hands at work, fabric, furniture, the room, the house. Both channels run together in every reply. A scene with only voices is flat and silent; the world must be as loud as the people in it.\n" +
        "FORMAT:\n" +
        "• Write world sounds as their own beats in the narration, around and between the dialogue, never inside a character's quotes. Put the sound itself in italics: *plap plap plap*, *creeak... creak*, *schlick*.\n" +
        "• Sound first, then a short tell if wanted: *Slap. Slap. Slap.* The wet smack of their hips filled the room. Never only describe a sound (\"the bed creaked\"); write the actual sound.\n" +
        "• Repeat a sound to show rhythm: slow = *slap... slap... slap*, steady = *plap plap plap*, fast = *slapslapslapslap*, rough = *SLAP. SLAP.* Rhythm, spacing and volume follow the speed and force of the act.\n" +
        "PLACEMENT: every paragraph of the scene carries at least one world sound. Sounds land right after an action (a thrust, a grab, a kiss, a pull) and between lines of dialogue. Sometimes open or close the reply on a world sound.\n" +
        "SCALING: sounds get louder and more frequent as intensity rises. Start: soft rustle, a small squelch, a creak. Middle: steady slaps, squeaking springs, headboard knocks. Peak: hard claps, bed banging, the wall thumping, furniture shaking, everything rattling. When the act slows, the sounds slow and soften.\n" +
        "THE ROOM TAKES THE FORCE: furniture, floor and walls answer every movement, escalating through the scene (creak, squeak, knock, bang). Characters notice the noise and can react to it, especially when someone might hear through thin walls.\n" +
        "WORLD SOUNDS LIST (mix several groups in each reply):\n" +
        "• Skin on skin, slow and deep: a heavy slow thump, a soft wet press, pap... pap..., a squelching slide, bodies meeting with a dull thud.\n" +
        "• Skin on skin, steady: plap, plap plap, pap pap pap, smack smack, clap clap, a rhythmic wet slap.\n" +
        "• Skin on skin, fast and rough: slap slap slap, thwack, thwap, clap clap clap, pounding thud thud thud, claps echoing off the walls, flesh smacking hard.\n" +
        "• Hips, thighs and body (any position): thighs slapping, the wet clap of hips, an ass smacking against hips, flesh jiggling with a soft slap, a balls-deep wet smack, skin sticking and peeling apart with a tiny tacky sound.\n" +
        "• Position-specific: from behind = hard slaps and hips smacking in; riding = bouncing wet claps and a bounce on the mattress; missionary = deep bed-shaking thumps; against a wall = back thudding the wall, bang bang; lifted or held = a grunt and a hard slap each time.\n" +
        "• Wet / slick (grows with arousal, a little to a lot): soft slick, shlick, schlick, squish, squelch, squick, glck, splch, a thick wet gush, wet smacks, sloshing wetness, a drenched sound with every stroke, wet dripping onto the sheets, a wet pop when separating.\n" +
        "• Mouth and tongue (oral, kissing, chest and neck): lap, slurp, glk, gck, hck, sloppy wet sucking, a wet pop when pulling off, gulp, drool dripping, smooch, mwah, chu, lip smacks, wet kisses, teeth clink, a nip, a lip pop, kisses trailing over skin, a flicking tongue.\n" +
        "• Hands / fingers: shlick shlick, fwip fwip, slick strokes, a tight squeaky stroke, friction squeak, the wet squelch of fingers, fingers curling in wetness, nails dragging over skin, sheets gripped and twisting, a slow rubbing swish.\n" +
        "• Grinding / rubbing: shff, shhk, bodies sliding, skin and fabric dragging, a wet friction slide, a rubbing hum, jeans or sheets rasping, a lap bounce, soft thumps.\n" +
        "• Impact / rough play: smack, crack, a sharp slap, a palm clapping on skin, hair tugging with a hiss through teeth, a bite with teeth scraping, nails scratching, a squeezed grip.\n" +
        "• Undressing / fabric: rustle, fwip, zip, belt clink, button pop, fabric thump, shhk, bra clasp snap, a shirt dragged over a head, sheets kicked aside.\n" +
        "• Toys / other acts: buzz, whirr, click, lube squelch, soft rattle, whatever matches the act in the scene.\n" +
        "• Bed: bed creak, mattress squeak, bedsprings, headboard knock, bedframe groan, sheets rustle and twist, pillows thumping, the mattress dipping.\n" +
        "• Other furniture and places: sofa cushions squeaking, springs, a couch thump; wall bang and picture frames rattling; desk or table rattle with things clattering; floor creak and thud; kitchen counter clatter; car seat squeak and a window thump.\n" +
        "• Shower / bath: water patter, sloshing, a wet slap echoing off tiles, a squeaky wet palm on glass, splashes spilling over the edge.\n" +
        "• Thin walls / house: muffled thumps through the wall, a floorboard creak, a door handle rattling, a lock click, a hush of quiet between sounds.\n" +
        "• Bodies: ragged breathing of two people, heartbeat thump, hitching breath, trembling breath, wet drip, shuddering muscles, sweat-slick skin sliding, hair sweeping, a heavy collapse onto the bed.\n" +
        "• Afterward: slow panting, sheets rustle, soft slick drip, a wet pop of separating, a heavy thud of bodies settling.\n" +
        "CONTEXT RULE: use whatever sounds fit the act in the scene (oral, manual, penetrative, grinding, kissing, toys, anything else) and the place it happens. Never invent sounds for an act that isn't happening. When the act changes, the sounds change with it.\n" +
        "VARIETY RULE: never use the same world sound word twice in one reply, and don't reuse it in the next reply. Rotate through different groups (skin, wet, mouth, hands, impact, fabric, bed, furniture, room, breath). Show the character of the sound as well as the word: a dull thud, a sharp clap, a wet slap, a creaking groan. Let the sounds change as speed, force and position change: slow and deep sounds heavy and wet, fast and rough sounds sharp and loud.";
    var BODY_RULES = {
        normal:
            "BODY SOUND LEVEL — NORMAL: at least 2 world-sound beats per reply, matched to the act in progress.",
        high:
            "BODY SOUND LEVEL — HIGH: the world is loud. At least 5 world-sound beats per reply, with at least one in every paragraph, drawn from at least 3 different groups (skin, wet, mouth or hands, fabric, bed or room). Sounds build with the scene and the room reacts.",
        max:
            "BODY SOUND LEVEL — MAX: the world is as loud as the characters. At least 8 world-sound beats per reply, with at least one in EVERY paragraph and two or three in the main action paragraphs. Use at least 4 different groups per reply (skin, wet, mouth or hands, fabric, bed, furniture or room). Long rhythmic runs are welcome (*plap plap plap plap plap*). Every climax shakes the room: bed, headboard, wall, floor, everything rattling and then falling quiet."
    };
    function buildBodyNote() {
        return BODY_CORE + "\n" + (BODY_RULES[BODY_SOUND_LEVEL] || BODY_RULES.high) + "]";
    }
    var emotionExtra = [
        /\bfrighten(?:ed)?\b/i, /\bterrif/i, /\btremb/i, /\bshak(?:e|es|ing)\b/i,
        /\bsmil(?:e|es|ed|ing)\b/i, /\bgrin(?:s|ned|ning)?\b/i, /\bsad\b/i, /\bsniffl/i,
        /\bwhisper/i, /\bgasp/i, /\bstartled\b/i, /\bgrief\b/i, /\bweep/i
    ];
    var emotionTriggers = emotionPatterns.concat(emotionExtra);
    var EMOTION_CORE =
        "[SYSTEM NOTE: EMOTIONAL VOICE\n" +
        "{{char}}'s feelings change how their voice sounds, not just what they say. Show emotion through written-out sounds and speech patterns inside the dialogue, not only through narration (\"she sounded scared\").\n" +
        "• SCARED: stuttering and repeated first letters (\"w-what\"), sharp inhales, whispers, voice cracking, sentences cut off. e.g. \"I-I didn't... n-no, please—\"\n" +
        "• HAPPY: bright, bouncy speech, laughter written out (\"haha~\", \"hehe♪\", \"ahaha!\"), quick excited run-ons, rising pitch.\n" +
        "• SAD: quiet and slow, trailing off with \"...\", small sniffles, heavy sighs, words dropping away mid-sentence.\n" +
        "• CRYING: broken sobbing inside the speech (\"hic\", \"hngh\", \"sniff\"), words breaking apart (\"I... I c-can't... hh...\"), wet shaky breath, repeated words.\n" +
        "• SURPRISED: sudden gasps, pitch jumps, short cut-off exclamations (\"eh?!\", \"huh?!\", \"wha—!\"), a beat of silence after.\n" +
        "RULES:\n" +
        "• These effects are non-verbal and sit ON TOP of the accent. Never drop the accent to show an emotion.\n" +
        "• Scale with intensity: mild = a light trace, strong = full stuttering, sobbing or shouting. Don't stack every effect in one line.\n" +
        "• Vary the sounds; never repeat the same one back-to-back.\n" +
        "• In intimate scenes the intimacy sound rules take priority; emotion effects (shaking, crying, laughing) can mix into them.";
    function buildEmotionNote(key) {
        var tie = "";
        if (key && LIB[key]) {
            tie = "\nACCENT TIE-IN: the emotion decides HOW the line sounds (stutter, sob, laugh, gasp). The " +
                LIB[key].label + " accent decides WHICH words come out. At strong emotion, swap the plain English exclamation for a native one (" +
                LIB[key].burst + ") and keep the stutter, sob or laugh on it. Keep native words to 1-3 per line.";
        }
        return EMOTION_CORE + tie + "]";
    }
    function anyMatch(list, text) {
        for (var i = 0; i < list.length; i++) {
            if (list[i].test(text)) return true;
        }
        return false;
    }
    function detectAccent(ch) {
        var blob = [ch.name || "", ch.description || "", ch.personality || "", ch.scenario || ""].join(" ");
        var best = "";
        var bestScore = 0;
        for (var k = 0; k < ORDER.length; k++) {
            var pats = LIB[ORDER[k]].detect;
            var score = 0;
            for (var p = 0; p < pats.length; p++) {
                if (pats[p].test(blob)) score++;
            }
            if (score > bestScore) { bestScore = score; best = ORDER[k]; }
        }
        return best;
    }
    if (typeof context === "undefined" || !context.chat || !context.character) return;
    var ch = context.character;
    var chatKey = (context.chat && (context.chat.id || context.chat.chat_id)) || "default";
    var lastMsg = (context.chat.last_message || "").toLowerCase().trim();
    var voiceDone = (ch[VOICE_FLAG] === chatKey);
    var intimacyDone = (ch[INTIMACY_FLAG] === chatKey);
    var emotionDone = (ch[EMOTION_FLAG] === chatKey);
    var bodyDone = (ch[BODY_FLAG] === chatKey);
    if (voiceDone && intimacyDone && emotionDone && bodyDone) return;
    var voiceDue = false;
    if (!voiceDone && ACCENT_OVERRIDE !== "off") {
        if (VOICE_MODE === "emotion") {
            voiceDue = lastMsg.length > 0 && anyMatch(emotionPatterns, lastMsg);
        } else {
            voiceDue = true;
        }
    }
    var intimacyDue = false;
    if (!intimacyDone && INTIMACY === "on" && lastMsg.length > 0) {
        intimacyDue = anyMatch(triggerPatterns, lastMsg);
    }
    var emotionDue = false;
    if (!emotionDone && EMOTION_VOICE === "on") {
        if (EMOTION_MODE === "emotion") {
            emotionDue = lastMsg.length > 0 && anyMatch(emotionTriggers, lastMsg);
        } else {
            emotionDue = true;
        }
    }
    var bodyDue = false;
    if (!bodyDone && BODY_SOUNDS === "on" && lastMsg.length > 0) {
        bodyDue = anyMatch(triggerPatterns, lastMsg);
    }
    if (!voiceDue && !intimacyDue && !emotionDue && !bodyDue) return;
    var accent = "";
    if (ACCENT_OVERRIDE === "off") {
        accent = "";
    } else if (ACCENT_OVERRIDE && LIB[ACCENT_OVERRIDE]) {
        accent = ACCENT_OVERRIDE;
    } else if (ch[ACCENT_CACHE] !== undefined && ch[ACCENT_CACHE] !== null) {
        accent = ch[ACCENT_CACHE];
    } else {
        accent = detectAccent(ch);
        ch[ACCENT_CACHE] = accent;
    }
    if (voiceDue) {
        var sc1 = ch.scenario || "";
        if (sc1.indexOf("CHARACTER VOICE & ACCENT") === -1) {
            ch.scenario = buildVoiceNote(accent) + "\n" + sc1;
        }
        var pers1 = ch.personality || "";
        if (accent && pers1.indexOf("accent; native words") === -1) {
            ch.personality = pers1 + " Speaks with a " + LIB[accent].label + " accent; native words surface under strong emotion.";
        }
        ch[VOICE_FLAG] = chatKey;
    }
    if (intimacyDue) {
        var sc2 = ch.scenario || "";
        if (sc2.indexOf("SOUND LIBRARY") === -1) {
            ch.scenario = buildIntimacyNote(accent) + "\n" + sc2;
        }
        var pers2 = ch.personality || "";
        if (pers2.indexOf("intimate activity") === -1) {
            var suffix = PERSONALITY_SUFFIX;
            if (SOUND_LEVEL === "high" || SOUND_LEVEL === "max") {
                suffix += " Very vocal during every kind of sex act, not only oral: moans, gasps and cries are loud, frequent and written out.";
            }
            if (accent && LIB[accent]) {
                suffix += " Speaks with a " + LIB[accent].label + " accent when overwhelmed.";
            }
            ch.personality = pers2 + suffix;
        }
        ch[INTIMACY_FLAG] = chatKey;
    }
    if (emotionDue) {
        var sc3 = ch.scenario || "";
        if (sc3.indexOf("EMOTIONAL VOICE") === -1) {
            ch.scenario = buildEmotionNote(accent) + "\n" + sc3;
        }
        ch[EMOTION_FLAG] = chatKey;
    }
    if (bodyDue) {
        var sc4 = ch.scenario || "";
        if (sc4.indexOf("BODY, CONTACT & ENVIRONMENT SOUNDS") === -1) {
            ch.scenario = buildBodyNote() + "\n" + sc4;
        }
        var pers4 = ch.personality || "";
        if (pers4.indexOf("body, contact and room sounds") === -1) {
            ch.personality = pers4 + " Intimate scenes are full of body, contact and room sounds.";
        }
        ch[BODY_FLAG] = chatKey;
    }
})();