"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEMOS, demosOf, type Demo, type Kind } from "@/data/demos";

export type Phase = "idle" | "reading" | "ocr" | "checking" | "done" | "own" | "empty";

const STEP_MS = 460;
const READ_MS = 1100;

function stepsFor(kind: Kind): number {
  return kind === "number" || kind === "link" ? 3 : 4;
}

const squash = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

/** Match typed input to a prepared demo. Anything else is the user's own input, which this static
 *  prototype does not analyse. */
function matchDemo(kind: Kind, value: string): Demo | undefined {
  const v = squash(value);
  if (!v) return undefined;
  return demosOf(kind).find((d) => squash(kind === "number" || kind === "link" ? d.input ?? "" : d.text ?? "") === v);
}

export function useChecker(initialKind: Kind = "message") {
  const [kind, setKind] = useState<Kind>(initialKind);
  const [values, setValues] = useState<Record<Kind, string>>({ message: "", screenshot: "", number: "", link: "" });
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [demo, setDemo] = useState<Demo | null>(null);
  const [shot, setShot] = useState<Demo | null>(null);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  useEffect(() => clear, []);

  const analyse = useCallback((d: Demo) => {
    clear();
    setDemo(d);
    setPhase("checking");
    setStep(0);
    const n = stepsFor(d.kind);
    for (let i = 1; i <= n; i++) timers.current.push(window.setTimeout(() => setStep(i), i * STEP_MS));
    timers.current.push(window.setTimeout(() => setPhase("done"), n * STEP_MS + 260));
  }, []);

  const setValue = (k: Kind, v: string) => setValues((s) => ({ ...s, [k]: v }));

  const switchKind = (k: Kind) => {
    clear();
    setKind(k);
    setPhase("idle");
    setDemo(null);
    setStep(0);
    if (k !== "screenshot") setShot(null);
  };

  /** Pick a demo: fill the field and start the check (a screenshot is read first). */
  const pick = (d: Demo) => {
    clear();
    if (d.kind !== kind) setKind(d.kind);
    if (d.kind === "screenshot") {
      setShot(d);
      setDemo(null);
      setValue("screenshot", "");
      setPhase("reading");
      timers.current.push(
        window.setTimeout(() => {
          setValue("screenshot", d.text ?? "");
          setPhase("ocr");
        }, READ_MS),
      );
      return;
    }
    setValue(d.kind, d.kind === "message" ? d.text ?? "" : d.input ?? "");
    analyse(d);
  };

  /** The Check button. */
  const submit = () => {
    if (kind === "screenshot") {
      if (shot && phase === "ocr") {
        const edited = squash(values.screenshot) === squash(shot.text ?? "");
        if (edited) analyse(shot);
        else setPhase("own");
      } else setPhase("own");
      return;
    }
    const v = values[kind];
    if (!v.trim()) {
      setPhase("empty");
      return;
    }
    const d = matchDemo(kind, v);
    if (d) analyse(d);
    else {
      clear();
      setDemo(null);
      setPhase("own");
    }
  };

  /** Your own image: the prototype can't read it. */
  const ownImage = () => {
    clear();
    setShot(null);
    setDemo(null);
    setPhase("own");
  };

  const reset = () => {
    clear();
    setPhase("idle");
    setDemo(null);
    setStep(0);
    setShot(null);
    setValues({ message: "", screenshot: "", number: "", link: "" });
  };

  return { kind, switchKind, values, setValue, phase, step, demo, shot, pick, submit, ownImage, reset, steps: stepsFor(kind) };
}

export function demoById(id: string | null): Demo | undefined {
  return id ? DEMOS.find((d) => d.id === id) : undefined;
}
