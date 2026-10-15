const OPS = [["add", "+ Addition"], ["sub", "− Subtraction"], ["mul", "× Multiplication"], ["mixed", "🔀 Mixed"]];
const LEVEL = { key: "level", label: "Difficulty", def: "easy", options: [["easy", "😊 Easy"], ["medium", "🙂 Medium"], ["hard", "😤 Hard"], ["expert", "🔥 Expert"], ["master", "👑 Master"]] };
const opts = (arr, label) => arr.map((v) => [v, label(v)]);

export const SETTINGS = {
  "flash-anzan": [
    { key: "op", label: "Operation", def: "add", options: OPS },
    { key: "digits", label: "Max digits per number", def: 2, options: opts([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], (d) => d === 1 ? "1 digit (1–9)" : d === 2 ? "2 digits (10–99)" : `${d} digits`) },
    { key: "count", label: "Numbers per round", def: 5, options: opts([3, 5, 7, 10, 15], (n) => `${n} numbers`) },
    { key: "flash", label: "Flash duration", def: 1000, options: [[500, "0.5s · Lightning ⚡"], [1000, "1.0s · Fast"], [1500, "1.5s · Normal"], [2000, "2.0s · Slow"], [3000, "3.0s · Beginner"]] },
    { key: "rounds", label: "Rounds", def: 10, options: opts([5, 10, 15, 20], (n) => `${n} rounds`) },
  ],
  "memory-cascade": [
    { key: "op", label: "Operation", def: "mixed", options: OPS },
    { key: "level", label: "Difficulty", def: "medium", options: [["easy", "Easy (1–99)"], ["medium", "Medium (100–9999)"], ["hard", "Hard (1000–99999)"]] },
    { key: "length", label: "Sequence length", def: 10, options: opts([5, 10, 15, 20], (n) => `${n} numbers`) },
    { key: "rounds", label: "Rounds", def: 5, options: opts([1, 3, 5, 10], (n) => `${n} round${n > 1 ? "s" : ""}`) },
  ],
  hangman: [
    { key: "op", label: "Operation", def: "mixed", options: OPS },
    { key: "digits", label: "Number of digits", def: "3-4", options: [["1-2", "1–2 digits"], ["3-4", "3–4 digits"], ["5-6", "5–6 digits"]] },
    { key: "count", label: "Complexity", def: 4, options: [[2, "Easy (2 nums)"], [4, "Medium (4 nums)"], [6, "Hard (6 nums)"]] },
    { key: "time", label: "Time per question", def: 5, options: opts([5, 10, 15, 30, 60], (n) => `${n} seconds`) },
  ],
  kenken: [
    { key: "size", label: "Grid size", def: 3, options: opts([3, 4, 5, 6], (n) => `${n}×${n}`) },
  ],
  sudoku: [LEVEL],
  zip: [LEVEL],
  queens: [LEVEL],
  tango: [LEVEL],
  nullify: [
    { key: "tiles", label: "Tiles", def: 6, options: [[4, "4 tiles · Easy"], [6, "6 tiles · Normal"], [9, "9 tiles · Hard"], [12, "12 tiles · Extreme"]] },
    { key: "max", label: "Number range", def: 9, options: [[9, "1–9"], [20, "1–20"], [50, "1–50"]] },
  ],
  hectoc: [
    { key: "puzzles", label: "Puzzles", def: 5, options: opts([3, 5, 10], (n) => `${n} puzzles`) },
    { key: "time", label: "Time limit", def: 0, options: [[0, "No limit"], [60, "1 minute"], [120, "2 minutes"], [300, "5 minutes"]] },
  ],
};

export const RULES = {
  "memory-cascade": ["The first number appears alone for 2 seconds", "Each following number (with an operation) appears for 1.5 seconds", "They float across different positions on screen", "After the sequence finishes, give the FINAL result!"],
  hangman: ["5 questions per game.", "1 wrong (or timed out) → 1 hangman part.", "5 wrong → ☠️ Game over."],
  kenken: ["Each row and column must contain the digits 1 to N exactly once.", "The cells in each cage must combine (with the shown operation) to make the target.", "Tap a cell, then tap a number. Use Check to find mistakes."],
  sudoku: ["Every row, column and 3×3 box must contain 1–9 exactly once.", "Tap a cell, then tap a number.", "Every game is a brand-new puzzle."],
  zip: ["Start at 1 and drag through neighbouring cells.", "Hit the numbers in order: 1, 2, 3…", "Fill every cell and finish on the last number."],
  queens: ["Place exactly one queen in each row, column and colour region.", "Queens can't touch each other, not even diagonally.", "Tap once for ×, twice for a queen."],
  tango: ["Each row and column has 3 suns and 3 moons.", "No more than 2 of the same symbol next to each other.", "= means same symbol, × means opposite symbols."],
  nullify: ["Tap a tile to select it, then tap another to merge them.", "Green tiles add, red tiles subtract.", "When a merge makes zero, both tiles vanish. Clear the whole board to win!"],
  hectoc: ["Use all 6 digits in the given order.", "Use + − × ÷ ^ and brackets. Neighbouring digits can join, like 12.", "Make exactly 100!"],
};

export const defaults = (id) => Object.fromEntries((SETTINGS[id] || []).map((f) => [f.key, f.def]));