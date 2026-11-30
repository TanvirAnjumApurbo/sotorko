// Demo scam waves for the campaign radar. In the real product the radar job groups scam and
// suspicious checks every 15 minutes with HDBSCAN; here the waves are prepared, with masked examples.

import type { Category } from "./demos";

type T = { bn: string; en: string };

export type Wave = {
  id: string;
  title: T;
  summary: T;
  status: "active" | "new" | "fading";
  size: number;
  growth: number;
  firstSeen: T;
  daily: number[];
  categories: Category[];
  example: string;
  demo?: string;
};

export const WAVES: Wave[] = [
  {
    id: "account-otp",
    title: { bn: "“অ্যাকাউন্ট বন্ধ” ওটিপি মেসেজ", en: "“Account will be closed” OTP messages" },
    summary: {
      bn: "বিকাশ বা নগদের নামে অ্যাকাউন্ট বন্ধের ভয় দেখিয়ে ওটিপি চাওয়া মেসেজ, সাধারণত ২৪ ঘণ্টার সময় বেঁধে।",
      en: "Messages in bKash's or Nagad's name that threaten to close your account and ask for the OTP, usually within 24 hours.",
    },
    status: "active",
    size: 148,
    growth: 23,
    firstSeen: { bn: "৬ দিন আগে", en: "6 days ago" },
    daily: [6, 9, 14, 18, 26, 34, 41],
    categories: ["otp_pin_request", "mfs_impersonation"],
    example: "প্রিয় গ্রাহক, আপনার বিকাশ অ্যাকাউন্টটি ২৪ ঘণ্টার মধ্যে বন্ধ হয়ে যাবে। চালু রাখতে ওটিপি বলুন: 01•••-••••••",
    demo: "otp-scam",
  },
  {
    id: "victory-lottery",
    title: { bn: "বিজয় দিবসের লটারি অফার", en: "Victory Day lottery offers" },
    summary: {
      bn: "১৬ ডিসেম্বরের আগে “বিজয় দিবস লাকি ড্র” জেতার কথা বলে প্রসেসিং ফি চাওয়া মেসেজ, বাংলা ও বাংলিশে।",
      en: "Messages ahead of 16 December that say you won a “Victory Day lucky draw” and ask for a processing fee, in Bangla and Banglish.",
    },
    status: "new",
    size: 52,
    growth: 11,
    firstSeen: { bn: "৪ দিন আগে", en: "4 days ago" },
    daily: [0, 0, 3, 6, 9, 15, 19],
    categories: ["prize_lottery"],
    example: "Abhinandan! Bijoy Dibosh lucky draw te apni 50,000 taka jitechen. Processing fee 500 taka pathan: 019••-••••••",
    demo: "prize-banglish",
  },
  {
    id: "wrong-send",
    title: { bn: "“ভুল করে টাকা পাঠিয়েছি” অনুরোধ", en: "“Sent by mistake” refund requests" },
    summary: {
      bn: "অচেনা নম্বর থেকে ভুল করে টাকা পাঠানোর গল্প বলে ফেরত চাওয়া কল ও মেসেজ। আসলে কোনো টাকা আসেনি।",
      en: "Calls and messages from strangers who say they sent money by mistake and ask for it back. No money ever arrived.",
    },
    status: "active",
    size: 93,
    growth: 4,
    firstSeen: { bn: "১২ দিন আগে", en: "12 days ago" },
    daily: [12, 14, 13, 15, 12, 14, 13],
    categories: ["wrong_send_refund", "mfs_impersonation"],
    example: "ভাই, ভুল করে আপনার নম্বরে ৫,০০০ টাকা পাঠিয়ে ফেলেছি, দয়া করে ফেরত দিন: 018••-••••••",
    demo: "wrong-send",
  },
  {
    id: "nagad-bonus",
    title: { bn: "নগদ বোনাসের ভুয়া লিংক", en: "Fake Nagad bonus links" },
    summary: {
      bn: "নগদের নামে বোনাসের লোভ দেখিয়ে নকল লিংকে পিন দিতে বলা মেসেজ, বেশিরভাগ স্ক্রিনশট হয়ে ছড়াচ্ছে।",
      en: "Messages that dangle a bonus in Nagad's name and send you to a fake link to enter your PIN, mostly shared as screenshots.",
    },
    status: "new",
    size: 37,
    growth: 9,
    firstSeen: { bn: "৩ দিন আগে", en: "3 days ago" },
    daily: [0, 0, 0, 2, 6, 12, 17],
    categories: ["phishing_link", "otp_pin_request"],
    example: "Apnar Nagad account e 25,000 taka bonus. Claim korte PIN din: nagad-bonus.top/…",
    demo: "ss-nagad-bonus",
  },
  {
    id: "job-fee",
    title: { bn: "ভুয়া পার্ট-টাইম চাকরির ফি", en: "Fake part-time job fees" },
    summary: {
      bn: "ঘরে বসে দিনে ৩,০০০ টাকা আয়ের প্রস্তাব, তারপর রেজিস্ট্রেশন ফি আর শর্ট লিংক।",
      en: "Offers to earn Tk 3,000 a day from home, followed by a registration fee and a short link.",
    },
    status: "active",
    size: 61,
    growth: 6,
    firstSeen: { bn: "৯ দিন আগে", en: "9 days ago" },
    daily: [4, 6, 7, 9, 10, 12, 13],
    categories: ["job_offer"],
    example: "Part-time job, earn Tk 3,000 per day. Pay Tk 500 registration fee: bit.ly/••••",
    demo: "job-fee",
  },
  {
    id: "free-data",
    title: { bn: "ফ্রি ইন্টারনেট প্যাকের লিংক", en: "Free data pack links" },
    summary: {
      bn: "“৫০ জিবি ফ্রি” পেতে লিংকে ঢুকে নম্বর আর ওটিপি দিতে বলা মেসেজ। গত তিন দিনে প্রায় থেমে গেছে।",
      en: "Messages promising “50 GB free” if you open a link and enter your number and OTP. Almost stopped in the last three days.",
    },
    status: "fading",
    size: 210,
    growth: 0,
    firstSeen: { bn: "১৮ দিন আগে", en: "18 days ago" },
    daily: [60, 52, 41, 30, 15, 8, 4],
    categories: ["phishing_link"],
    example: "Congratulations! Get 50GB free internet. Open link and verify with OTP: free-data-bd.click/…",
  },
];

export function getWave(id: string | undefined): Wave | undefined {
  return id ? WAVES.find((w) => w.id === id) : undefined;
}
