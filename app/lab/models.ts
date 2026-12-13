type State = "Steady" | "Thermal drift" | "Mechanical drift";

export type Observation = { heat: number; vibration: number; state: State };

export const states: State[] = ["Steady", "Thermal drift", "Mechanical drift"];
const centers = [[38, 2], [81, 3], [51, 8.4]];
const offsets = [[-8, -0.6], [-6, 0.3], [-5, 0.9], [-3, -1.1], [-1, 0.15], [1, 0.85], [3, -0.8], [4, 0.2], [6, -0.4], [8, 0.65]];

export const observations: Observation[] = states.flatMap((state, i) => offsets.map(([x, y]) => ({
  state, heat: centers[i][0] + x, vibration: centers[i][1] + y,
})));

export function neighbors(heat: number, vibration: number) {
  return observations.map((point, index) => ({
    index, state: point.state, distance: Math.hypot((point.heat - heat) / 80, (point.vibration - vibration) / 10),
  })).sort((a, b) => a.distance - b.distance || a.index - b.index).slice(0, 5);
}

export const passages = [
  { title: "Archive retention", text: "Keep signed review records in the archive for four years after closure. Record a deletion date when a file enters storage." },
  { title: "Access review", text: "Review document access every quarter. The designated owner approves each renewal and records the decision in the access log." },
  { title: "Incident response", text: "Log the incident, assign a response owner and preserve the evidence. Close the incident only after the owner verifies recovery." },
  { title: "Source attribution", text: "Attach a source passage to each answer. When evidence is missing, request the relevant document before answering." },
];

const stop = new Set("a an and are as at be by do does for from how in into is it of on or the their to what when where which who with".split(" "));
function terms(input: string) {
  return (input.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((word) => !stop.has(word));
}

const corpus = passages.map((passage) => terms(passage.title + " " + passage.text));
const vocabulary = [...new Set(corpus.flat())];
const frequencies = vocabulary.map((term) => 1 + Math.log((1 + corpus.length) / (1 + corpus.filter((tokens) => tokens.includes(term)).length)));
function vector(tokens: string[]) {
  const counts = new Map<string, number>();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  const values = vocabulary.map((term, index) => (counts.get(term) ?? 0) * frequencies[index]);
  const magnitude = Math.hypot(...values) || 1;
  return values.map((value) => value / magnitude);
}
const index = corpus.map(vector);

export function retrieve(query: string) {
  const q = vector(terms(query));
  return index.map((entry, id) => ({
    id, score: entry.reduce((dot, value, i) => dot + value * q[i], 0),
  })).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score || a.id - b.id);
}
