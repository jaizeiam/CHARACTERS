Recipes
Small scripts that work as they are. Start one from here, or copy the part you need into your own. The words they look for are English. If your chats are in another language, change those first.
Trust that has to be earned#
Kindness moves her one step for each message, and an insult takes two back. What she says depends on the step.
Trust, in three stepsStart a script with thisconst { state } = context;
const said = context.chat.last_user_message;
if (/\b(thanks|thank you|i['’]m sorry|are you okay|let me help)\b/i.test(said)) {
  state.trust = Math.min((state.trust ?? 0) + 1, 6);
}
if (/\b(shut up|liar|i don['’]t care)\b/i.test(said)) {
  state.trust = Math.max((state.trust ?? 0) - 2, 0);
}
const trust = state.trust ?? 0;
const now =
  trust >= 5
    ? 'trusts {{user}} and would take a risk for them.'
    : trust >= 2
      ? 'has started to like {{user}}, and hides it badly.'
      : 'keeps {{user}} at a distance. Polite, short answers.';
context.character.personality += ` {{char}} ${now}`;
Give the model the sentence, not the number. Words are easy to fool, so for something important use a choice instead.
A secret that can’t be asked out#
Make an entry called The secret, write down what she’s hiding, and leave its keywords empty. The bot doesn’t know it until this code sends it, so it can’t let it slip.
Only after the key and the ledgerStart a script with thisconst { state } = context;
const said = context.chat.last_user_message.toLowerCase();
if (said.includes('brass key')) state.key = true;
if (said.includes('ledger')) state.ledger = true;
if (state.key && state.ledger) {
  context.entries.push('The secret');
} else {
  context.character.scenario +=
    ' {{char}} is hiding something about the fire. If asked, she changes the subject.';
}
The last line matters. Without it, the bot has no idea there’s a secret and will cheerfully invent one.
Somewhere else#
Keep track of where the two are, and describe only that place.
Three placesStart a script with thisconst { state } = context;
const said = context.chat.last_user_message.toLowerCase();
const places = {
  bar: 'They are in the bar. Warm, loud, smelling of rum and wet wool.',
  pier: 'They are out on the pier. Fog, cold planks, nobody else around.',
  cellar: 'They are in the cellar under the bar. One lamp. Voices above.',
};
const move = /\b(?:go|went|ran|walk|head|run|climb)(?:e?s|ed|n?ing)?\b.*\b(bar|pier|cellar)\b/.exec(said);
if (move) state.place = move[1];
context.character.scenario += ` ${places[state.place ?? 'bar']}`;
Say where they are only if your script keeps up with them. A fixed “They are in the bar” means they can never leave. The script only looks for words, so “I don’t want to go to the cellar” takes them there too.
Hurt, and healing#
Things that wear off need a count of turns.
Gone after eight repliesStart a script with thisconst { state } = context;
const said = context.chat.last_user_message.toLowerCase();
const isTurn = ['new', 'regenerate'].includes(context.chat.mode);
if (/\b(stabs?|stabbed|shoots?|shot|cuts?) (her|him|them|you)\b/.test(said)) {
  state.hurt = 8;
} else if (isTurn && state.hurt > 0) {
  state.hurt -= 1;
}
if (state.hurt > 4) {
  context.character.scenario += ' {{char}} is badly hurt and can barely stand.';
} else if (state.hurt > 0) {
  context.character.scenario += ' {{char}} is healing, and still slow on the left side.';
}
Something happens now and then#
A small chance on each message keeps a long chat from going flat.
One message in eightStart a script with thisconst events = [
  'Someone knocks on the back door, three times, then nothing.',
  'The lights go out for a second. When they come back, a chair has moved.',
  'A stranger at the end of the bar has been listening.',
];
const { luck, mode } = context.chat;
if (mode !== 'summary' && luck[0] < 1 / 8) {
  const event = events[Math.floor(luck[1] * events.length)];
  context.character.scenario += ` Right now: ${event}`;
}
luck keeps the event the same when the user regenerates that reply.
A roll with consequences#
Dice the user can see, and a result that lasts.
The lock, by diceStart a script with thisconst { state } = context;
const tries = /\b(pick|force) the lock\b/i.test(context.chat.last_user_message);
if (tries && !state.open) {
  const die = 1 + Math.floor(context.chat.luck[0] * 20);
  if (die >= 12) state.open = true;
  if (context.scene) {
    context.scene.on = [
      { place: 'roll', name: 'lock', label: 'Pick the lock', sides: 20, rolls: [die], target: 12 },
    ];
  }
}
context.character.scenario += state.open
  ? ' The cellar door is open.'
  : ' The cellar door is locked.';
An ending#
Let a story finish. The user gets a last card and a button for a new chat, and can still keep talking if they want. Here the two choices are there from the first reply. Put a condition of your own in front of them, so they come when your story is ready to end.
High tideStart a script with thisconst { state } = context;
if (context.chat.picked_choice === 'leave') state.end = 'left';
if (context.chat.picked_choice === 'stay') state.end = 'stayed';
if (state.end === 'left') {
  context.character.scenario += ' {{user}} is on the boat. {{char}} watches from the pier. End the story here.';
}
if (state.end === 'stayed') {
  context.character.scenario += ' {{user}} let the boat go. {{char}} locks the door from the inside. End the story here.';
}
if (context.scene) {
  context.scene.on = state.end
    ? [
        {
          place: 'title',
          name: `end_${state.end}`,
          title: state.end === 'left' ? 'The last boat' : 'High tide',
          ending: true,
        },
      ]
    : [
        { place: 'choice', name: 'leave', text: 'I get on the boat.' },
        { place: 'choice', name: 'stay', text: 'I stay.' },
      ];
}
Take a finished script apart#
In an empty script, Start from a template has whole stories: a house where one of the rules is a lie, a wedding dinner where one glass is poisoned, a phone with a stranger on it, a room full of your own characters who each keep a secret. Code preview lets you read the code before you choose.
Before thisPublishNextWhen something doesn’t workHelp center
On this page
Trust that has to be earned
A secret that can’t be asked out
Somewhere else
Hurt, and healing
Something happens now and then
A roll with consequences
An ending
Take a finished script apart

