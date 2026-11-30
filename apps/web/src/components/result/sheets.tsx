"use client";

import { Drawer } from "@base-ui/react/drawer";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useId, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { CloseIcon } from "@/components/icons";
import { useI18n } from "@/components/providers";
import type { Category, Demo, Verdict } from "@/data/demos";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/i18n";

const RULE_TO_CATEGORY: Record<string, Category> = {
  R01: "otp_pin_request",
  R02: "mfs_impersonation",
  R03: "prize_lottery",
  R04: "wrong_send_refund",
  R05: "job_offer",
  R06: "loan_offer",
  R07: "investment_betting",
  R09: "phishing_link",
  R10: "phishing_link",
  R12: "fake_app_malware",
  R13: "prize_lottery",
};

export const CATEGORIES: Category[] = [
  "otp_pin_request",
  "mfs_impersonation",
  "wrong_send_refund",
  "prize_lottery",
  "job_offer",
  "loan_offer",
  "investment_betting",
  "phishing_link",
  "fake_app_malware",
  "other",
];

type Target = "number" | "message" | "link";

/** The sheet: a bottom drawer on phones (swipe down to dismiss), a floating panel on wider screens. */
function Sheet({ open, onOpenChange, title, lead, children }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; lead?: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Backdrop className="sheet-backdrop" />
        <Drawer.Viewport className="sheet-viewport">
          <Drawer.Popup className="sheet-popup">
            <div className="sheet-handle" aria-hidden="true" />
            <Drawer.Content className="sheet-content">
              <div className="sheet-head">
                <div>
                  <Drawer.Title className="sheet-title">{title}</Drawer.Title>
                  {lead && <Drawer.Description className="t-small muted">{lead}</Drawer.Description>}
                </div>
                <Drawer.Close className="nav__icon sheet-close" aria-label={t.common.close} data-base-ui-swipe-ignore>
                  <CloseIcon className="size-5" />
                </Drawer.Close>
              </div>
              {children}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

export function ReportSheet({ demo, open, onOpenChange }: { demo?: Demo; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t.report.title} lead={t.report.privacy}>
      <ReportForm
        demo={demo}
        onSent={() => {
          onOpenChange(false);
          toast.success(t.report.sent, { description: t.report.sentLine });
        }}
      />
    </Sheet>
  );
}

