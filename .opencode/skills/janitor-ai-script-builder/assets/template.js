// Name: <script name>
// Settings: Configure > Behavior: Chat state
// Test trigger: <message that should fire it>
const { chat, character } = context;
const state = context.state || {};   // empty in phone apps
const said = (chat.last_user_message || '').toLowerCase();
const isTurn = chat.mode === 'new' || chat.mode === 'regenerate';

if (isTurn) state.turns = (state.turns || 0) + 1;

// Whole-word match, so "cat" does not fire on "catch".
const has = (...words) => words.some((w) =>
  new RegExp('(^|\\W)' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|\\W)', 'i').test(said));

// Rules go here.
