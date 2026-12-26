<p align="center">
  <img src=".github/dots.svg" width="100%" alt="7,000 dots form a portrait of Siddhant Dhaka, scatter, spell his name, scatter again and spell: I stay until it runs">
</p>

<h1 align="center">7,000 dots walk into a portfolio.</h1>

<p align="center">
  They become my face. You scroll. They quit being my face.<br>
  <b>I'm Siddhant Dhaka, a forward deployed engineer. This is my site.</b>
</p>

<p align="center">
  <a href="https://www.linkedin.com/in/s1ddhant">LinkedIn</a> &nbsp;·&nbsp;
  <a href="https://github.com/siddhant-dhaka">GitHub</a> &nbsp;·&nbsp;
  <a href="mailto:siddhant.dhaka.official@gmail.com">Email</a> &nbsp;·&nbsp;
  <a href="assets/Siddhant_Dhaka_Resume.pdf">Boring PDF résumé</a>
</p>

<!-- Once the site is online, add its link to the row above. -->

---

## Employment history of a single dot

No dot is ever added or fired. The same 7,000 get redeployed every time you scroll.

| Section | The dot's job | What I actually did there |
|:--|:--|:--|
| **Hello** | 1/7,000th of my face | Showed up |
| **Every job starts as a mess** | Being the mess | Found the real problem, which is rarely in the brief |
| **BabaClick** | Parcel, splitting | Built an order fulfillment tool on the ShipStation API |
| **Vodafone (VOIS)** | Sound wave | Built an IVR voice agent that talks back |
| **Documentary generator** | Film crew | Script in, finished 9:16 video out, nobody touching it |
| **Veritas AI** | ID card, with a tiny me on it | KYC checks by live voice conversation |
| **Lane detection** | An entire road | Real-time OpenCV and a Hough transform |
| **Netflix analysis** | One record in a bar chart | Explored 7,000+ records and cut redundancy by 60% |
| **Tools** | Whatever word you type | Try your company's name |
| **Medals** | Coin | NPTEL gold and silver |
| **Contact** | My face again | Waited for your email |

<table>
  <tr>
    <td width="50%"><img src=".github/id-card.jpg" alt="Dots forming an ID card with a small portrait and a tick"></td>
    <td width="50%"><img src=".github/chart.jpg" alt="The same dots sorted into a bar chart"></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/road.jpg" alt="Dots forming a road with yellow lane lines, with the Ask Sid chat open"></td>
    <td width="50%"><img src=".github/resume.jpg" alt="Black and white résumé page with one stripe open and the rest squashed flat"></td>
  </tr>
</table>

## Things you should poke

- **My face.** It scatters. It comes back. It holds no grudges.
- **My eyes.** They follow your cursor. Sorry.
- **The résumé page.** Twelve black and white stripes, squashed until they look like an optical illusion. Scroll to unfold my career.
- **Ask Sid.** A liquid glass chatbot that knows about me and precisely nothing else. Ask it for a joke and it will politely show you the door.

## What's under the hood

```text
frameworks ............ 0
animation libraries ... 0
npm install ........... no
build step ............ also no
dots .................. 7,000
springs ............... 7,000 (one each, they don't share)
```

It's HTML, CSS, JavaScript and WebGL, built with Claude Code. Only the fonts, Anybody and Schibsted Grotesk, come from outside.

<details>
<summary><b>How do 7,000 dots know where to go?</b></summary>
<br>

Every section has one function that answers one question: *where does dot `i` belong right now?* A spring pulls each dot there.

```js
velocity += (target - position) * stiffness * dt   // you want to be over there
velocity *= damping                                // calm down
position += velocity * dt                          // go
```

That's the idea, simplified. Because nothing is a fixed animation, you can change your mind halfway through a scroll and the dots change theirs. WebGL draws them, with a plain 2D canvas as backup.

</details>

<details>
<summary><b>How did my face become dots?</b></summary>
<br>

A script cut out the background, evened the light, then placed the dots: packed tightly where the photo is dark, spread out where it's light. After 30 rounds of nudging them apart, 7,000 circles started looking at me.

</details>

<details>
<summary><b>Is the chatbot an AI?</b></summary>
<br>

No, and it will tell you so. It matches your question to answers written in `ask.js`. No API key, no server, and nothing you type leaves your browser. When it doesn't know something, it says so instead of making up a more impressive me.

</details>

<details>
<summary><b>What if I hate animation?</b></summary>
<br>

Turn on "reduce motion" in your system settings and the site calms down. The résumé becomes a normal page you can read or print.

</details>

## Run it

```bash
git clone <this repo>
```

Then open `index.html`. That was the whole setup guide.

<details>
<summary><b>Map of the folder</b></summary>
<br>

| File | What lives there |
|:--|:--|
| `index.html` | All the words |
| `style.css` | Layout, plus three colours per section at the top: `--g` ground, `--i` ink, `--a` accent |
| `main.js` | The dot engine. Each shape is one function in `form` |
| `portrait.js` | My face as position, size and ink |
| `resume.html` `.css` `.js` | The folding résumé |
| `ask.js` `ask.css` | Ask Sid. The answers are at the top of `ask.js` |
| `assets/` | The PDF |
| `.github/` | The pictures in this README |

When the résumé changes, update the PDF, both pages and `ask.js`.

</details>

---

<p align="center">
  <b>Every job starts as a mess. I stay until it runs.</b><br>
  Got a mess? <a href="mailto:siddhant.dhaka.official@gmail.com">Send it over.</a>
</p>

