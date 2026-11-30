// Prepared demo results. Nothing here is computed in the browser: every verdict, score and signal was
// worked out in advance with the scoring formula
//   risk = 1 - (1 - p_scam)(1 - 0.6 rules)(1 - 0.8 reputation)(1 - 0.5 similarity)
// and the red-flag rules. Phone numbers are masked, as the real product shows them.

import type { Lang } from "@/lib/i18n";

export type Verdict = "safe" | "suspicious" | "scam";
export type Kind = "message" | "screenshot" | "number" | "link";
export type NumberStatus = "unknown" | "suspected" | "confirmed" | "cleared";
export type Category =
  | "mfs_impersonation"
  | "otp_pin_request"
  | "wrong_send_refund"
  | "prize_lottery"
  | "job_offer"
  | "loan_offer"
  | "investment_betting"
  | "phishing_link"
  | "fake_app_malware"
  | "other";

type T = { bn: string; en: string };

export type Flag = {
  rule: string;
  title: T;
  /** The exact words in the message text that fired the rule, marked on the result. */
  phrase?: string;
  note?: T;
};

export type Entity = {
  kind: "phone" | "url";
  value: string;
  status: NumberStatus | "fake" | "shortener" | "official";
  reports: number;
  days: number;
};

export type Demo = {
  id: string;
  kind: Kind;
  script: "bangla" | "banglish" | "english";
  label: T;
  sender?: string;
  time?: T;
  /** The message as received (never translated: Sotorko reads what people actually get). */
  text?: string;
  image?: { src: string; width: number; height: number; alt: T };
  input?: string;
  verdict: Verdict;
  score: number;
  signals?: { model: number; rules: number; reputation: number; similarity: number };
  floor?: { rule: string; min: number };
  flags: Flag[];
  explanation: T;
  actions: { bn: string[]; en: string[] };
  entities?: Entity[];
  wave?: string;
  ad?: boolean;
  number?: {
    masked: string;
    status: NumberStatus;
    reports: number;
    checks: number;
    firstSeen: T;
    lastSeen: T;
    top: Category[];
    daily: number[];
  };
  link?: {
    scheme: string;
    host: string;
    path: string;
    /** Parts of the host or scheme to mark as the risky part. */
    bad: string[];
    official?: string;
    https: boolean;
  };
};

const R01: T = { bn: "পিন/ওটিপি চাওয়া হয়েছে", en: "Asks for your PIN or OTP" };
const R02: T = { bn: "অ্যাকাউন্ট বন্ধের হুমকি", en: "Threatens to close your account" };
const R03: T = { bn: "লটারি বা পুরস্কারের লোভ", en: "Prize or lottery bait" };
const R04: T = { bn: "ভুল করে টাকা পাঠানোর গল্প", en: "The “sent by mistake” story" };
const R05: T = { bn: "চাকরির জন্য ফি চাওয়া", en: "A job that needs a fee" };
const R08: T = { bn: "তাড়াহুড়া করতে বলা হচ্ছে", en: "Pushes you to hurry" };
const R09: T = { bn: "সন্দেহজনক লিংক", en: "Suspicious link" };
const R10: T = { bn: "নকল ব্র্যান্ডের ওয়েবসাইট", en: "Fake brand website" };
const R12: T = { bn: "রিমোট অ্যাপ বসাতে বলা", en: "Asks you to install a remote-access app" };
const R13: T = { bn: "টাকা পেতে আগে টাকা পাঠাতে বলা", en: "Pay money to receive money" };
const R15: T = { bn: "গোপন রাখতে বলা", en: "Asks you to keep it secret" };

