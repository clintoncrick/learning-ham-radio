import { useEffect, useRef, useState } from "react";
import { Play, Square, RotateCcw } from "lucide-react";
import { Net, Repeater } from "./OperatingLab";
import { labTopics, type LabTopic } from "./routes";
const levels = [2, 5, 2, 5];
export function Lab({
  topic = "signals",
  preferredRadio,
}: {
  preferredRadio: string;
  topic?: LabTopic;
}) {
  return (
    <>
      <small>Radio Lab · Independent practice</small>
      <div role="group" aria-label="Lab exercises" className="lab-topics">
        {Object.entries(labTopics).map(([id, name]) => (
          <a
            key={id}
            aria-current={topic === id ? "page" : undefined}
            href={"#/lab/" + id}
          >
            {name}
          </a>
        ))}
      </div>
      {topic === "signals" ? (
        <Signals />
      ) : topic === "repeater" ? (
        <Repeater preferredRadio={preferredRadio} />
      ) : (
        <Net />
      )}
    </>
  );
}
function Signals() {
  const [threshold, setThreshold] = useState(4),
    [volume, setVolume] = useState(3);
  const [index, mark] = useState(-1),
    [failed, fail] = useState(false);
  const [frequency, tune] = useState("150");
  const sound = useRef<AudioContext | null>(null);
  useEffect(() => {
    return () => {
      void sound.current?.close();
      sound.current = null;
    };
  }, []);
  useEffect(() => {
    if (index < 0) return;
    const timer = setTimeout(() => mark(index === 3 ? -1 : index + 1), 650);
    return () => clearTimeout(timer);
  }, [index]);
  useEffect(() => {
    const ctx = sound.current;
    if (!ctx || index < 0 || levels[index] < threshold || !volume) return;
    const tone = ctx.createOscillator(),
      level = ctx.createGain();
    tone.connect(level).connect(ctx.destination);
    tone.frequency.value = [330, 392, 440, 523][index];
    const start = ctx.currentTime;
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(volume * 0.008, start + 0.025);
    level.gain.setValueAtTime(volume * 0.008, start + 0.31);
    level.gain.linearRampToValueAtTime(0, start + 0.35);
    tone.start();
    tone.stop(start + 0.36);
    return () => {
      tone.disconnect();
      level.disconnect();
    };
  }, [index, threshold, volume]);
  async function play() {
    if (index >= 0) {
      mark(-1);
      return;
    }
    try {
      const ctx = (sound.current ??= new AudioContext());
      await ctx.resume();
    } catch {
      fail(true);
    }
    mark(0);
  }
  const passed = levels.filter((n) => n >= threshold).length;
  const mhz = Number(frequency);
  const valid = mhz >= 1 && mhz <= 1000;
  return (
    <>
      <h1 className="exam-title">Can you hear all four tones?</h1>
      <p>
        Try turning up volume first. Then lower squelch. Each bar represents one
        incoming signal. The dashed line marks the gate.
      </p>
      <div className="receiver">
        <div className="scope" aria-hidden="true">
          <div className="gate" style={{ bottom: threshold * 16 + "%" }} />
          {levels.map((n, i) => (
            <div key={i} className={index === i ? "active" : ""}>
              <b
                style={{
                  height: n * 16 + "%",
                  background: n >= threshold ? "#a2e2c1" : "#8ba3a0",
                }}
              >
                {n}
              </b>
            </div>
          ))}
        </div>
        <p role="status">
          {passed} of 4 pass ·{" "}
          {volume === 0
            ? "Volume off"
            : passed === 0
              ? "Gate closed"
              : "Volume " + volume}
        </p>
        <label>
          Squelch · {threshold}
          <input
            type="range"
            aria-label="Squelch"
            min="0"
            max="6"
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
          />
        </label>
        <label>
          Volume · {volume}
          <input
            type="range"
            aria-label="Volume"
            min="0"
            max="10"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
          />
        </label>
        <div className="row">
          <button onClick={play}>
            {index < 0 ? (
              <>
                <Play size={17} />
                Play tones
              </>
            ) : (
              <>
                <Square size={17} />
                Stop
              </>
            )}
          </button>
          <button
            onClick={() => {
              mark(-1);
              setThreshold(4);
              setVolume(3);
            }}
          >
            <RotateCcw size={17} />
            Reset
          </button>
        </div>
      </div>
      {failed && (
        <p>Audio is unavailable. Follow the highlighted bars instead.</p>
      )}
      <p>
        Signal levels are 2, 5, 2, 5. Levels equal to or above the threshold
        pass. The speaker then applies volume. This simplified model uses
        illustrative units.
      </p>
      <hr />
      <h2>How long is one wave?</h2>
      <label>
        Frequency in MHz
        <input
          type="number"
          min="1"
          max="1000"
          step="any"
          value={frequency}
          onChange={(e) => tune(e.target.value)}
        />
      </label>
      <div className="row">
        {[50, 150, 450].map((n) => (
          <button key={n} onClick={() => tune(String(n))}>
            {n} MHz
          </button>
        ))}
      </div>
      <div className="note" role="status">
        {valid ? (
          <>
            300 ÷ {mhz} ≈ <strong>{(300 / mhz).toFixed(2)} meters</strong>
          </>
        ) : (
          "Enter a frequency from 1 to 1000 MHz."
        )}
      </div>
      {valid && (
        <svg
          className="wave"
          viewBox="0 0 300 96"
          role="img"
          aria-label={"Waves over two meters at " + mhz + " MHz"}
        >
          <path d="M0 48H300" stroke="#55706a" strokeDasharray="3 4" />
          <polyline
            points={Array.from(
              { length: 601 },
              (_, i) =>
                i / 2 +
                "," +
                (48 - 35 * Math.sin((((2 * Math.PI * i) / 600) * mhz) / 150)),
            ).join(" ")}
            fill="none"
            stroke="#00685e"
            strokeWidth="3"
          />
        </svg>
      )}
      <p>
        The plot spans two meters. Double the frequency to fit twice as many
        cycles in that space.
      </p>
      <details>
        <summary>Local listening · Marquette</summary>
        <p>
          Try KIG-66 on 162.550 MHz with a compatible receiver. Keep VOX off and
          leave push-to-talk alone. Reception varies. The lab works without a
          signal.
        </p>
        <a
          href="https://www.weather.gov/mqt/nwrpg_mqt_coverage"
          target="_blank"
          rel="noreferrer"
        >
          National Weather Service coverage (online)
        </a>
      </details>
    </>
  );
}
