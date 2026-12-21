import { pool } from "./domain/study";
const descriptions = {
  "T-1":
    "1 is a zigzag in the input lead. 2 is a circle with a central bar and two sloping leads, one with an outward arrow. 3 is a loop between the upper lead and 4. 4 is a series of alternating long and short parallel bars. 5 marks a slanted ground symbol.",
  "T-2":
    "1 is a circle with two marks. 2 is a small rectangle. 3 is a single movable blade between two contacts. 4 is two facing coils. 5 is a triangle pointing at a bar. 6 is a straight and a curved plate. 7 is a zigzag. 8 is a triangle and bar with two arrows pointing away. 9 is a zigzag with a sliding tap. 10 is a triangle at a bent bar.",
  "T-3":
    "1 is a line with a curved break. 2 is a pair of parallel plates crossed by a diagonal arrow. 3 is a coil to ground with an adjustable tap. 4 is an upright lead ending in an inverted triangle.",
};
export function Figure({ name }: { name: string | null }) {
  if (!name || !(name in descriptions)) return null;
  const key = name as keyof typeof descriptions;
  return (
    <figure>
      <img
        src={pool.figures[key]}
        alt={"Figure " + key + ". " + descriptions[key]}
      />
      <figcaption>NCVEC · Figure {key}</figcaption>
    </figure>
  );
}
