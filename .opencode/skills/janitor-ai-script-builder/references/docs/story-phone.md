# Story phone

> Converted from the Janitor AI Scripts documentation archive.

# Story phone

Give the character a number. A button next to the message box opens a phone with their feed, their photos and their messages, and new things arrive on it as the story moves.

## Add one[#](https://janitorai.com/docs/scripts/phone#add)

1. Open your script and go to **Works**. If it isn’t one of the tabs yet, press **⋯** next to them.
2. Press **Add a phone**.
3. Start a test chat, and use the word “phone” in a message.

That’s the whole set-up. It makes the phone, puts it in the chat, and adds a few lines marked “Phone” to your script. **Undo** takes all of it back.

A chat has one phone. While it has one, other canvases can’t be pinned beside the chat.

## Start with a whole phone[#](https://janitorai.com/docs/scripts/phone#template)

In an empty script, press **Start from a template** and choose **A phone for your story**. The phone is in the chat at once, with every app filled in and a story on it.

At the top of the script you choose whose phone it is, who answers and how they text, and what arrives when something happens in your story. What you see on the phone (names, photos, posts, notes) is its canvas in **Works**. A person has the same id in both.

To keep only the phone, delete everything between “The story starts here” and “The story ends here” in the script and in the canvas.

The chat remembers the story and every text, also after a reload or on another computer. Regenerate a reply and the phone goes back with it. What the user has already read is remembered in their browser only. Your script can’t see what somebody read or deleted.

## Make it theirs[#](https://janitorai.com/docs/scripts/phone#edit)

The phone is a canvas in **Works**, and you can edit it. In its JavaScript, change what stands between “Your phone” and “End of your phone”: the contacts, the posts, the photos. Save, then press **Update chat copy**. Chats keep using the old phone until you press that.

## Decide when something arrives[#](https://janitorai.com/docs/scripts/phone#alerts)

Between “Phone” and “End of phone” in your script is a list of alerts, each with a test. An alert arrives when its test is true. The first one waits until the user writes the word “phone”. Change the test to something from your story:

Inside the lines the phone added

```javascript
const alerts = {
  first_text: context.state.sawKey === true,
};
```

To add another alert, write it in the phone’s `alerts` first, then add a line here with the same `id`. 8 can be on at once. The number on the button counts the ones the user hasn’t opened.

An alert should stay true once it has arrived, or the text disappears from the phone again. [Chat state](https://janitorai.com/docs/scripts/memory#state) is the place to remember it.

## Let them text back[#](https://janitorai.com/docs/scripts/phone#texts)

Out of the box, the messages on a phone you add in **Works** are only there to read. For a phone that answers, [start from **A phone for your story**](https://janitorai.com/docs/scripts/phone#template).

Three parts of it work together:

- **In the phone’s code**, `ai` lists who can be texted.
- **In the script**, `PEOPLE` says who those people are and how they text, in a line each. `char` is the bot itself.
- **In the scene**, the field `phone_texts` is `true`. Without it, nothing typed on the phone is sent.

What the user types goes into the chat as their message, up to 500 characters. The answer comes back as one to three bubbles.

## Where it shows[#](https://janitorai.com/docs/scripts/phone#where)

On the website, in the user’s own chats. It doesn’t show in our phone apps, so anything the story depends on has to be in the replies too.
