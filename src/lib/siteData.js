export const CHECK_LEVEL_URL = "https://bhanzu-speedmath-quiz.onrender.com";
export const LOGO_URL = "https://media.base44.com/images/public/6ac8787dc0810250c38b4d64/661234c74_image.png";
export const LOGO_NAVY_URL = "https://media.base44.com/images/public/6ac8787dc0810250c38b4d64/0b7bfdd35_image.png";
const B = "https://media.base44.com/files/public/6ac8787dc0810250c38b4d64/";
export const BROCHURES = { "1": B + "3de97982f_BrochureGrade1-2.pdf", "2": B + "3de97982f_BrochureGrade1-2.pdf", "3": B + "c0e63803f_BrochureGrade3-4.pdf", "4": B + "c0e63803f_BrochureGrade3-4.pdf", "5": B + "c81e00015_BrochureGrade5-6.pdf", "6": B + "c81e00015_BrochureGrade5-6.pdf" };

// Curriculum and "Check your level" now live on the Home page (hero buttons), so the navbar stays short.
export const NAV = [
  ["/", "Home"],
  ["/games", "Speed Math Games"],
  ["/enroll", "Enroll & Pricing"],
];

// Shown in the navbar and footer ONLY for enrolled students (see src/lib/useNavLinks.js)
export const DASHBOARD_LINK = ["/student-dashboard", "Student Dashboard"];

export const GRADES = ["1", "2", "3", "4", "5", "6", "7+"];

export const STAGES = [
  { name: "Foundation", levels: "Levels 1–5", color: "green", desc: "About 8 months. Core numeracy and basic operations. Required before Basic Speed Math for students who need it." },
  { name: "Basic Speed Math", levels: "Levels 6–15", color: "blue", desc: "5–12 months. Speed methods for all operations, plus fractions and decimals." },
  { name: "Advanced Speed Math", levels: "Levels 16–40", color: "yellow", desc: "12–48 months. Roots, exponents, logarithms, applied math and algebra." },
  { name: "Higher Speed Math", levels: "Level 41+", color: "orange", desc: "24–48 months. Competition-grade speed problem solving." },
];

const BASIC = [["M1 Number Sense & Patterns", "Pattern recognition, bonds, friendly numbers, decomposing, puzzle games"], ["M2 Addition", "Traditional, LR method, zig-zag method"], ["M3 Subtraction", "Traditional, LR method, zig-zag method"], ["M4 Multiplication", "Tables, step operator, step multiplication, cross multiplication 2D × 2D"], ["M5 Division", "Traditional, speed division by 1D and 2D (± remainder)"], ["M6 Combined & BODMAS", "Combination zig-zag, estimation, Flash Anzan, BODMAS"]];
const FR = [["M7 Fractions", "Introduction and operations (Bhanzu method)"], ["M8 Decimals", "Introduction and operations (Bhanzu method)"]];
export const FOUNDATION = [["Number Sense & Place Value", "Place value up to millions, decomposition"], ["Addition", "1D, 2D, 3D with and without regrouping"], ["Subtraction", "1D, 2D, 3D with and without regrouping"], ["Multiplication", "Repeated addition, tables, 1D/2D/3D × 1D"], ["Division", "Introduction, 2D ÷ 1D"]];
export const ADVANCED = [["M16 Advanced Operations", "Integers, decimals, fractions, negatives; divisibility"], ["M17 Time & Calendars", "Calendar and time-elapsed problems"], ["M18 Squares, Roots, Cubes", "Squaring, square roots, cube roots (Bhanzu method)"], ["M19 Exponents & Powers", "Exponents, nth root, GP series"], ["M20 Logarithms", "Bhanzu method for logs"], ["M21–22 Applied Math & Algebra", "Percentages, unit conversion, linear equations"]];
const ELEM = [["M1 Number Sense & Patterns", "Pattern recognition, bonds, friendly numbers, puzzle games"], ["M2 Addition", "1D–3D with 2–4 rows"], ["M3 Subtraction", "1D–5D"], ["M4 Multiplication", "Tables, step operator, step multiplication"], ["M5 Division", "Traditional, speed division by 1D"], ["M6 Combined & BODMAS", "Combination zig-zag, estimation, Flash Anzan, BODMAS"]];

const early = { c: "Cohort 1", s: "100 sessions", d: "12 months", f: true, m: ELEM, n: "Fractions and decimals are introduced in later grades. Students who need it start with the Foundation course." };
const later = [...BASIC, ...FR];
export const CURRICULUM = {
  "1": early, "2": early, "3": early,
  "4": { c: "Cohort 2", s: "68 sessions", d: "7 months", m: later, n: "Placement starts at Level 4–5 based on the level test." },
  "5": { c: "Cohort 2 or 3", s: "68 or 50 sessions", d: "7 or 5 months", m: later, a: true, n: "The level test decides between Cohort 2 (Level 4–5) and Cohort 3 (Level 5–7)." },
  "6": { c: "Cohort 3", s: "50 sessions", d: "5 months", m: later, a: true, n: "Placement starts at Level 5–7 based on the level test." },
  "7+": { c: "Cohort 3", s: "50 sessions", d: "5 months", m: later, a: true, n: "Placement starts at Level 5–7. Students progress to Advanced Speed Math after Basic." },
};

export const PLANS = [
  { name: "Starter", tag: "Build confidence and master the fundamentals.", features: ["Enrollment test, then placement in the right cohort", "Level-based curriculum, progressing at your pace", "Small group sessions (max 6)", "Monthly mini-competition with certificates and medals", "Quarterly Speed Math Championship (cash prizes)", "Weekly progress report", "Access to class recordings"] },
  { name: "Accelerator", tag: "International competition ready in 4–6 months.", featured: true, features: ["Enrollment test, then placement in the right cohort", "Advanced level-based curriculum (competition track)", "Small group sessions (max 6)", "Monthly mini-competition with certificates and medals", "Quarterly Speed Math Championship (cash prizes)", "Weekly progress report and parent call", "Monthly 1-on-1 instructor session", "International math olympiad prep and mock rounds"] },
];