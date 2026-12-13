// README.md
# ⏳ LifeStats

**Tumhari zindagi, numbers mein.** — Your life, measured in real time.

Ek single-page app jo tumhe dikhata hai kitne din, saans, dhadkan, chand, khana — sab kuch ab tak ho chuka hai.

## ✨ Features

- 🕐 **Live age counter** — seconds tak
- 💓 **Heartbeats, breaths, blinks** — real-time estimates
- 🌙 **Full moons seen** — chand kitne dekh liye
- 🍽️ **Meals, sleeps, weekends** — sab counts
- 📊 **Life progress bar** — avg lifespan ke hisaab se
- 🗓️ **4,000-week grid** — tumhari zindagi ek nazar mein
- 📸 **Share card** — PNG download, WhatsApp/Insta pe bhejo
- 🔒 **100% private** — sab kuch browser mein, koi data server nahi
- 📱 **PWA** — offline chalta hai, phone pe install karo

## 🚀 Live Demo

https://<your-username>.github.io/lifestats/

## 🛠 Tech

HTML · CSS · Vanilla JS · Canvas API · localStorage · PWA · GitHub Pages

## 🧠 Kaise chalta hai

1. Date of birth daalo
2. Sab kuch localStorage mein save ho jaata hai — server par kuch nahi jaata
3. Stats real-time update hote hain
4. Share card Canvas se generate hota hai (image download)

## 🤝 Contribute

Naya stat add karna easy hai — `app.js` ke `calc()` function me ek line:

```js
myNewStat: Math.floor(days * SOMETHING),