import { useState } from "react";
import { radioById, radioProfiles } from "./domain/radios";

export function radioPreferenceKey(learner = "guest") {
  return "lhr-radio-" + learner;
}

export function usePreferredRadio(learner?: string) {
  const key = radioPreferenceKey(learner);
  const [id, setId] = useState(() => {
    try {
      return radioById(localStorage.getItem(key))?.id ?? "";
    } catch {
      return "";
    }
  });
  const [temporary, setTemporary] = useState(false);
  function save(value: string) {
    setId(value);
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  return { id, save, temporary };
}

export function RadioSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Generic · trace the call</option>
        {radioProfiles.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </label>
  );
}
