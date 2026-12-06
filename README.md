# 100 Ways To Say Sorry · Ruhi-Sorry

**Live:** https://ruhi-sorry.vercel.app · **Mirror:** https://steven6565.github.io/Ruhi-Sorry/

A full-screen, looping apology wheel — the original Python `turtle` sketch, rebuilt for the web.

One hundred apologies travel outward from the centre while a gold arc fills around the rim.
When the wheel completes, it keeps breathing: the centre keeps turning over the words, and a soft
highlight sweeps the ring.

## What's inside

```
index.html          the page
css/style.css       photo layer, veil, grain, start screen
js/app.js           the wheel: layout, reveal, rotation, colours, sound
assets/bg.jpg       background photograph (full screen, 50% opacity)
media/barsaat.mp3   background song (loops)
```

## Run it

Any static server works:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Controls

- **Tap / click** the start screen — begins the reveal and the music.
- **Speaker button** (top right) — mute or resume the song.
- `?auto=1` — skip the start screen (handy for screen recording).
- `?auto=1&at=17` — jump straight to a later moment.

Browsers block audio until the first gesture, so the start screen exists for that one tap.

## The idea

One hundred phrases, one at a time, colours travelling from cool indigo (the hurt) to warm gold
(the making-up). Same palette and pacing as the original sketch — 144 ms between apologies,
one full reveal in about 14 seconds, then it keeps cycling.

---

Built for Ruhi.
