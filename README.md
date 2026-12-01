<div align="center">

<img src="assets/readme/banner.webp" alt="সতর্ক Sotorko: Check before you send" width="100%">

<br><br>

### The Bangla-first scam checker for mobile money users in Bangladesh

Check a message, screenshot, phone number or link **before** you send money or share a PIN.

<br>

[![Live site: sotorko-six.vercel.app](https://img.shields.io/badge/Live_site-sotorko--six.vercel.app-C8A45D?style=for-the-badge&labelColor=0B1530)](https://sotorko-six.vercel.app)
[![Telegram: @SotorkoBot](https://img.shields.io/badge/Telegram-@SotorkoBot-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/SotorkoBot)
![Languages: Bangla and English](https://img.shields.io/badge/Languages-Bangla_%7C_English-C8A45D?style=for-the-badge)
![Free for people](https://img.shields.io/badge/Price-Free_for_people-137A48?style=for-the-badge)

![UN SDG 8.10](https://img.shields.io/badge/UN_SDG-8.10-A21942?style=flat-square)
[![License: MIT](https://img.shields.io/badge/License-MIT-0B1530?style=flat-square)](LICENSE)

**[Open the live site](https://sotorko-six.vercel.app)** · [About](#about) · [Screenshots](#screenshots) · [Features](#features) · [Telegram](#telegram) · [Run locally](#run-locally)

</div>

<br>

<img src="assets/readme/home.webp" alt="Sotorko home page: a scam message with its red flags marked and a risk score of 92" width="100%">

## About

Scammers reach mobile money users with fake account-closing warnings, "sent by mistake" stories, and prize or
job fees. Sotorko is built to check what you receive and tell you in plain Bangla how risky it is, which words
gave it away, and what to do next. Banks and wallets can add it to their apps to warn a customer before a
transfer goes through.

The name means *alert* or *careful*. The gold mark at the end of the logo is a stop: pause before you send.

Sotorko supports UN Sustainable Development Goal target 8.10, wider access to financial services, by helping
people keep their trust in mobile money.

> [!IMPORTANT]
> Sotorko is in preview. The results it shows are sample data, marked as demos, and live checking is not open
> yet. Please don't rely on it to judge a message you have received.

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

| Feature | What you get |
| --- | --- |
| **Check anything** | Messages, screenshots, phone numbers and links, in Bangla, Banglish or English |
| **A clear verdict** | A risk score out of 100, the words that raised it, and what to do now |
| **DemoWallet** | A fictional wallet that warns you before money goes to a reported number |
| **Scam alerts** | The scams that are spreading now, with masked examples |
| **For banks and wallets** | A transfer check API, early warning of new scam waves and a fraud dashboard |
| **Privacy in the design** | Numbers are masked, screenshot images are not kept, and links are never opened |

Every page comes in Bangla and English, with light and dark themes. It is designed for phones first, respects
reduced-motion settings, and always shows a verdict in words and an icon, never colour alone.

## Telegram

<div align="center">
  <a href="https://t.me/SotorkoBot"><img src="apps/web/public/telegram-qr.png" alt="QR code that opens @SotorkoBot on Telegram" width="180"></a>
  <p>Scan the code or open <a href="https://t.me/SotorkoBot"><b>@SotorkoBot</b></a>.<br>
  Soon you can forward a suspicious SMS or screenshot and get the same plain answer.<br>
  Checks in the bot start in December 2026.</p>
</div>

## Run locally

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/TanvirAnjumApurbo/sotorko.git
cd sotorko/apps/web
npm install
npm run dev
```

Then open <http://localhost:3000/en/> for English or <http://localhost:3000/bn/> for Bangla.

## AI disclosure

Claude Code was used on this project, and ElevenLabs was used for voice.

## Open-source credits

Sotorko is built with Next.js, React, TypeScript, Tailwind CSS, Base UI, Motion, Sonner, input-otp, Recharts,
next-themes, class-variance-authority, clsx, ESLint and PostCSS. Fonts: Sora, Manrope, Anek Bangla and Noto Sans
Bengali (SIL Open Font License). The Telegram icon is from Simple Icons (CC0). The moving phrase row and the
rippling headline come from [Taste Skill](https://github.com/Leonxlnx/taste-skill) (MIT).

## License

[MIT](LICENSE) © 2026 Hollow Vale.
