When something doesn’t work
Start in a test chat with Debug open. It answers most of these in a few seconds.
My script does nothing#
Go down this list:
Is it on the bot? The line next to the title says so. If it says “Not on any bot”, attach it.
Is it published? Other chats use the version you published, not what you see in the editor.
Is there an error? Look at Errors. A script that stops halfway changes nothing at all.
Did it add anything? Look at Changes. If your sentence isn’t there, the condition was never true. Print it with console.log.
It works in the test, but not for others#
You haven’t published the change. Press Update. If that’s not it, they may be in a chat with another of your bots, one that doesn’t have the script. In our phone apps, the scene, games and sound don’t show, and chat state starts empty on every reply.
The bot ignores what I wrote#
The script did its part and the model read past it. Try, in this order:
Make it shorter. One sentence is followed. A page is skimmed.
Say what is true instead of what to do. “The door is bolted” beats “Remember to never let anyone in”.
Put it in the scenario, not the personality, if it’s about this moment.
Look for a contradiction. If the card says she loves everyone, one sentence about her cold side loses.
Try another model. Small ones miss more.
The same thing happens in every reply#
You’re telling the event and not the result. “She drops the glass” is added again each time, so she drops it again each time. How to tell it once
Something counts double#
Scripts run for more than new replies. Check context.chat.mode before you add one. When a script runs
And look at what you count: last_messages still holds the word “sorry” from two messages ago. Count from last_user_message.
cannot read property … of undefined#
You’re using something that isn’t there. If your code writes to it, the message says cannot set property. Usually it’s one of these:
It says | It means | 
property 'trust', on a line with context.state | Chat state is off. Turn it on | 
property 'on' or 'record', on a line with context.scene | This chat has no scene. Put it inside if (context.scene) | 
property 'length' or 'includes' | A value you never set yet. Give it a start: items ?? [] | 
It forgets#
A variable lasts for one run. Use chat state.
The state went over 4 KB, and the change was dropped. Debug says so.
It was a new chat. State belongs to one chat. A player save doesn’t.
The user deleted messages. State goes back with them.
They chat in one of our phone apps. State isn’t kept there yet.
My entry doesn’t come up#
Check trigger keys with the exact message. Does it match?
king doesn’t match “kings”. Add the form people use.
The word was said too long ago. Only the last few messages are searched.
It didn’t fit. Long scripts drop entries from the bottom. How much fits
It has a chance below 100, or a group that another entry won.
My entry comes up all the time#
The keyword is too common, or the bot keeps saying it. Its own replies are searched too. Use a phrase in place of a word, or set Depth to 1 on that entry.
The game or the scene doesn’t show#
The test chat’s Debug has the reason if something was left out: a name with a capital letter, too many items, too many bytes.
A game needs show: true, or a description and the director.
Only the newest reply shows trackers and choices, and only one game shows at a time.
Some things don’t show, and no warning says so: a tracker whose field has no value yet, an item whose when isn’t true, and a chapter card that was already on in the reply before.
It’s a continued reply. Games appear on new and regenerated ones.
The user turned it off, or is in one of our phone apps.
There’s no sound#
Sound is off until the user turns it on in that chat. If it’s on, check in Assets that the clip says Ready and has the exact name your code uses.
My sound won’t upload#
We can’t find any audio we can read in this file. The file is damaged, protected against copying or has no audio in it. Open it in an audio app and save it as an MP3 or WAV.
The file is larger than 100 MB. Save it as an MP3, which is much smaller than a WAV.
The audio is longer than 30 minutes. Cut it, or split it into several files.
The file could not be uploaded. Check your connection and try again. The connection broke off before the whole file was sent. Stay in Assets while it uploads.
ScriptBudgetError#
The script did too much work in one run. Look for a loop inside a loop, or a pattern with nested repeats like (a+)+.
Still stuck?#
Ask Janitor. In the test chat, open What the script did under the reply and press Ask Janitor about this. That hands over the reply and the error.
Or ask people. The help center and our Discord have creators who’ve seen it before. Copy what Copy error and debug snapshot gives you, and take out anything private first.
Before thisRecipesNextLimitsHelp center
On this page
My script does nothing
It works in the test, but not for others
The bot ignores what I wrote
The same thing happens in every reply
Something counts double
cannot read property … of undefined
It forgets
My entry doesn’t come up
My entry comes up all the time
The game or the scene doesn’t show
There’s no sound
My sound won’t upload
ScriptBudgetError
Still stuck?

