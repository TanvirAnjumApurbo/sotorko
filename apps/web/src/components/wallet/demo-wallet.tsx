"use client";

import { OTPInput, REGEXP_ONLY_DIGITS, type SlotProps } from "input-otp";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { CheckIcon, VerdictIcon } from "@/components/icons";
import { useI18n } from "@/components/providers";
import { cn } from "@/lib/cn";
import { bnDigits, num } from "@/lib/format";
import { fill, href } from "@/lib/i18n";
import { HoldButton } from "./hold-button";

type Screen = "home" | "send" | "checking" | "warn" | "safe" | "pin" | "done" | "cancelled";
type Contact = "scam" | "safe";

const NUMBERS: Record<Contact, string> = { scam: "018••-•••-245", safe: "017••-•••-555" };
const PRESET: Record<Contact, { amount: number; reference: { bn: string; en: string } }> = {
  scam: { amount: 5000, reference: { bn: "refund", en: "refund" } },
  safe: { amount: 2000, reference: { bn: "বাজার", en: "groceries" } },
};
const ORDER: Screen[] = ["home", "send", "checking", "warn", "safe", "pin", "done", "cancelled"];

/** DemoWallet: a fictional wallet that calls Sotorko before Send Money. Everything here is a
 *  prepared demo: the reported number gets the warning, Mum's number goes straight to the PIN. */
