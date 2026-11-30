// One place for the facts the whole site repeats. Change a value here and every page follows.

export const SITE = {
  team: "Hollow Vale",
  // Telegram bot usernames must end in "bot". Changing it here updates the QR code and every mention.
  telegramBot: "SotorkoBot",
  // Placeholder contact address until the project has its own domain.
  partnerEmail: "partners@sotorko.example",
  helplines: {
    bangladeshBank: "16236",
    emergency: "999",
  },
} as const;

export const telegramUrl = `https://t.me/${SITE.telegramBot}`;
