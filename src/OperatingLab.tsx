import { useRef, useState, useLayoutEffect } from "react";
import { RadioTower, Radio, ArrowRight, RotateCcw } from "lucide-react";
import { net } from "./content/net";

import { examples, mhz, type Listing } from "./content/repeaters";
import { radioById } from "./domain/radios";
import { RadioSelect } from "./RadioSelect";
import { RadioTrainer } from "./RadioTrainer";
import { useFilters } from "./routes";

export function Repeater({ preferredRadio }: { preferredRadio: string }) {
  const { read, change } = useFilters();
  const index = Math.max(
    0,
    examples.findIndex((e) => mhz(e.output) === read("listing")),
  );
  const entry = examples[index];
  const requested = read("radio");
  const profile = radioById(requested || preferredRadio);
  useLayoutEffect(() => {
    if (!requested && preferredRadio) change({ radio: preferredRadio }, true);
  }, [requested, preferredRadio, change]);
  return (
    <>
      <h1 className="exam-title">Trace a repeater call</h1>
      <p>
        Pick a fictional listing. Trace the caller’s frequency and access tone,
        or choose a radio profile to practice on its keypad. This simulation has
        no connection to a radio.
      </p>
      <label>
        Practice listing
        <select
          value={index}
          onChange={(e) => {
            change({
              listing: mhz(examples[Number(e.target.value)].output),
              step: "",
            });
          }}
        >
          {examples.map((x, i) => (
            <option key={i} value={i}>
              {mhz(x.output)} MHz · {x.offset > 0 ? "+" : "−"}
              {Math.abs(x.offset)} kHz · {x.tone} Hz
            </option>
          ))}
        </select>
      </label>
      <RadioSelect
        label="Radio profile"
        value={profile?.id ?? ""}
        onChange={(id) => change({ radio: id || "generic", step: "" })}
      />
      {profile ? (
        <RadioTrainer
          key={profile.id + entry.output}
          profile={profile}
          entry={entry}
        />
      ) : (
        <Trace key={entry.output} entry={entry} />
      )}
    </>
  );
}
function Trace({ entry }: { entry: Listing }) {
  const [input, pick] = useState<number | null>(null);
  const [tone, setTone] = useState("");
  const split = Math.abs(entry.offset);
  const right = input === entry.output + entry.offset;
  const relayed = right && tone === entry.tone;
  return (
    <>
      <div className="pathway">
        <div>
          <Radio />
          <strong>Caller</strong>
          {input === null ? "Choose input" : mhz(input)}
        </div>
        <ArrowRight className={right ? "lit" : ""} />
        <div>
          <RadioTower />
          <strong>Repeater</strong>
          {relayed ? "Relaying" : "Waiting"}
        </div>
        <ArrowRight className={relayed ? "lit" : ""} />
        <div>
          <Radio />
          <strong>Listener</strong>
          {mhz(entry.output)}
        </div>
      </div>
      <p>
        The listener stays on the listed output. Add the signed offset to find
        the input. There are 1,000 kHz in 1 MHz.
      </p>
      <fieldset>
        <legend>Caller frequency in MHz</legend>
        <div className="row">
          {[entry.output - split, entry.output, entry.output + split].map(
            (f) => (
              <button
                key={f}
                aria-pressed={input === f}
                onClick={() => pick(f)}
              >
                {mhz(f)}
              </button>
            ),
          )}
        </div>
      </fieldset>
      <fieldset>
        <legend>Access tone in Hz</legend>
        <div className="row">
          {examples.map(({ tone: t }) => (
            <button
              key={t}
              aria-pressed={tone === t}
              onClick={() => setTone(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>
      <div role="status" className="note">
        {input === null
          ? "Choose the input frequency."
          : !right
            ? input === entry.output
              ? "That is the output. Apply the offset to reach the input."
              : "Check the sign. A minus moves down, a plus moves up."
            : !tone
              ? "The frequency matches. Choose the listed access tone."
              : !relayed
                ? "Right frequency, wrong tone. The gate stays closed."
                : "Voice relayed. The caller reached the input on " +
                  mhz(input) +
                  " MHz, and the listener heard the output on " +
                  mhz(entry.output) +
                  " MHz."}
      </div>
    </>
  );
}
export function Net() {
  const [turn, advance] = useState(0),
    [choice, pick] = useState<number | null>(null);
  const step = net[turn];
  const correct = step?.answer === choice;
  const prompt = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useLayoutEffect(() => {
    if (!moved.current) return;
    prompt.current?.focus({ preventScroll: true });
    prompt.current?.scrollIntoView({ block: "start" });
  }, [turn]);
  return (
    <>
      <h1 className="exam-title">Check in as a visitor</h1>
      <p>
        Imagine you’re Sam, a licensed visitor with no formal messages. Your
        fictional call sign ends in ELM. This is a text rehearsal. Nothing is
        recorded or transmitted.
      </p>
      <div ref={prompt} tabIndex={-1} className="net-turn">
        {step ? (
          <>
            <div className="receiver">
              <strong>
                {step.speaker} · {turn + 1} of {net.length}
              </strong>
              <p>“{step.line}”</p>
            </div>
            <h2>What’s your move?</h2>
            <div className="options">
              {step.choices.map(([text], i) => (
                <button
                  key={text}
                  aria-pressed={choice === i}
                  onClick={() => pick(i)}
                >
                  {text}
                </button>
              ))}
            </div>
            <div role="status">
              {choice !== null && (
                <p className="note">
                  {step.choices[choice][1]} {!correct && "Try again."}
                </p>
              )}
            </div>
            <div className="actions">
              <button
                className="primary"
                disabled={!correct}
                onClick={() => {
                  moved.current = true;
                  pick(null);
                  advance(turn + 1);
                }}
              >
                {turn === net.length - 1 ? "Finish rehearsal" : "Continue"}
                <ArrowRight />
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>Check-in complete</h2>
            <p>
              You waited for the invitation, gave a short check-in, clarified
              the letters and returned to listening. Each net sets its own
              format.
            </p>
            <button onClick={() => advance(0)}>
              <RotateCcw />
              Practice again
            </button>
          </>
        )}
      </div>
    </>
  );
}
