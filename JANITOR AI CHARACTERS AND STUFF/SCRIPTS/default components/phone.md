## HTML

```html
<main id="phone" aria-label="Phone"></main>
```
## CSS

```css
/* The phone kit styles the whole phone. Restyle it here, for example: */
.pk { --acc: #0a84ff }
```

## JavaScript

```JavaScript
"use phone";
// The line above asks for the phone kit. It draws
// the stock home screen ("ios_home") and its apps;
// an app the story leaves out gets the kit's own.

// ── Your phone ──
// Change the words; keep each id. The script
// fires the alert "first_text".
const story = {
    v: 1,
    preset: 'ios_home',
    name: 'Robin’s phone',
    owner: 'Robin Ashby',
    time: '21:40',
    today: '2026-12-02', // a Wednesday
    prefix: 'phone_',
    // Away from a chat, as on the work's own page,
    // the phone shows the alert as if it had fired.
    preview: { phone_first_text: true },
    people: {
        noor: { name: 'Noor Haddad', tel: '555 0142', hue: 200 },
        theo: { name: 'Theo Brandt', tel: '555 0187', hue: 30 }
    },
    alerts: [
        { id: 'first_text', app: 'messages', to: 'noor', title: 'Noor Haddad', body: 'Call me when you can. It’s about Theo.', at: '22:41' }
    ],
    apps: {
        messages: { texts: [
            { in: 'noor', by: 'noor', say: 'Still on for dinner on Friday?', at: '21:02' },
            { in: 'noor', by: 'me', say: 'Yes. I’ll book the table after my shift.', at: '21:05' },
            { in: 'noor', by: 'noor', say: 'Call me when you can. It’s about Theo.', at: '22:41', when: 'phone_first_text' }
        ] },
        phone: { favourites: ['noor', 'theo'], recents: [{ by: 'theo', kind: 'missed', at: '20:17' }] },
        notes: { items: [{ title: 'Before Friday', body: ['[ ] Book the table', '[ ] Give Theo his jacket back'] }] },
        photos: { items: [{ art: '🌇 #2b1d3a #f59e0b', title: 'Rooftop, last week', album: 'Recents' }] },
        mail: { items: [{ from: 'Building office', subject: 'Water off on Thursday', body: 'Maintenance from 9 to 12.', at: '09:12' }] }
    }
};
// ── End of your phone ──
if (typeof phone === 'function') phone(story);
else game.render('<p>Reload the page to open this phone.</p>');
```
