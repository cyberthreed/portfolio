<div align="center">

# ✦ cyber's portfolio ✦

### 3D · digital art · graphic design · dev

**A loud, holo-card-binder portfolio. One text file holds every piece.**

![holo cards](https://img.shields.io/badge/made_of-holo_cards-FF2BD6?style=for-the-badge&labelColor=0C0610)
![no build step](https://img.shields.io/badge/build_step-none-22C8FF?style=for-the-badge&labelColor=0C0610)
![edit one file](https://img.shields.io/badge/edit-work.txt-C6FF3D?style=for-the-badge&labelColor=0C0610)
![byte approved](https://img.shields.io/badge/byte-approved_♡-FF6A2B?style=for-the-badge&labelColor=0C0610)

*A little personal corner from [CyberStudios™](https://github.com/CyberStudiosTM).*

[what's inside](#-whats-inside) · [adding work](#-01--adding-your-work) · [3D pieces](#-02--3d-pieces) · [trying it](#-03--trying-it-on-your-computer)

</div>

---

<div align="center">

**The art is the first screen. Everything else is a card you can collect.**

</div>

---

## ◇ meet the page

A looping 3D animation of me fills the first screen, with peel-off stickers on top. Under it, every piece of work is a holographic trading card in a binder. Visitors tilt them, flip them, and turn the pages. One tap switches the binder to a packed wall of tiles.

No website builder. No monthly plan. No digging through code to add a piece.

**Just `work.txt`, and a page that fills itself from it.**

---

## ✧ what's inside

| | piece | what it does |
|---|---|---|
| 🖼️ | **portrait hero** | my 3D animation is the whole first screen. it leans toward the mouse, and a tap pauses it |
| 🏷️ | **peel-off stickers** | "HI! I'M CYBER", what you do, and a badge. drag them off and they spring back |
| 🃏 | **the binder** | every piece is a holo card in a sleeve. tilt to make it shine, tap to flip it, tap again to open it. ← → turns the pages |
| 🧱 | **the wall** | the same work as a packed grid of slowly moving tiles. the sticker tabs reshuffle it |
| 🏷️ | **sticker tabs** | everything · 3D · digital · graphic · dev. they filter the binder and the wall |
| 🎲 | **surprise me** | opens a random piece |
| 🔍 | **the viewer** | each kind opens its own way: a before/after slider, a poster on a wall or a phone, a browser window with "try it", or a 3D model you can spin |
| 🐈‍⬛ | **Byte** | wanders across now and then. says mrrp if you click him, runs off if your mouse gets close, sits on the card you linger on, naps when nobody moves |
| 🐾 | **Byte's tour** | first visit only: Byte walks new people through the page in 7 steps. replay it from the toybox |
| 💾 | **Elsewhere OS spot** | a big window right under the hero with a scrolling ticker, live skin swaps, "try it free" and the full story |
| 🎁 | **booster packs** | rip a foil pack, flip 3 random cards. rares burst confetti |
| 🧸 | **the toybox** | 13 stickers to earn, 6 binder covers to unlock, a glitter trail, sound (off until they turn it on), replay the tour |
| ♡ | **my picks** | heart cards to keep them, then send a link that shows a friend just those |
| ✦ | **secrets** | a secret rare card after 5 flips, a pixel magnifier, and an old cheat code… |
| 📇 | **case study · magazine · work with me · guestbook** | Elsewhere opens as a full story with chapters, what broke and a timeline, the magazine flips page by page, commissions get their own card, and the back page is a guestbook |
| 📟 | **old-web footer** | hit counter, the CyberStudios webring and a row of 88×31 buttons |

> **✦ A LITTLE NOTE:** people who turn on "reduce motion" get a still page: no tilting, no glitching, no Byte.

---

## 🃏 01 / adding your work

Everything lives in **`work.txt`**. Every piece is a block like this:

```
[piece]
title: poisoned pixels — my style
kind: digital
image: art/pixel-mine.jpg
compare: art/pixel-retro.jpg | retro dense study | my style
pixel: yes
big: yes
year: 2026
note: pixel study in Aseprite: my normal drawing style, pixelated
```

1. Drop the picture in the **`art`** folder.
2. Copy a `[piece]` block and change it.
3. Add its title to the `[everything]` list to choose its spot in the binder. Pieces not on the list go at the end.

| line | what it means |
|---|---|
| `kind:` | `3d` · `digital` · `graphic` · `dev` |
| `image:` | the picture, like `art/my-piece.jpg` |
| `video:` | a looping mp4 instead of a picture (great for turntables) |
| `model:` | a `.glb` 3D model visitors can spin |
| `compare:` | a second picture and two labels for the before/after slider |
| `pixel: yes` | keeps pixel art crisp |
| `big: yes` | a double-size tile and a shiny ★★★ card |
| `link:` | where "open it" / "try it" goes |
| `tools:` `hours:` `how:` | the stats on the back of the card |
| `edition: first` | a 1st ED. stamp |
| `secret: yes` | hidden until a visitor flips 5 cards |
| `pages:` | a list of pictures you flip through like a magazine |
| `sprite:` | `art/sheet.png \| 4` plays a sprite sheet inside the card |
| `case problem:` … | `case sketches` · `case how` · `case result` turn it into a case study |
| `chapter:` `solved:` `when:` | make it a long story: `chapter: title \| the story \| pictures`, `solved: problem \| fix`, `when: date \| what` |

> 💡 `[hire]` is the work-with-me card (`offer: what | price | how long`, plus `email:`, `touch:` and `dm: name | link` for its get in touch popup) and `[feature]` is the big Elsewhere OS spot. both live at the top of `work.txt`.

Your name, stickers, about line and tools are in the `[profile]` part at the top. Put `*stars*` around words in the about line to make them glow pink.

> **✦ EMPTY KINDS:** a kind with no pieces yet shows a "coming soon" card by itself, so nothing ever looks empty.

---

## 🧊 02 / 3D pieces

Two ways to show 3D work:

- **a turntable video:** render a loop, save it as an mp4, then `video: art/my-turntable.mp4`. Add `image:` too, so there's a still while it loads.
- **a real model:** export a `.glb` from Blender, then `model: art/my-model.glb`. Visitors can drag it around and zoom. The 3D viewer only loads when someone opens a model, so the page stays fast.

---

## 💻 03 / trying it on your computer

The page reads `work.txt`, so open it through a tiny local server instead of double-clicking `index.html`:

```powershell
python -m http.server 5194
```

Then visit `http://localhost:5194`.

---

<div align="center">

**made with ♡ (and a lot of glitter) by cyber**

</div>
