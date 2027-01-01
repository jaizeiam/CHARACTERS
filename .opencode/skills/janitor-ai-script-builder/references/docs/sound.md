# Sound

> Converted from the Janitor AI Scripts documentation archive.

# Sound

A script can play audio you made with JanitorAI’s own voices: a line spoken in character, a song, the sea behind the whole chat.

## Make a clip[#](https://janitorai.com/docs/scripts/sound#make)

1. Open your script and go to **Assets**. If it isn’t one of the tabs yet, press **⋯** next to them.
2. Press **Generate audio** and give it a name, like `sea`. Your code uses this name.
3. Describe what should be heard. Name each speaker, say how they sound, and put spoken words in double quotes. For music and background sound, say how long it should last.
4. Check the price, and press **Generate**.

> A tired woman in her fifties, low voice, close to the microphone, rain on a window behind her: "Put that away before someone sees it."

You see the highest price before you agree, and your Router balance has to cover it. You pay for the length you get, after the clip is made. To add money to the balance you need janitor+. A clip that fails costs nothing. The longest clip is two minutes, or about 200 spoken words.

To keep one voice across several clips, choose **From audio samples** and pick up to three earlier clips of the same script, each 2 to 30 seconds long. A clip you pick gets a tag, like `@Audio1`. Write that tag in your description where the voice should speak.

You can’t upload your own audio files yet.

## Play it under a reply[#](https://janitorai.com/docs/scripts/sound#reply)

She hums while she works

```javascript
if (/\b(sing|song|hum)\b/i.test(context.chat.last_user_message)) {
  context.media = [{ name: 'lullaby', show: true, title: 'An old harbor song' }];
}
```

The clip gets a small player under the reply. `show: true` puts it there every time this line runs, so give it a reason. One reply can have one clip.

## Loop it behind the chat[#](https://janitorai.com/docs/scripts/sound#bed)

A `bed` is a sound that keeps going, like rain or a crowd. It’s part of [the scene](https://janitorai.com/docs/scripts/scene):

The sea, all the time

```javascript
if (context.scene) {
  context.scene.on = [{ place: 'bed', name: 'sea' }];
}
```

It gets quieter by itself when a clip plays over it.

A [cue](https://janitorai.com/docs/scripts/scene#cues) can play a sound at a certain word in the reply: add `sound: 'thunder'` to it.

## What the user hears[#](https://janitorai.com/docs/scripts/sound#hears)

Nothing, until they turn sound on or press play under a reply. The first time a chat has sound, a line at the top offers it for a few seconds. After that there’s a button for it in the same place.

Sound plays on the website, not in our phone apps. So it’s a bonus: never put something in a clip that the user needs and can’t read.

## If a clip is missing[#](https://janitorai.com/docs/scripts/sound#missing)

A name with nothing behind it plays nothing, and the reply is written as usual. That happens when you delete the clip or misspell its name. **Assets** shows the names your script has, with **Ready** or **Missing**. A name you misspelled in the code isn’t in that list.

Making a new clip under a name you already use replaces the old one as soon as it’s ready, in live chats too. Use a new name if you want to try something first.