export const DEMOS: Demo[] = [
  {
    id: "otp-scam",
    kind: "message",
    script: "bangla",
    label: { bn: "বিকাশ ওটিপি", en: "bKash OTP" },
    sender: "+880 17••-•••678",
    time: { bn: "সকাল ১০:৪২", en: "10:42 AM" },
    text: "প্রিয় গ্রাহক, আপনার বিকাশ অ্যাকাউন্টটি ২৪ ঘণ্টার মধ্যে বন্ধ হয়ে যাবে। চালু রাখতে এখনই আপনার ওটিপি কোডটি এই নম্বরে বলুন: 017••-•••678",
    verdict: "scam",
    score: 92,
    signals: { model: 0.82, rules: 0.65, reputation: 0.35, similarity: 0 },
    floor: { rule: "R01", min: 70 },
    flags: [
      { rule: "R01", title: R01, phrase: "এখনই আপনার ওটিপি কোডটি এই নম্বরে বলুন" },
      { rule: "R02", title: R02, phrase: "বন্ধ হয়ে যাবে" },
      { rule: "R08", title: R08, phrase: "২৪ ঘণ্টার মধ্যে" },
    ],
    explanation: {
      bn: "এই মেসেজে আপনার ওটিপি চাওয়া হয়েছে, আর অ্যাকাউন্ট বন্ধের ভয় দেখানো হয়েছে। বিকাশ, নগদ বা কোনো ব্যাংক কখনো মেসেজ বা ফোনে ওটিপি চায় না। ২৪ ঘণ্টার সময় বেঁধে দেওয়াও তাড়াহুড়া করানোর পরিচিত কৌশল।",
      en: "This message asks for your OTP and threatens to close your account. bKash, Nagad and banks never ask for an OTP by message or phone. A 24-hour deadline is a known trick to rush you.",
    },
    actions: {
      bn: ["পিন বা ওটিপি কাউকে দেবেন না।", "অফিসিয়াল হেল্পলাইনে নিজে কল করে যাচাই করুন।", "নম্বরটি রিপোর্ট করুন, যাতে অন্যরা সতর্ক থাকেন।"],
      en: ["Never share your PIN or OTP.", "Call the official helpline yourself to check.", "Report the number so others are warned."],
    },
    entities: [{ kind: "phone", value: "017••-•••-678", status: "suspected", reports: 4, days: 7 }],
  },
  {
    id: "wrong-send",
    kind: "message",
    script: "bangla",
    label: { bn: "ভুল করে পাঠানো", en: "Sent by mistake" },
    sender: "+880 18••-•••245",
    time: { bn: "সকাল ৯:১৮", en: "9:18 AM" },
    text: "ভাই, ভুল করে আপনার নম্বরে ৫,০০০ টাকা পাঠিয়ে ফেলেছি। খুব বিপদে আছি, দয়া করে টাকাটা এই নম্বরে ফেরত দিন: 018••-•••245। কাউকে বলার দরকার নেই।",
    verdict: "scam",
    score: 96,
    signals: { model: 0.76, rules: 0.35, reputation: 0.99, similarity: 0 },
    floor: { rule: "REP", min: 85 },
    flags: [
      { rule: "R04", title: R04, phrase: "ভুল করে আপনার নম্বরে ৫,০০০ টাকা পাঠিয়ে ফেলেছি" },
      { rule: "REP", title: { bn: "নিশ্চিত প্রতারক নম্বর, ১২ বার রিপোর্ট", en: "Confirmed scam number, reported 12 times" }, phrase: "018••-•••245" },
      { rule: "R15", title: R15, phrase: "কাউকে বলার দরকার নেই" },
    ],
    explanation: {
      bn: "এই মেসেজে “ভুল করে টাকা পাঠানো”র গল্প বলে টাকা ফেরত চাওয়া হয়েছে। নম্বরটি মডারেটর-নিশ্চিত প্রতারক নম্বর, গত ৪ দিনে ১২ বার রিপোর্ট হয়েছে। সত্যিই ভুল করে কেউ টাকা পাঠালে তা ফেরত হয় অফিসিয়াল হেল্পলাইন দিয়ে।",
      en: "This message tells a “sent by mistake” story and asks for the money back. The number is a moderator-confirmed scam number, reported 12 times in 4 days. A real mistaken transfer is reversed through the official helpline.",
    },
    actions: {
      bn: ["নিজের লেনদেনের ইতিহাস আগে দেখে নিন: টাকা সত্যিই এসেছে কি না।", "টাকা ফেরত দেবেন না; দরকার হলে অফিসিয়াল হেল্পলাইনে যোগাযোগ করুন।", "নম্বরটি ব্লক করে রিপোর্ট করুন।"],
      en: ["Check your own transaction history first: did the money really arrive?", "Don't send anything back; contact the official helpline if needed.", "Block and report the number."],
    },
    entities: [{ kind: "phone", value: "018••-•••-245", status: "confirmed", reports: 12, days: 4 }],
    wave: "wrong-send",
  },
  {
    id: "prize-banglish",
    kind: "message",
    script: "banglish",
    label: { bn: "লটারি, বাংলিশ", en: "Lottery, Banglish" },
    sender: "+880 19••-•••031",
    time: { bn: "গতকাল", en: "Yesterday" },
    text: "Abhinandan! Apni Grameenphone er lucky draw te 50,000 taka jitechen. Taka pete 500 taka processing fee ei number e bKash korun: 019••-•••031. Offer aj raat 12 tay shesh.",
    verdict: "scam",
    score: 97,
    signals: { model: 0.91, rules: 0.55, reputation: 0.2, similarity: 0.89 },
    flags: [
      { rule: "R13", title: R13, phrase: "Taka pete 500 taka processing fee ei number e bKash korun" },
      { rule: "R03", title: R03, phrase: "lucky draw te 50,000 taka jitechen" },
      { rule: "R08", title: R08, phrase: "Offer aj raat 12 tay shesh" },
    ],
    explanation: {
      bn: "এখানে লটারি জেতার কথা বলে টাকা পেতে আগে ৫০০ টাকা “প্রসেসিং ফি” পাঠাতে বলা হয়েছে। আসল পুরস্কারে কখনো আগে টাকা দিতে হয় না। রাতের মধ্যে অফার শেষ বলে তাড়াহুড়াও করানো হচ্ছে।",
      en: "It says you won a lottery, then asks you to send Tk 500 as a “processing fee” first. Real prizes never ask for money up front. The midnight deadline is there to rush you.",
    },
    actions: {
      bn: ["কোনো ফি পাঠাবেন না।", "অপারেটরের অফিসিয়াল অ্যাপে অফারটি নিজে যাচাই করুন।", "নম্বরটি রিপোর্ট করুন।"],
      en: ["Don't send any fee.", "Check the offer yourself in the operator's official app.", "Report the number."],
    },
    entities: [{ kind: "phone", value: "019••-•••-031", status: "suspected", reports: 2, days: 7 }],
    wave: "victory-lottery",
  },
  {
    id: "job-fee",
    kind: "message",
    script: "english",
    label: { bn: "চাকরির ফি, ইংরেজি", en: "Job fee, English" },
    sender: "JOBS-BD",
    time: { bn: "সোমবার", en: "Monday" },
    text: "Part-time job offer! Work from home and earn Tk 3,000 per day. Only 20 seats left. Pay Tk 500 registration fee to confirm your seat: bit.ly/job-bd-2026",
    verdict: "scam",
    score: 94,
    signals: { model: 0.86, rules: 0.4, reputation: 0, similarity: 0.87 },
    flags: [
      { rule: "R05", title: R05, phrase: "Pay Tk 500 registration fee to confirm your seat" },
      { rule: "R09", title: R09, phrase: "bit.ly/job-bd-2026" },
      { rule: "R08", title: R08, phrase: "Only 20 seats left" },
    ],
    explanation: {
      bn: "চাকরির প্রস্তাব দিয়ে আসন নিশ্চিত করতে ৫০০ টাকা রেজিস্ট্রেশন ফি চাওয়া হয়েছে। আসল নিয়োগে টাকা লাগে না। শর্ট লিংকটি আসল ঠিকানা লুকিয়ে রাখে।",
      en: "It offers a job and asks for a Tk 500 registration fee to hold your seat. Real employers don't charge you to hire you. The short link hides where it really goes.",
    },
    actions: {
      bn: ["কোনো ফি পাঠাবেন না।", "লিংকে ঢুকবেন না।", "কোম্পানির নাম আর ঠিকানা আলাদা করে খুঁজে দেখুন।"],
      en: ["Don't pay any fee.", "Don't open the link.", "Look up the company's name and address separately."],
    },
    entities: [{ kind: "url", value: "bit.ly/job-bd-2026", status: "shortener", reports: 0, days: 7 }],
    wave: "job-fee",
  },
  {
    id: "remote-app",
    kind: "message",
    script: "bangla",
    label: { bn: "AnyDesk বসাতে বলা", en: "Install AnyDesk" },
    sender: "+880 16••-•••519",
    time: { bn: "রবিবার", en: "Sunday" },
    text: "আমি বিকাশ অফিস থেকে বলছি। আপনার অ্যাকাউন্ট আপডেট করতে হবে, না হলে লেনদেন বন্ধ থাকবে। প্লে স্টোর থেকে AnyDesk ইনস্টল করে স্ক্রিনে আসা ৯ অঙ্কের কোডটি আমাকে দিন।",
    verdict: "scam",
    score: 93,
    signals: { model: 0.9, rules: 0.5, reputation: 0, similarity: 0 },
    flags: [
      { rule: "R12", title: R12, phrase: "AnyDesk ইনস্টল করে স্ক্রিনে আসা ৯ অঙ্কের কোডটি আমাকে দিন" },
      { rule: "R02", title: R02, phrase: "না হলে লেনদেন বন্ধ থাকবে" },
    ],
    explanation: {
      bn: "এখানে বিকাশ অফিসের লোক সেজে AnyDesk বসাতে বলা হয়েছে। এই অ্যাপ দিয়ে অন্য কেউ আপনার ফোন চালাতে পারে, আপনার পিনও দেখতে পারে। বিকাশ কখনো কোনো অ্যাপ বসাতে বলে না।",
      en: "Someone posing as the bKash office asks you to install AnyDesk. With it a stranger can control your phone and see your PIN. bKash never asks you to install an app.",
    },
    actions: {
      bn: ["কোনো অ্যাপ ইনস্টল করবেন না, কোড দেবেন না।", "ইতিমধ্যে ইনস্টল করে থাকলে অ্যাপটি মুছে ফেলুন আর পিন বদলান।", "অফিসিয়াল হেল্পলাইনে নিজে কল করুন।"],
      en: ["Don't install anything or share a code.", "If you already installed it, delete the app and change your PIN.", "Call the official helpline yourself."],
    },
  },
  {
    id: "bank-otp-real",
    kind: "message",
    script: "english",
    label: { bn: "ব্যাংকের আসল ওটিপি", en: "Real bank OTP" },
    sender: "MyBank",
    time: { bn: "সকাল ১১:০৫", en: "11:05 AM" },
    text: "Your OTP for online payment of Tk 1,250.00 is 4••••2. It is valid for 3 minutes. Do not share this OTP with anyone. Bank staff will never ask for it.",
    verdict: "safe",
    score: 8,
    signals: { model: 0.08, rules: 0, reputation: 0, similarity: 0 },
    flags: [],
    explanation: {
      bn: "এটি ব্যাংকের সাধারণ ওটিপি মেসেজ। এখানে কিছু চাওয়া হয়নি, বরং নিজেই বলা আছে “কাউকে দেবেন না”। আপনি নিজে পেমেন্ট শুরু করে থাকলে এটি স্বাভাবিক।",
      en: "This is an ordinary OTP message from a bank. It asks you for nothing, and it says itself “do not share”. If you started this payment yourself, it is normal.",
    },
    actions: {
      bn: ["এই কোড শুধু আপনি নিজে ব্যবহার করবেন।", "পেমেন্ট আপনি শুরু না করে থাকলে কাউকে কোড দেবেন না, ব্যাংককে জানান।"],
      en: ["Use this code only yourself.", "If you didn't start this payment, share the code with no one and tell your bank."],
    },
  },
  {
    id: "short-link",
    kind: "message",
    script: "english",
    label: { bn: "অজানা শর্ট লিংক", en: "Unknown short link" },
    sender: "+880 13••-•••770",
    time: { bn: "শনিবার", en: "Saturday" },
    text: "You have a pending reward from your network. Claim before it expires: tinyurl.com/claim-gift-bd",
    verdict: "suspicious",
    score: 51,
    signals: { model: 0.38, rules: 0.35, reputation: 0, similarity: 0 },
    flags: [
      { rule: "R09", title: R09, phrase: "tinyurl.com/claim-gift-bd" },
      { rule: "R03", title: R03, phrase: "You have a pending reward" },
    ],
    explanation: {
      bn: "অচেনা শর্ট লিংক আর অস্পষ্ট পুরস্কারের কথা আছে। সরাসরি টাকা বা পিন চাওয়া হয়নি, তবে লিংকের আসল ঠিকানা দেখা যায় না, তাই না ঢোকাই ভালো।",
      en: "There is an unknown short link and a vague reward. It doesn't ask for money or a PIN directly, but the link hides where it goes, so it is safer not to open it.",
    },
    actions: {
      bn: ["লিংকে ঢুকবেন না।", "অফারটি সত্যি কি না অপারেটরের অফিসিয়াল অ্যাপে দেখুন।"],
      en: ["Don't open the link.", "Check the offer in your operator's official app."],
    },
    entities: [{ kind: "url", value: "tinyurl.com/claim-gift-bd", status: "shortener", reports: 0, days: 7 }],
  },
  {
    id: "data-pack-ad",
    kind: "message",
    script: "bangla",
    label: { bn: "ইন্টারনেট প্যাকের বিজ্ঞাপন", en: "Data pack advert" },
    sender: "OPERATOR",
    time: { bn: "শুক্রবার", en: "Friday" },
    text: "মাত্র ১৪৯ টাকায় ৩০ জিবি ইন্টারনেট, মেয়াদ ৩০ দিন। কিনতে অপারেটরের অ্যাপে যান বা নিকটস্থ রিটেইলারে বলুন।",
    verdict: "safe",
    score: 12,
    signals: { model: 0.12, rules: 0, reputation: 0, similarity: 0 },
    ad: true,
    flags: [],
    explanation: {
      bn: "এটি একটি মোবাইল অপারেটরের ইন্টারনেট প্যাকের বিজ্ঞাপন বলে মনে হচ্ছে। এখানে পিন, ওটিপি বা টাকা পাঠাতে বলা হয়নি, কোনো লিংকও নেই।",
      en: "This looks like a mobile operator's data pack advert. It doesn't ask for a PIN, an OTP or money, and it has no link.",
    },
    actions: {
      bn: ["কিনতে চাইলে অপারেটরের অফিসিয়াল অ্যাপই ব্যবহার করুন।"],
      en: ["If you want it, buy through the operator's official app."],
    },
  },
  {
    id: "family",
    kind: "message",
    script: "bangla",
    label: { bn: "পরিবারের মেসেজ", en: "Message from family" },
    sender: "আম্মু",
    time: { bn: "রাত ৮:৩০", en: "8:30 PM" },
    text: "মা, আমি ঠিকমতো বাসায় পৌঁছে গেছি। রাতে খেয়ে ফোন দেব।",
    verdict: "safe",
    score: 3,
    signals: { model: 0.03, rules: 0, reputation: 0, similarity: 0 },
    flags: [],
    explanation: {
      bn: "এটি পরিচিত কারো সাধারণ ব্যক্তিগত মেসেজ বলে মনে হচ্ছে। এখানে টাকা, পিন বা লিংকের কোনো কথা নেই।",
      en: "This looks like an ordinary personal message from someone you know. There is no money, PIN or link in it.",
    },
    actions: { bn: ["কিছু করার দরকার নেই।"], en: ["Nothing to do."] },
  },
  {
    id: "ss-nagad-bonus",
    kind: "screenshot",
    script: "banglish",
    label: { bn: "নগদ বোনাসের স্ক্রিনশট", en: "Nagad bonus screenshot" },
    image: { src: "/demo/screenshot-nagad-bonus.png", width: 360, height: 640, alt: { bn: "একটি এসএমএসের স্ক্রিনশট, নগদ বোনাসের কথা বলে পিন চাওয়া হয়েছে", en: "A screenshot of an SMS about a Nagad bonus that asks for a PIN" } },
    text: "Apnar Nagad account e 25,000 taka bonus ese gese. Claim korte ekhoni PIN number din ei link e: nagad-bonus.top/claim",
    verdict: "scam",
    score: 98,
    signals: { model: 0.93, rules: 0.95, reputation: 0, similarity: 0.9 },
    floor: { rule: "R01", min: 70 },
    flags: [
      { rule: "R01", title: R01, phrase: "PIN number din" },
      { rule: "R10", title: R10, phrase: "nagad-bonus.top/claim", note: { bn: "অফিসিয়াল: nagad.com.bd", en: "Official: nagad.com.bd" } },
      { rule: "R03", title: R03, phrase: "25,000 taka bonus ese gese" },
      { rule: "R08", title: R08, phrase: "ekhoni" },
    ],
    explanation: {
      bn: "ছবির মেসেজে বোনাসের লোভ দেখিয়ে পিন চাওয়া হয়েছে, আর লিংকটি নগদের নামে কিন্তু অফিসিয়াল ঠিকানা নয়। নগদ বা কোনো ওয়ালেট কখনো পিন চায় না।",
      en: "The message in the image dangles a bonus and asks for your PIN, and the link uses Nagad's name but is not its official address. No wallet ever asks for your PIN.",
    },
    actions: {
      bn: ["পিন কাউকে দেবেন না, লিংকে ঢুকবেন না।", "পিন দিয়ে থাকলে এখনই অ্যাপ থেকে পিন বদলান আর হেল্পলাইনে কল করুন।", "মেসেজটি রিপোর্ট করুন।"],
      en: ["Don't share your PIN or open the link.", "If you already entered it, change your PIN in the app now and call the helpline.", "Report the message."],
    },
    entities: [{ kind: "url", value: "nagad-bonus.top", status: "fake", reports: 6, days: 3 }],
    wave: "nagad-bonus",
  },
  {
    id: "ss-send-money",
    kind: "screenshot",
    script: "english",
    label: { bn: "লেনদেনের স্ক্রিনশট", en: "Transaction screenshot" },
    image: { src: "/demo/screenshot-send-money.png", width: 360, height: 640, alt: { bn: "একটি সাধারণ সেন্ড মানি নিশ্চিতকরণ এসএমএসের স্ক্রিনশট", en: "A screenshot of an ordinary Send Money confirmation SMS" } },
    text: "Send Money Tk 1,500.00 to 01•••••••42 successful. Fee Tk 5.00. Balance Tk 3,920.50. TrxID 9KX7••••Q2 at 30/11/2026 09:12",
    verdict: "safe",
    score: 5,
    signals: { model: 0.05, rules: 0, reputation: 0, similarity: 0 },
    flags: [],
    explanation: {
      bn: "এটি একটি সাধারণ লেনদেনের নিশ্চিতকরণ মেসেজ। এখানে কিছু চাওয়া হয়নি, কোনো লিংকও নেই।",
      en: "This is an ordinary transaction confirmation. It asks for nothing and has no link.",
    },
    actions: { bn: ["লেনদেনটি আপনার করা কি না মিলিয়ে নিন।"], en: ["Check that you made this transaction."] },
  },
  {
    id: "num-confirmed",
    kind: "number",
    script: "english",
    label: { bn: "রিফান্ড চাওয়া নম্বর", en: "Refund caller" },
    input: "018••-•••-245",
    verdict: "scam",
    score: 96,
    flags: [
      { rule: "REP", title: { bn: "১২ বার রিপোর্ট, মডারেটর নিশ্চিত করেছেন", en: "Reported 12 times, confirmed by a moderator" } },
      { rule: "CAT", title: { bn: "প্রধানত “ভুল করে টাকা পাঠানো” প্রতারণায়", en: "Mostly in “sent by mistake” scams" } },
      { rule: "CHK", title: { bn: "৫৭ বার যাচাই হয়েছে, বেশিরভাগ প্রতারণার মেসেজে", en: "Checked 57 times, mostly inside scam messages" } },
    ],
    explanation: {
      bn: "এই নম্বরটি মডারেটর-নিশ্চিত প্রতারক নম্বর। গত ৪ দিনে ১২ জন রিপোর্ট করেছেন, বেশিরভাগ “ভুল করে টাকা পাঠানো”র গল্পে।",
      en: "This is a moderator-confirmed scam number. 12 people reported it in 4 days, mostly for the “sent by mistake” story.",
    },
    actions: {
      bn: ["নিজের লেনদেনের ইতিহাস আগে দেখে নিন।", "টাকা ফেরতের বিষয়ে অফিসিয়াল হেল্পলাইনে যোগাযোগ করুন।", "এই নম্বরে টাকা পাঠাবেন না।"],
      en: ["Check your own transaction history first.", "For refunds, contact the official helpline.", "Don't send money to this number."],
    },
    number: {
      masked: "018••-•••-245",
      status: "confirmed",
      reports: 12,
      checks: 57,
      firstSeen: { bn: "৪ দিন আগে", en: "4 days ago" },
      lastSeen: { bn: "আজ সকাল ৯:৩০", en: "Today, 9:30 AM" },
      top: ["wrong_send_refund", "mfs_impersonation"],
      daily: [0, 0, 1, 2, 2, 3, 4],
    },
    wave: "wrong-send",
  },
  {
    id: "num-suspected",
    kind: "number",
    script: "english",
    label: { bn: "ওটিপি চাওয়া নম্বর", en: "OTP caller" },
    input: "017••-•••-678",
    verdict: "suspicious",
    score: 57,
    flags: [
      { rule: "REP", title: { bn: "৪ বার রিপোর্ট, এখনো মডারেটর দেখেননি", en: "Reported 4 times, not yet reviewed" } },
      { rule: "CAT", title: { bn: "ওটিপি চাওয়া মেসেজে পাওয়া গেছে", en: "Seen in messages that ask for an OTP" } },
    ],
    explanation: {
      bn: "নম্বরটির বিরুদ্ধে ৪টি রিপোর্ট আছে, এখনো মডারেটর যাচাই করেননি। ওটিপি চাওয়া মেসেজে নম্বরটি দেখা গেছে, তাই সাবধান থাকুন।",
      en: "There are 4 reports against this number, not yet reviewed by a moderator. It has appeared in messages asking for an OTP, so be careful.",
    },
    actions: {
      bn: ["এই নম্বরকে পিন, ওটিপি বা টাকা দেবেন না।", "অফিসিয়াল হেল্পলাইনে নিজে কল করে যাচাই করুন।"],
      en: ["Don't give this number a PIN, an OTP or money.", "Call the official helpline yourself to check."],
    },
    number: {
      masked: "017••-•••-678",
      status: "suspected",
      reports: 4,
      checks: 9,
      firstSeen: { bn: "৬ দিন আগে", en: "6 days ago" },
      lastSeen: { bn: "গতকাল", en: "Yesterday" },
      top: ["otp_pin_request"],
      daily: [1, 0, 1, 0, 1, 0, 1],
    },
  },
  {
    id: "num-unknown",
    kind: "number",
    script: "english",
    label: { bn: "নতুন নম্বর", en: "New number" },
    input: "015••-•••-102",
    verdict: "safe",
    score: 6,
    flags: [],
    explanation: {
      bn: "এই নম্বরের বিরুদ্ধে এখনো কোনো রিপোর্ট নেই। তবে রিপোর্ট না থাকা মানেই নিরাপদ নয়; মেসেজে কী চাওয়া হয়েছে সেটাই আসল।",
      en: "There are no reports against this number yet. But no reports doesn't mean safe; what the message asks you to do matters most.",
    },
    actions: {
      bn: ["পিন, ওটিপি বা টাকা চাইলে মেসেজটিও যাচাই করুন।", "প্রতারণা মনে হলে নম্বরটি রিপোর্ট করুন।"],
      en: ["If it asks for a PIN, an OTP or money, check the message too.", "If it feels like a scam, report the number."],
    },
    number: {
      masked: "015••-•••-102",
      status: "unknown",
      reports: 0,
      checks: 1,
      firstSeen: { bn: "আজ", en: "Today" },
      lastSeen: { bn: "কোনো রিপোর্ট নেই", en: "No reports" },
      top: [],
      daily: [0, 0, 0, 0, 0, 0, 0],
    },
  },
  {
    id: "link-lookalike",
    kind: "link",
    script: "english",
    label: { bn: "নকল বিকাশ লিংক", en: "Fake bKash link" },
    input: "http://bkash-offer.xyz/claim",
    verdict: "scam",
    score: 88,
    flags: [
      { rule: "R10", title: { bn: "ওয়ালেটের নাম আছে, কিন্তু অফিসিয়াল ঠিকানা নয়", en: "Uses a wallet's name, but not its official address" }, note: { bn: "অফিসিয়াল: bkash.com", en: "Official: bkash.com" } },
      { rule: "R09", title: { bn: "সস্তা, ঝুঁকিপূর্ণ ডোমেইন (.xyz)", en: "A cheap, risky domain (.xyz)" } },
      { rule: "R09", title: { bn: "HTTPS নেই", en: "No HTTPS" } },
    ],
    explanation: {
      bn: "লিংকে বিকাশের নাম আছে, কিন্তু এটি বিকাশের অফিসিয়াল ঠিকানা নয়। .xyz সস্তা ডোমেইন, আর HTTPS নেই। এমন নকল সাইট পিন বা ওটিপি চুরি করতে বানানো হয়।",
      en: "The link uses bKash's name but is not bKash's official address. .xyz is a cheap domain, and there's no HTTPS. Fake sites like this are built to steal PINs and OTPs.",
    },
    actions: {
      bn: ["লিংকে ঢুকবেন না, কিছু লিখবেন না।", "অফিসিয়াল অ্যাপ খুলুন, অথবা bkash.com নিজে টাইপ করুন।", "লিংকটি রিপোর্ট করুন।"],
      en: ["Don't open the link or type anything into it.", "Open the official app, or type bkash.com yourself.", "Report the link."],
    },
    link: { scheme: "http", host: "bkash-offer.xyz", path: "/claim", bad: ["bkash", "xyz", "http"], official: "bkash.com", https: false },
  },
  {
    id: "link-short",
    kind: "link",
    script: "english",
    label: { bn: "শর্ট লিংক", en: "Short link" },
    input: "bit.ly/3Xq9-claim",
    verdict: "suspicious",
    score: 55,
    flags: [
      { rule: "R09", title: { bn: "শর্ট লিংক আসল ঠিকানা লুকিয়ে রাখে", en: "A short link hides the real address" } },
      { rule: "REP", title: { bn: "এখনো কোনো রিপোর্ট নেই", en: "No reports yet" } },
    ],
    explanation: {
      bn: "এটি একটি শর্ট লিংক, তাই আসলে কোথায় নিয়ে যাবে দেখা যায় না। রিপোর্ট নেই, তবে অচেনা কেউ পাঠালে না খোলাই ভালো।",
      en: "This is a short link, so you can't see where it really goes. There are no reports, but if a stranger sent it, it's safer not to open it.",
    },
    actions: {
      bn: ["পাঠানো মানুষটিকে চিনলে জিজ্ঞেস করুন লিংকটি কিসের।", "পিন বা ওটিপি চাইলে সঙ্গে সঙ্গে বন্ধ করুন।"],
      en: ["If you know the sender, ask what the link is for.", "If it asks for a PIN or OTP, close it at once."],
    },
    link: { scheme: "https", host: "bit.ly", path: "/3Xq9-claim", bad: ["bit.ly"], https: true },
  },
  {
    id: "link-official",
    kind: "link",
    script: "english",
    label: { bn: "বিকাশের আসল ঠিকানা", en: "Real bKash address" },
    input: "https://www.bkash.com",
    verdict: "safe",
    score: 4,
    flags: [],
    explanation: {
      bn: "এটি বিকাশের অফিসিয়াল ঠিকানা, আর সংযোগ HTTPS দিয়ে সুরক্ষিত। তবু কেউ লিংক পাঠিয়ে পিন চাইলে সেটি প্রতারণা।",
      en: "This is bKash's official address, and the connection uses HTTPS. Still, anyone who sends a link and asks for your PIN is a scammer.",
    },
    actions: {
      bn: ["নিজে টাইপ করে খোলাই সবচেয়ে নিরাপদ।"],
      en: ["Typing the address yourself is the safest way."],
    },
    link: { scheme: "https", host: "www.bkash.com", path: "", bad: [], official: "bkash.com", https: true },
  },
];

export function getDemo(id: string): Demo | undefined {
  return DEMOS.find((d) => d.id === id);
}

export function demosOf(kind: Kind): Demo[] {
  return DEMOS.filter((d) => d.kind === kind);
}

export function tr(t: T, lang: Lang): string {
  return t[lang];
}
