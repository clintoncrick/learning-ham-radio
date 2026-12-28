import { score, streak, type Exams } from "./exam";
import { pool, questions } from "./study";

const labels = [
  "Safety",
  "Rules and licensing",
  "Operating",
  "Propagation",
  "Station setup",
  "Electrical principles",
  "Components",
  "Circuits and testing",
  "Modes and signals",
  "Antennas",
];
const items = new Map(questions.map((q) => [q.id, q]));
export function readiness(exams: Exams) {
  const recent = exams.history.slice(0, 5);
  const areas = labels.map((label, index) => ({
    label,
    code: "T" + index,
    right: 0,
    total: 0,
    flags: 0,
    retry: "",
    miss: "",
  }));
  for (const paper of recent)
    for (const id of paper.ids) {
      const q = items.get(id)!;
      const area = areas[Number(id[1])];
      area.total++;
      if (paper.answers[id] === q.key) area.right++;
      else area.miss ||= id;
      if (paper.flags.includes(id)) {
        area.flags++;
        area.retry ||= id;
      }
    }
  const results = recent.map((p) => ({
    id: p.id,
    date: p.submitted,
    points: score(p),
  }));
  return {
    results,
    streak: streak(exams),
    average: results.length
      ? results.reduce((n, r) => n + r.points, 0) / results.length
      : null,
    passes: results.filter((r) => r.points >= pool.passScore).length,
    areas: areas
      .filter((a) => a.total)
      .sort(
        (a, b) => a.right / a.total - b.right / b.total || b.flags - a.flags,
      ),
  };
}
