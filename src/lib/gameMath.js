import { rand } from "@/lib/games";

const SYM = { add: "+", sub: "−", mul: "×" };
const pickOp = (op) => (op === "mixed" ? ["add", "sub", "mul"][rand(0, 2)] : op);
const big = (min, max) => BigInt(rand(min, max));

// Left-to-right running sequence (abacus style). Multipliers stay small (2–9) to keep answers sane.
export function makeSequence({ op, min, max, length }) {
  let total = big(min, max);
  const items = [String(total)];
  for (let i = 1; i < length; i++) {
    const o = pickOp(op);
    const n = o === "mul" ? BigInt(rand(2, 9)) : big(min, max);
    total = o === "add" ? total + n : o === "sub" ? total - n : total * n;
    items.push(`${SYM[o]} ${n}`);
  }
  return { items, total };
}

// Expression with normal precedence, e.g. "345 + 12 × 7 − 90"
export function makeExpression({ op, min, max, count }) {
  const parts = [String(rand(min, max))];
  const js = [parts[0] + "n"];
  for (let i = 1; i < count; i++) {
    const o = pickOp(op);
    const n = o === "mul" ? rand(2, 12) : rand(min, max);
    parts.push(SYM[o], String(n));
    js.push({ add: "+", sub: "-", mul: "*" }[o], n + "n");
  }
  return { text: parts.join(" "), total: Function(`return ${js.join(" ")}`)() };
}

export const digitRange = (d) => [d === 1 ? 1 : 10 ** (d - 1), 10 ** d - 1];

export const isCorrect = (v, total) => { try { return BigInt(v) === total; } catch { return false; } };