/** The report form, in the sheet after a check or on its own page. */
export function ReportForm({ demo, onSent }: { demo?: Demo; onSent: () => void }) {
  const { lang, t } = useI18n();
  const id = useId();
  const phone = demo?.entities?.find((e) => e.kind === "phone")?.value ?? demo?.number?.masked;
  const url = demo?.link ? demo.input : demo?.entities?.find((e) => e.kind === "url")?.value;
  const initialTarget: Target = demo?.kind === "link" ? "link" : phone ? "number" : url ? "link" : demo ? "message" : "number";
  const suggested = demo?.number?.top[0] ?? demo?.flags.map((f) => RULE_TO_CATEGORY[f.rule]).find(Boolean) ?? null;

  const [target, setTarget] = useState<Target>(initialTarget);
  const [value, setValue] = useState<Record<Target, string>>({ number: phone ?? "", link: url ?? "", message: demo?.text ?? "" });
  const [category, setCategory] = useState<Category | null>(suggested);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ target?: boolean; category?: boolean }>({});

  const send = () => {
    const e = { target: !value[target].trim(), category: !category };
    setErrors(e);
    if (e.target || e.category) {
      document.getElementById(e.target ? `${id}-target` : `${id}-cat-0`)?.focus();
      return;
    }
    onSent();
  };

  const count = Number(Boolean(errors.target)) + Number(Boolean(errors.category));

  return (
      <form
        className="sheet-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <fieldset className="sheet-field">
          <legend className="t-label">{t.report.what}</legend>
          <div className="seg" role="radiogroup" aria-label={t.report.what} data-base-ui-swipe-ignore>
            {(["number", "message", "link"] as Target[]).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={target === k} className={cn("seg__btn", target === k && "is-on")} onClick={() => setTarget(k)}>
                {t.report.targets[k]}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="sheet-field">
          <label htmlFor={`${id}-target`} className="t-label">
            {t.report.targetLabel[target]}
          </label>
          {target === "message" ? (
            <textarea
              id={`${id}-target`}
              className="field field--area"
              rows={3}
              value={value.message}
              onChange={(e) => setValue((v) => ({ ...v, message: e.target.value }))}
              aria-invalid={errors.target || undefined}
              aria-describedby={errors.target ? `${id}-target-err` : undefined}
              data-base-ui-swipe-ignore
            />
          ) : (
            <input
              id={`${id}-target`}
              className="field field--line latin"
              inputMode={target === "number" ? "tel" : "url"}
              value={value[target]}
              onChange={(e) => setValue((v) => ({ ...v, [target]: e.target.value }))}
              aria-invalid={errors.target || undefined}
              aria-describedby={errors.target ? `${id}-target-err` : undefined}
              data-base-ui-swipe-ignore
            />
          )}
          {errors.target && (
            <p id={`${id}-target-err`} className="field__error">
              {t.report.errorTarget}
            </p>
          )}
        </div>

        <div className="sheet-field">
          <span className="t-label" id={`${id}-cat-label`}>
            {t.report.category}
          </span>
          <RadioGroup
            value={category}
            onValueChange={(v) => {
              setCategory(v as Category);
              setErrors((e) => ({ ...e, category: false }));
            }}
            aria-labelledby={`${id}-cat-label`}
            aria-describedby={errors.category ? `${id}-cat-err` : undefined}
            className="cats"
            data-base-ui-swipe-ignore
          >
            {CATEGORIES.map((c, i) => (
              <label key={c} className="cat">
                <Radio.Root value={c} className="cat__radio" id={`${id}-cat-${i}`}>
                  <Radio.Indicator className="cat__dot" />
                </Radio.Root>
                <span>{t.report.categories[c]}</span>
              </label>
            ))}
          </RadioGroup>
          {errors.category && (
            <p id={`${id}-cat-err`} className="field__error">
              {t.report.errorCategory}
            </p>
          )}
        </div>

        <div className="sheet-field">
          <label htmlFor={`${id}-note`} className="t-label">
            {t.report.note}
          </label>
          <textarea id={`${id}-note`} className="field field--area field--short" rows={2} placeholder={t.report.notePlaceholder} value={note} onChange={(e) => setNote(e.target.value)} data-base-ui-swipe-ignore />
        </div>

        <button type="submit" className="btn btn--ink btn--wide" data-base-ui-swipe-ignore>
          {t.report.submit}
        </button>
        <p className="form__status t-small muted" role="status">
          {count > 0 ? fill(t.report.errors, { n: lang === "bn" ? (count === 1 ? "১" : "২") : count }) : ""}
        </p>
      </form>
  );
}

export function FeedbackSheet({ demo, open, onOpenChange }: { demo?: Demo; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { t } = useI18n();
  const id = useId();
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState(false);
  const options: Verdict[] = (["safe", "suspicious", "scam"] as Verdict[]).filter((v) => v !== demo?.verdict);

  const send = () => {
    if (!verdict) {
      setError(true);
      document.getElementById(`${id}-v-0`)?.focus();
      return;
    }
    onOpenChange(false);
    toast.success(t.feedback.sent, { description: t.feedback.sentLine });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t.feedback.title} lead={t.feedback.lead}>
      <form
        className="sheet-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <div className="sheet-field">
          <span className="t-label" id={`${id}-v-label`}>
            {t.feedback.correct}
          </span>
          <RadioGroup
            value={verdict}
            onValueChange={(v) => {
              setVerdict(v as Verdict);
              setError(false);
            }}
            aria-labelledby={`${id}-v-label`}
            aria-describedby={error ? `${id}-v-err` : undefined}
            className="cats cats--one"
            data-base-ui-swipe-ignore
          >
            {options.map((v, i) => (
              <label key={v} className="cat">
                <Radio.Root value={v} className="cat__radio" id={`${id}-v-${i}`}>
                  <Radio.Indicator className="cat__dot" />
                </Radio.Root>
                <span>{t.common.verdict[v]}</span>
              </label>
            ))}
          </RadioGroup>
          {error && (
            <p id={`${id}-v-err`} className="field__error">
              {t.feedback.error}
            </p>
          )}
        </div>
        <div className="sheet-field">
          <label htmlFor={`${id}-c`} className="t-label">
            {t.feedback.comment}
          </label>
          <textarea id={`${id}-c`} className="field field--area field--short" rows={2} placeholder={t.feedback.commentPlaceholder} value={comment} onChange={(e) => setComment(e.target.value)} data-base-ui-swipe-ignore />
        </div>
        <button type="submit" className="btn btn--ink btn--wide" data-base-ui-swipe-ignore>
          {t.feedback.submit}
        </button>
      </form>
    </Sheet>
  );
}
