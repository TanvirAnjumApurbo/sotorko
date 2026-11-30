<div align="center">

<img src="assets/readme/banner.webp" alt="সতর্ক Sotorko: Check before you send" width="100%">

<br><br>

### A Bangla-first scam checker for mobile money users in Bangladesh

Paste a message, a screenshot, a phone number or a link **before** you send money or share a PIN.

<br>

![Next.js](https://img.shields.io/badge/Next.js-16-0B1530?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-0B1530?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-0B1530?style=for-the-badge&logo=typescript&logoColor=3178C6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0B1530?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4)

![Languages](https://img.shields.io/badge/Languages-Bangla_%7C_English-C8A45D?style=flat-square)
![Theme](https://img.shields.io/badge/Theme-Light_%7C_Dark-C8A45D?style=flat-square)
![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![UN SDG 8.10](https://img.shields.io/badge/UN_SDG-8.10-A21942?style=flat-square)
[![License: MIT](https://img.shields.io/badge/License-MIT-137A48?style=flat-square)](LICENSE)

[About](#about) · [Screenshots](#screenshots) · [Features](#features) · [Getting started](#getting-started) · [Deploy](#deploy-to-vercel)

</div>

<br>

<img src="assets/readme/home.webp" alt="Sotorko home page: a scam message with its red flags marked and a risk score of 92" width="100%">

## About

Scammers reach mobile money users with fake account-closing warnings, "sent by mistake" stories, and prize or
job fees. Sotorko is built to check what you received and tell you in plain Bangla how risky it is, which words
gave it away, and what to do next. Banks and wallets can use the same engine to warn a customer before a
transfer goes through.

The name means *alert* or *careful*. The gold mark at the end of the logo is a stop: pause before you send.

It supports UN Sustainable Development Goal target 8.10, wider access to financial services, by helping people
keep their trust in mobile money.

> [!IMPORTANT]
> This is a front-end prototype. Every result, number and report in it is sample data and is labelled as a demo.
> It does not check real messages yet, so please don't use it to judge a message you have received.

## Screenshots

<img src="assets/readme/phones.webp" alt="Three phone screens: the Bangla home page, a scam verdict with red flags, and a wallet warning before a transfer" width="100%">

<table>
  <tr>
    <td width="50%"><img src="assets/readme/result.webp" alt="Result page with a risk score, the message and what to do next"></td>
    <td width="50%"><img src="assets/readme/dashboard.webp" alt="Fraud dashboard in the dark theme with daily counts, scam waves and live reports"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Result:</b> score, flagged words and next steps</sub></td>
    <td align="center"><sub><b>Fraud dashboard:</b> waves and reports at a glance</sub></td>
  </tr>
</table>

## Features

| Page | What you can try |
| --- | --- |
| **Checker** | Message, screenshot, phone number and link checks, with ready-made demo inputs |
| **Result** | A risk score out of 100, the words that raised it, what to do now, reporting, feedback and sharing |
| **DemoWallet** | A fictional wallet that warns you before money goes to a reported number |
| **Scam alerts** | Scam waves that are spreading, with masked examples |
| **Fraud dashboard** | What a fictional bank's fraud team would open each morning |
| **For banks and wallets** | The partner API for checking a transfer |
| **Technology, Privacy, About** | How a verdict is meant to be reached, how data is handled, and the story behind the name |

**Also:** every page in Bangla (`/bn/`) and English (`/en/`) · light and dark themes · designed for phones first ·
respects reduced-motion settings · verdicts always use words and an icon, never colour alone.

## How a verdict will be reached

Sotorko is not designed as a chatbot. The verdict will come from its own trained model, rules written for
Bangladeshi scams, a shared report list and similarity search. A language model only writes the friendly
explanation. This engine is the design; the prototype does not run it yet.

```mermaid
flowchart LR
    A["Message, screenshot,<br/>number or link"] --> B["Read and clean<br/>the text"]
    B --> C["Trained model"]
    B --> D["Scam rules"]
    B --> E["Report list"]
    B --> F["Similar known scams"]
    C --> G["Risk score<br/>0 to 100"]
    D --> G
    E --> G
    F --> G
    G --> H["Plain-Bangla explanation<br/>and next steps"]
```

## Built with

| Area | Tools |
| --- | --- |
| Framework | [Next.js](https://nextjs.org) (static export), [React](https://react.dev), [TypeScript](https://www.typescriptlang.org) |
| Styling | [Tailwind CSS](https://tailwindcss.com), next-themes, class-variance-authority, clsx |
| Interface and motion | [Base UI](https://base-ui.com), [Motion](https://motion.dev), Sonner, input-otp, Recharts, qrcode.react |
| Tooling | ESLint, PostCSS |
| Fonts | Sora, Manrope, Anek Bangla and Noto Sans Bengali ([SIL Open Font License](https://openfontlicense.org)) |
| Icons | Drawn for Sotorko; the Telegram mark is from [Simple Icons](https://simpleicons.org) (CC0) |

## Getting started

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/TanvirAnjumApurbo/sotorko.git
cd sotorko/apps/web
npm install
npm run dev
```

Then open <http://localhost:3000/bn/> or <http://localhost:3000/en/>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the static site into `out/` |
| `npm run preview` | Serves the built site at <http://127.0.0.1:4321/bn/> |
| `npm run lint` | Runs ESLint |
| `npm run typecheck` | Checks the TypeScript types |

## Deploy to Vercel

1. In Vercel, choose **Add New → Project** and import this repository.
2. Set **Root Directory** to `apps/web`.
3. Leave the other settings as they are, then select **Deploy**.

[`apps/web/vercel.json`](apps/web/vercel.json) already sets the build command, the output folder, the redirect
from `/` to `/bn/`, caching and security headers. No environment variables are required. If you add a custom
domain, set `NEXT_PUBLIC_SITE_URL` to it so link previews point there.

Any other static host works too: run `npm run build` and serve `apps/web/out`.

## Project structure

```text
apps/web/
├── public/          icons, social image, demo screenshots, animation modules
├── scripts/         build helper and local preview server
└── src/
    ├── app/         pages, in Bangla and English
    ├── components/  checker, result, wallet, dashboard and shared UI
    ├── data/        sample results and scam waves
    ├── lib/         site settings and small helpers
    └── messages/    all interface text (bn.json, en.json)
assets/readme/       images used in this page
```

## AI disclosure

Claude Code was used on this project, and ElevenLabs was used for voice.

## License

Released under the [MIT License](LICENSE). © 2026 Hollow Vale.

Product names are trademarks of their owners. DemoWallet and DemoBank are fictional.