export function DemoWallet() {
  const { lang, t } = useI18n();
  const w = t.wallet.app;
  const reduce = useReducedMotion();
  const [screen, setScreen] = useState<Screen>("home");
  const [dir, setDir] = useState(1);
  const [showBalance, setShowBalance] = useState(false);
  const [contact, setContact] = useState<Contact | null>(null);
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [pin, setPin] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const n = (v: number) => num(v, lang);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (s: Screen) => {
    setDir(ORDER.indexOf(s) >= ORDER.indexOf(screen) ? 1 : -1);
    setScreen(s);
  };

  const pick = (c: Contact) => {
    setContact(c);
    setAmount(String(PRESET[c].amount));
    setReference(PRESET[c].reference[lang]);
  };

  const next = () => {
    if (!contact) return;
    go("checking");
    timer.current = window.setTimeout(() => go(contact === "scam" ? "warn" : "safe"), 1150);
  };

  const restart = () => {
    setContact(null);
    setAmount("");
    setReference("");
    setPin("");
    setShowBalance(false);
    setDir(-1);
    setScreen("home");
  };

  const amountText = amount ? `${lang === "bn" ? "৳" : "Tk"} ${n(Number(amount))}` : "";

  return (
    <div className="dw scope-light" data-theme="light">
      <div className="dw__status latin" aria-hidden="true">
        <span>9:41</span>
        <span>4G 72%</span>
      </div>
      <div className="dw__stage">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={screen}
            className="dw__screen"
            custom={dir}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 28 * dir }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -28 * dir }}
            transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
          >
            {screen === "home" && (
              <div className="dw__home">
                <header className="dw__bar">
                  <span className="dw__brand">{w.name}</span>
                  <span className="dw__tag">{t.common.demo}</span>
                </header>
                <p className="dw__hello">{w.hello}</p>
                <button type="button" className="dw__balance" onClick={() => setShowBalance((s) => !s)} aria-pressed={showBalance}>
                  <span className="dw__balance-label">{w.balance}</span>
                  <span className="dw__balance-value num">{showBalance ? `${lang === "bn" ? "৳" : "Tk"} ${num(12450.5, lang, { minimumFractionDigits: 2 })}` : w.show}</span>
                </button>
                <div className="dw__actions">
                  <button type="button" className="dw__action dw__action--on" onClick={() => go("send")}>
                    <span className="dw__action-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                    {w.actions.send}
                  </button>
                  {(["cashout", "recharge", "pay"] as const).map((k) => (
                    <span key={k} className="dw__action" aria-hidden="true">
                      <span className="dw__action-icon" />
                      {w.actions[k]}
                    </span>
                  ))}
                </div>
                <p className="dw__sub">{w.recent}</p>
                <ul className="dw__recent">
                  {w.recentItems.map((r) => (
                    <li key={r.name}>
                      <span className="dw__avatar">{r.name.slice(0, 1)}</span>
                      <span className="dw__recent-text">
                        <b>{r.name}</b>
                        <small>{r.detail}</small>
                      </span>
                      <span className={cn("dw__amount num", r.amount.startsWith("+") && "is-in")}>{r.amount}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {screen === "send" && (
              <div className="dw__send">
                <header className="dw__bar">
                  <button type="button" className="dw__back" onClick={() => go("home")} aria-label={t.common.back}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M15 5l-7 7 7 7" />
                    </svg>
                  </button>
                  <span className="dw__title">{w.sendTitle}</span>
                </header>
                <p className="dw__label">{w.contacts}</p>
                <div className="dw__contacts">
                  {(["scam", "safe"] as Contact[]).map((c) => (
                    <button key={c} type="button" className={cn("dw__contact", contact === c && "is-on")} onClick={() => pick(c)} aria-pressed={contact === c}>
                      <span className="dw__avatar">{c === "scam" ? "?" : w.contactSafe.slice(0, 1)}</span>
                      <span className="dw__contact-text">
                        <b>{c === "scam" ? w.contactScam : w.contactSafe}</b>
                        <small className="latin">{NUMBERS[c]}</small>
                      </span>
                    </button>
                  ))}
                </div>
                <label className="dw__label" htmlFor="dw-to">
                  {w.to}
                </label>
                <input id="dw-to" className="dw__field latin" value={contact ? NUMBERS[contact] : ""} readOnly placeholder="01XXXXXXXXX" />
                <div className="dw__row">
                  <div>
                    <label className="dw__label" htmlFor="dw-amount">
                      {w.amount}
                    </label>
                    <input
                      id="dw-amount"
                      className="dw__field dw__field--amount num"
                      inputMode="numeric"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    />
                  </div>
                  <div>
                    <label className="dw__label" htmlFor="dw-ref">
                      {w.reference}
                    </label>
                    <input id="dw-ref" className="dw__field" value={reference} onChange={(e) => setReference(e.target.value.slice(0, 24))} />
                  </div>
                </div>
                <div className="dw__foot">
                  <button type="button" className="dw__btn" onClick={next} disabled={!contact || !amount}>
                    {w.next}
                  </button>
                  <p className="dw__checked">
                    <Logo lang={lang} title="" className="h-[11px] w-auto text-[#0b1530]" />
                    {w.checkedBy}
                  </p>
                </div>
              </div>
            )}

            {screen === "checking" && (
              <div className="dw__checking" role="status">
                <span className="gold-dot" aria-hidden="true" />
                <p>{w.checking}</p>
                <Logo lang={lang} title="" className="h-[18px] w-auto text-[#0b1530]" />
              </div>
            )}

            {screen === "warn" && (
              <div className="dw__warn">
                <span className="dw__warn-icon" aria-hidden="true">
                  <VerdictIcon verdict="suspicious" className="size-8" />
                </span>
                <h3 className="dw__warn-title">{w.warnTitle}</h3>
                <p className="dw__warn-body">{fill(w.warnBody, { n: lang === "bn" ? bnDigits(12) : 12 })}</p>
                <dl className="dw__summary">
                  <dt>{w.to}</dt>
                  <dd className="latin">{NUMBERS.scam}</dd>
                  <dt>{w.amount}</dt>
                  <dd className="num">{amountText}</dd>
                  <dt>{w.reference}</dt>
                  <dd>{reference}</dd>
                </dl>
                <p className="dw__tip">{w.warnTip}</p>
                <div className="dw__foot">
                  <button type="button" className="dw__btn dw__btn--ink" onClick={() => go("cancelled")} autoFocus>
                    {w.cancel}
                  </button>
                  <HoldButton hint={w.holdHint} onConfirm={() => go("pin")} className="dw__hold">
                    {w.hold}
                  </HoldButton>
                  <p className="dw__checked">
                    <Logo lang={lang} title="" className="h-[11px] w-auto text-[#0b1530]" />
                    {w.checkedBy}
                  </p>
                </div>
              </div>
            )}

            {screen === "safe" && (
              <div className="dw__safe">
                <span className="dw__ok" aria-hidden="true">
                  <VerdictIcon verdict="safe" className="size-8" />
                </span>
                <h3 className="dw__warn-title">{w.safeTitle}</h3>
                <p className="dw__warn-body">{w.safeLine}</p>
                <dl className="dw__summary">
                  <dt>{w.to}</dt>
                  <dd className="latin">{NUMBERS.safe}</dd>
                  <dt>{w.amount}</dt>
                  <dd className="num">{amountText}</dd>
                </dl>
                <div className="dw__foot">
                  <button type="button" className="dw__btn" onClick={() => go("pin")} autoFocus>
                    {w.continue}
                  </button>
                </div>
              </div>
            )}

            {screen === "pin" && (
              <div className="dw__pin">
                <h3 className="dw__warn-title">{w.pinTitle}</h3>
                <p className="dw__warn-body">{w.pinHint}</p>
                <OTPInput
                  maxLength={5}
                  value={pin}
                  onChange={setPin}
                  pattern={REGEXP_ONLY_DIGITS}
                  inputMode="numeric"
                  aria-label={w.pinLabel}
                  autoFocus
                  containerClassName="dw__otp"
                  render={({ slots }) => (
                    <div className="dw__slots">
                      {slots.map((slot, i) => (
                        <PinSlot key={i} {...slot} />
                      ))}
                    </div>
                  )}
                />
                <div className="dw__foot">
                  <button type="button" className="dw__btn" disabled={pin.length < 5} onClick={() => go("done")}>
                    {w.confirm}
                  </button>
                </div>
              </div>
            )}

            {screen === "done" && (
              <div className="dw__end" role="status">
                <span className="dw__ok dw__ok--big" aria-hidden="true">
                  <CheckIcon className="size-8" />
                </span>
                <h3 className="dw__warn-title">{w.doneTitle}</h3>
                <p className="dw__end-amount num">{amountText}</p>
                <p className="dw__warn-body latin">{contact ? NUMBERS[contact] : ""}</p>
                <p className="dw__trx">
                  {w.trx} <span className="latin">DW7K2X9Q4M</span>
                </p>
                <p className="dw__tip">{w.doneLine}</p>
                <div className="dw__foot">
                  <button type="button" className="dw__btn dw__btn--ghost" onClick={restart}>
                    {w.restart}
                  </button>
                </div>
              </div>
            )}

            {screen === "cancelled" && (
              <div className="dw__end" role="status">
                <span className="dw__ok dw__ok--big" aria-hidden="true">
                  <CheckIcon className="size-8" />
                </span>
                <h3 className="dw__warn-title">{w.cancelledTitle}</h3>
                <p className="dw__warn-body">{w.cancelledLine}</p>
                <div className="dw__foot">
                  <a className="dw__btn dw__btn--ink" href={href(lang, "report/?demo=num-confirmed")}>
                    {w.report}
                  </a>
                  <button type="button" className="dw__btn dw__btn--ghost" onClick={restart}>
                    {w.restart}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function PinSlot({ char, isActive, hasFakeCaret }: SlotProps) {
  return (
    <span className={cn("dw__slot", isActive && "is-active", char && "is-filled")}>
      {char ? "●" : null}
      {hasFakeCaret && <span className="dw__caret" aria-hidden="true" />}
    </span>
  );
}
