Reference
Everything on context, and every setting your code can depend on, and everything a game gets. A name in code is written exactly like that, capitals included.
Apart from ordinary JavaScript and console.log, what isn’t on this page doesn’t exist. If you found it in an older script or an answer from a chatbot, look here first.
The part Script settings isn’t code. Those are the switches and fields under Configure.
context.character#
context.character.name#
string
The bot's name. A change is ignored.
context.character.chat_name#
string
The name the bot goes by in chat; its name when it has no other. A change is ignored.
context.character.personality#
string
The bot's personality text. One of the three strings copied back: what the script leaves here is what the model reads, for this run only. Usually added to with +=.
Limits. Must stay a string, or the change is ignored.
context.character.scenario#
string
The bot's scenario text. Copied back like personality.
context.character.example_dialogs#
string
The bot's example dialogs text. Copied back like personality.
context.chat#
context.chat.last_message#
string
The newest message in the chat, whoever wrote it; '' when there is none. Usually the user's, but the bot's own reply when the user continues it.
context.chat.last_user_message#
string
The user's own newest message, however far back; '' when there is none. Read what the user said from here, as a whole: a single word in it does not tell what they meant.
context.chat.picked_choice#
string | null
The name of the choice the user picked, when their newest message is one a script offered under the reply before it (see place 'choice' in context.scene.on); null when they wrote their own. Let what costs something or cannot be taken back depend on it.
context.chat.heard_cue#
string | null
The name of the last cue the bot's newest reply reached (see place 'cue' in context.scene.on); null when it reached none. Set your state from it, so that the scene stays as the reply left it.
context.chat.luck#
number[]
Six random numbers from 0 up to 1, the same each time one message is answered and new for the next message. Roll with them instead of Math.random(), so that regenerating a reply does not roll again: 1 + Math.floor(context.chat.luck[0] * 20) is a d20.
context.chat.last_messages#
Array<{ is_bot: boolean, date?: string, message: string }>
The newest messages, oldest first, so the last item is the newest. date is an ISO date string and is missing on a message that has none.
Limits. As many as the depth setting: 3 by default, 10 at most.
context.chat.mode#
'new' | 'regenerate' | 'continue' | 'summary' | 'suggestion' | 'opening' | 'arrive' | undefined
What this run is for: a new reply, a regenerated one, a continued one, a memory summary, a suggestion written for the user, an opening: the reply the bot writes first when the user comes back after being away (see the moments setting), or arrive: a new chat was just opened on its greeting and no reply is written (see the arrive setting). Missing when the request does not say.
context.chat.message_count#
number
How many messages this chat has, from both sides. It is not a count of turns. An app that sends only the end of a long chat counts only that part.
context.chat.first_message_date#
string | undefined
The date of the first message of this chat, as an ISO date string. In an app that sends only the end of a long chat, of the oldest message it sent. Missing when no message has a date.
context.chat.last_bot_message_date#
string | undefined
The date of the bot's newest message, as an ISO date string. Missing when the bot has none with a date.
context.chat.persona_name#
string | null
The name the user goes by in this chat: their persona's, or the one on their profile when they use none; null when that is empty. It is their username only where they use that as their name, and a script never gets an account id.
context.chat.user_name#
string
The old name for context.chat.persona_name, with the same value, or 'Anon' where that is null. Kept for older scripts: read context.chat.persona_name instead.
context.chat.profiles#
Array<{ name: string, type: 'profile' | 'persona' }> | undefined
The names the user's messages in this chat were written under, from a profile or a persona; before the first message, the name the user goes by. Missing when the request carried none.
context.chat.contextLength#
number
The size, in tokens, of the context window the prompt is built for.
context.state#
context.state#
Record<string, unknown>
This script's memory for this chat: a plain object the script reads and changes in place. It follows the story, so a regenerated reply starts from the state before the reply it replaces. Setting it to null empties it.
Turn on Chat state first: Configure → Behavior.
Limits. 4,096 bytes as JSON for one script and 8,192 for all scripts on the bot. A write that is over, or is not an object, is dropped and the old state stays. Kept only on a new or regenerated reply and on an opening, and only on the website: in the phone apps every reply starts from {}.
context.save#
context.save#
Record<string, unknown>
This script's save for this user on this bot, shared by all their chats with it. It outlives a chat and does not go back when a reply is regenerated. Setting it to null empties it.
Turn on Player save first: Configure → Behavior.
Limits. 16,384 bytes as JSON for one script and 65,536 for all scripts on the bot. A write that is over, or is not an object, is dropped. Stored only on a new reply.
context.board#
context.board#
{ top: number[], players: number, best: number | null, rank: number | null }
This script's anonymous leaderboard on this bot, numbers only: the best scores highest first, how many players have one, and this user's best score and rank (1 is first; both null until they have a score).
Turn on Score board first: Configure → Behavior.
Limits. top holds at most 10 scores.
context.board.score#
number
Set it to submit this user's score. The board keeps the higher of it and their best.
Turn on Score board first: Configure → Behavior.
Limits. A whole number from 0 to 1,000,000,000; anything else is dropped. Submitted only on a new reply.
context.scene#
context.scene#
{ record: object, set?: object, on?: object[] } | undefined
The scene: a small record of what is true in this chat, shared by every code script on the bot, and the list of what is on because of it. It needs no switch but it is not there in every chat, so test if (context.scene) first.
Limits. Missing when the scene is switched off on the platform or the app did not send chat state. A lorebook never gets it.
context.scene.record#
Record<string, boolean | number | string>
What is true now, as the last reply left it. It is a copy: changing it does nothing, write through set.
context.scene.set#
Record<string, boolean | number | string | null>
The fields to write: context.scene.set = { place: 'harbor', trust: 7, door_open: true }. null removes a field. Every script's writes are applied in the order the scripts are attached.
Limits. A value is true or false, a number (kept within plus or minus 1,000,000,000 and rounded to 3 decimals) or one word. A field name and a word are 1 to 32 lowercase letters, digits and underscores, starting with a letter: no capitals, no spaces. The record holds 12 fields and 600 bytes. A field that breaks a rule is dropped and the rest are kept: the reply goes on, and the owner of the script gets a warning in the test panel. Kept only on a new or regenerated reply and on an opening.
context.scene.on#
Array<{ place: 'bed' | 'pinned' | 'mood' | 'title' | 'tracker' | 'waiting' | 'roll' | 'cue' | 'choice', name: string, when?: Record<string, boolean | number | string>, phone?: string[], label?: string, max?: number, title?: string, subtitle?: string, ending?: boolean, sides?: number, rolls?: number[], bonus?: number, target?: number, text?: string, hint?: string, locked?: string, words?: string[], mood?: string, sound?: string }>
Explained on its own page.
context.games#
context.games#
Array<object>
Explained on its own page.
context.media#
context.media#
Array<{ name: string, show?: boolean, description?: string, title?: string, loop?: boolean, captions?: boolean }>
The script's assets a reply may play or show, by asset name, set on every run. show: true shows it under this reply. Without show, a description lets the director pick it. An entry with neither does nothing.
Limits. 24 entries and 16,384 bytes as JSON. A reply takes at most 3 effects (the director's tools, a game and media together), with one audio and one video among them. A name with no ready asset behind it is skipped.
context.entries#
context.entries#
Array<string | { name: string, on?: boolean }>
Only in a script that also holds entries. Starts as [] on every run. Push an entry's name to send that entry with this reply, whatever its keywords and even when it is switched off. Push { name, on: false } to hold an entry back. An entry with no keywords is sent only this way.
Limits. 500 items. The last one for a name counts. Entries with the same name are switched together. A name no entry has is ignored, with a warning.
Script settings#
depth#
number
How many of the newest messages a code script gets in context.chat.last_messages, and how far back a lorebook looks for its keys.
Limits. 3 when unset, 10 at most.
state#
boolean
Gives a code script context.state. Off, context.state is undefined and reading a field of it throws.
Limits. Only exactly true turns it on. A lorebook gets none.
save#
boolean
Gives a code script context.save. Off, context.save is undefined.
Limits. Like state: only exactly true, and never for a lorebook.
board#
boolean
Gives a code script context.board. Off, context.board is undefined.
Limits. Like state: only exactly true, and never for a lorebook.
arrive#
boolean
Also runs a code script when a new chat is opened, before any reply, with context.chat.mode 'arrive'. The greeting is context.chat.last_message and last_user_message is ''. What the run leaves in context.state and the scene is saved on the greeting, so the light, the chapter card, the trackers and the first choices are there before anyone writes. No reply is written: changes to the character, games and media do nothing, and a save or a score is not kept.
Limits. Only exactly true, and never for a lorebook. Not in every chat: the first reply must work without it.
director#
{ tools: string[], guide?: string }
Lets the director, a second model that runs after the bot's reply, use the named tools: { tools: ['dice'], guide: 'Roll a d20 for every attack.' }. A script is never told what the director rolled or chose.
Limits. tools are 'dice' and 'choices'. guide is cut at 600 characters.
moments#
Array<{ id?: string, when: { away_hours: number }, do: string }>
What the bot does when the user comes back after being away: [{ id: 'morning', when: { away_hours: 8 }, do: 'Ask how they slept.' }]. When the app asks for an opening and the newest message in the chat is at least away_hours old, the bot writes a reply first, with do given to the model as the creator's guidance for that one reply. Of the moments whose time has passed, across all scripts on the bot, the one with the largest away_hours is used. Works for a lorebook too. A code script runs for that reply with context.chat.mode 'opening'.
Limits. 8 moments for one script: the first 8 good ones are kept. away_hours is kept between 1 and 720. do is cut at 600 characters. An item without a number in when.away_hours or without text in do is dropped. id is the place in the list when it is missing, empty or over 64 characters. The bot does not write a second opening while the first is unanswered. Nothing happens while moments are switched off on the platform, or in an app that does not ask for openings. Saving is stricter than reading: a save whose moments are over these limits (more than 8, do over 600 characters, away_hours outside 1 to 720, id over 64 characters) is refused.
game, inside a game or a canvas#
game.data#
game.data
What the script passed in the game's data. A pinned canvas receives { scene: record } and gets updates when the record changes. A canvas opened as a phone also receives phone: true. When the player taps a phone notification in chat, game.data.notification gives the alert ID to open.
game.view#
game.view
What this viewer last saved on this browser, for this pinned canvas in this chat or for the game under this one reply. Available before the first render. Starts empty. In a phone, save true under an alert ID when the player opens its post or message. The composer uses those read receipts for its badge.
game.setView#
game.setView(record)
Replaces the view record. Call from a click, key press or change handler. In a pinned canvas it keeps controls across closing and reopening the chat. In a game under a reply it keeps the moves made so far, so that a reload shows the game as it was left: draw from game.view first. Keep story progress in context.scene.set.
Limits. One save per gesture. Up to 12 fields and 600 bytes of JSON. Field names and string values are lowercase words starting with a letter and containing letters, digits or underscores (up to 32 characters). Values can also be booleans or numbers within ±1 billion with up to 3 decimal places.
game.inputs#
game.inputs
What the director filled in when it started the game, by input name. Empty when the script showed the game itself.
game.render#
game.render(html, into?)
Draws HTML: the whole game, or inside the element whose id is into. That element itself stays as it was drawn, with its attributes such as disabled or class.
game.on#
game.on(type, handler)
Explained on its own page.
game.canvas#
game.canvas(id)
A promise of the OffscreenCanvas behind a drawn <canvas id>.
game.send#
game.send(text)
Sends text as the user's next message. This is the only way a game reaches the script: as chat text on the next run.
Limits. Works once after each click or key press in the game, and only shortly after it. At most 500 characters. From a pinned canvas it goes nowhere.
game.say#
game.say({ app, thread, text, n })
Explained on its own page.
game.image#
game.image(name)
One of the image assets the game named in assets, as a data: address for an <img src>; '' when it has no such image.
game.model#
game.model(name)
One of the binary glTF 2.0 (.glb) 3D model assets the game named in assets, as a fresh ArrayBuffer (for THREE.parseGLB or GLTFLoader.parse); null when it has no such model.
game.play#
game.play(name, { loop }?)
Asks the page to play one of the audio assets the game named in assets.
Limits. A game may start 8 sounds in 4 seconds. The rest are left out.
game.stop#
game.stop(name?)
Stops that sound, or every sound of the game when called with no name.
game.quality#
game.quality
How much this device can draw: 'high', or 'low' once the game was measured to run slowly on it. Draw less at 'low': fewer particles, no shadows, a smaller canvas. It can drop while the game runs, which calls the handlers of game.on('quality', handler), and it does not rise again. At 'low' the frame gives the game 30 animation frames a second at most.
game.reducedMotion#
game.reducedMotion
True when the user asked their device for less motion. Leave out shaking, flashing and drifting backgrounds then.
Before thisWhat a script can seeHelp center
On this page
context.character
context.chat
context.state
context.save
context.board
context.scene
context.games
context.media
context.entries
Script settings
game, inside a game or a canvas

