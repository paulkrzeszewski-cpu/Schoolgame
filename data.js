// Teachers you can pick from.
// To add a teacher later, copy a line and change the text.
// color = main color, color2 = light color (used for the card).
const TEACHERS = [
  { id: "mrs-k", name: "Mrs. K", color: "#ff8a3d", color2: "#ffd166" },
];

// One monster for each circle on the map, in order.
// topper: "horns", "antennae" or "ears"
// answer: the index (starting at 0) of the right option.
const MONSTERS = [
  {
    name: "Blu",
    color: "#4aa8ff",
    belly: "#cfe8ff",
    dark: "#1f6fb8",
    topper: "horns",
    question: "2x + 5 = 13. What is x?",
    options: ["x = 2", "x = 4", "x = 8", "x = 9"],
    answer: 1,
  },
  {
    name: "Mango",
    color: "#ffb347",
    belly: "#ffe8bd",
    dark: "#c9761a",
    topper: "antennae",
    question: "Which choice is the same as 3(x + 4)?",
    options: ["3x + 4", "x + 12", "3x + 12", "3x + 7"],
    answer: 2,
  },
  {
    name: "Zuzu",
    color: "#b98cff",
    belly: "#e8dbff",
    dark: "#7a4fd0",
    topper: "ears",
    question: "x / 4 = 7. What is x?",
    options: ["x = 28", "x = 11", "x = 3", "x = 24"],
    answer: 0,
  },
  {
    name: "Tilly",
    color: "#ff7aa8",
    belly: "#ffd6e3",
    dark: "#cf3d74",
    topper: "horns",
    question: "y = 3x - 2. If x = 5, what is y?",
    options: ["y = 11", "y = 13", "y = 17", "y = 15"],
    answer: 1,
  },
  {
    name: "Nori",
    color: "#4fd6b8",
    belly: "#c9f5ea",
    dark: "#1b9a80",
    topper: "antennae",
    question: "5x = 45. What is x?",
    options: ["x = 5", "x = 40", "x = 9", "x = 50"],
    answer: 2,
  },
  {
    name: "Pip",
    color: "#ffd93d",
    belly: "#fff3bf",
    dark: "#c9950f",
    topper: "ears",
    question: "Simplify: 4x + 2x - 3",
    options: ["6x + 3", "8x - 3", "6x - 3", "5x - 3"],
    answer: 2,
  },
];
