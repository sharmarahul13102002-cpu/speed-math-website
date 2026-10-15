export const FREE_PLAYS = 5;

export const GAMES = [
  { id: "flash-anzan", icon: "⚡", title: "Flash Anzan", tag: "Speed", color: "border-brand-green", desc: "Numbers flash one after another. Add them up in your head and type the total." },
  { id: "memory-cascade", icon: "🧠", title: "Memory Cascade", tag: "Memory", color: "border-accent", desc: "Track 10 operations in your head, one at a time, and find the final answer." },
  { id: "hangman", icon: "🪄", title: "Number Hangman", tag: "Survival", color: "border-highlight", desc: "5 questions against the clock. Each wrong answer adds a part to the hangman." },
  { id: "hectoc", icon: "💯", title: "Hectoc", tag: "Logic", color: "border-primary", desc: "Use 6 digits in order with any operations and brackets to make 100." },
  { id: "kenken", icon: "🧩", title: "KenKen", tag: "Logic", color: "border-accent", desc: "Fill the grid so each row and column uses 1–N once. Every cage must hit its target." },
  { id: "nullify", icon: "🔢", title: "Nullify", tag: "Puzzle", color: "border-brand-green", desc: "Merge positive and negative tiles to cancel everything to zero." },
  { id: "sudoku", icon: "🧮", title: "Sudoku", tag: "Logic", color: "border-primary", desc: "Fill the 9×9 grid so every row, column and 3×3 box has 1–9 once." },
  { id: "queens", icon: "👑", title: "Queens", tag: "Logic", color: "border-accent", desc: "One queen per row, column and colour. Queens can never touch." },
];

export const COMING_SOON = [];

export const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));