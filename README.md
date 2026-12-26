# Siddhant Dhaka, portfolio

Open `index.html` in a browser. No build step and no libraries; only the two fonts load from Google Fonts.

- `index.html`: all the words
- `style.css`: layout, plus three colours per section at the top (`--g` ground, `--i` ink, `--a` accent). The dots read the same colours.
- `main.js`: the 7,000-dot engine. Each section has one function in `form` that says where dot `i` goes.
- `portrait.js`: your photo as 7,000 dots (position, size, ink)
- `resume.html`, `resume.css`, `resume.js`: the black and white résumé page
- `ask.js`, `ask.css`: the "Ask Sid" chatbot on the home page. Its answers are written at the top of `ask.js`; when your résumé changes, update them there too. It runs in the browser and sends nothing anywhere.
- `assets/`: résumé

To put it online, upload this folder to GitHub Pages, Vercel or Netlify as it is.
