// Shared curriculum data for Python Mastery tracker.
// Centralized here so the store and any UI component can import the same source.

export type Level = { l: number; title: string; goal: string };
export type Session = {
  id: string;
  num: number;
  title: string;
  duration: string;
  icon: string;
  resources: string[];
  review: string[];
  levels: Level[];
};
export type Week = {
  week: number;
  color: string;
  lightColor: string;
  tag: string;
  topic: string;
  sessions: Session[];
};

export const curriculum: Week[] = [
  {
    week: 1, color: "#185FA5", lightColor: "#E6F1FB", tag: "Foundation",
    topic: "Variables & Data Types",
    sessions: [
      {
        id: "s1", num: 1, title: "Python Fundamentals & Variables", duration: "2h", icon: "🧱",
        resources: ["Real Python – Variables & Types", "Python Official Docs – Built-in Types", "CS50P Week 0 Lecture"],
        review: ["Name the 4 core Python data types", "Explain dynamic typing in 1 sentence", "List vs tuple: when to use which?", "Write a script storing 3 different types"],
        levels: [
          { l: 1, title: "Variable syntax", goal: "Declare and assign variables correctly" },
          { l: 2, title: "Built-in types", goal: "Work with int, str, list, dict, tuple" },
          { l: 3, title: "Type conversion", goal: "Convert between types efficiently" },
          { l: 4, title: "Memory awareness", goal: "Choose optimal types for performance" },
          { l: 5, title: "Custom structures", goal: "Build named tuples and dataclasses" }
        ]
      },
      {
        id: "s2", num: 2, title: "Strings, Lists & Dictionaries", duration: "2h", icon: "📦",
        resources: ["Real Python – Lists & Tuples", "Real Python – Dictionaries", "String Formatting Guide"],
        review: ["What are the key list methods?", "How do you iterate a dictionary?", "Create a list and run 3 modifications", "Build a nested dict and access values"],
        levels: [
          { l: 1, title: "Create collections", goal: "Initialize lists and dicts" },
          { l: 2, title: "CRUD operations", goal: "Add, remove, modify, access" },
          { l: 3, title: "Iteration patterns", goal: "Use loops and comprehensions" },
          { l: 4, title: "Advanced slicing", goal: "Slice, sort, filter, map" },
          { l: 5, title: "Performance choices", goal: "Pick optimal structure per use case" }
        ]
      }
    ]
  },
  {
    week: 2, color: "#0F6E56", lightColor: "#E1F5EE", tag: "Logic",
    topic: "Control Flow & Loops",
    sessions: [
      {
        id: "s3", num: 3, title: "Conditionals & Boolean Logic", duration: "2h", icon: "🔀",
        resources: ["Real Python – Conditionals", "Boolean Logic Deep Dive", "HackerRank If-Else Problems"],
        review: ["Explain Python truthiness", "== vs is: what's the difference?", "Write 3 nested if-else examples", "Build a conditional logic puzzle"],
        levels: [
          { l: 1, title: "Basic if-else", goal: "Write simple conditionals" },
          { l: 2, title: "Boolean operators", goal: "Use and, or, not effectively" },
          { l: 3, title: "Nested conditions", goal: "Handle complex branching" },
          { l: 4, title: "Ternary expressions", goal: "Write compact one-liners" },
          { l: 5, title: "Boolean algebra", goal: "Optimize complex logic trees" }
        ]
      },
      {
        id: "s4", num: 4, title: "Loops: For, While & Comprehensions", duration: "2h", icon: "🔁",
        resources: ["Real Python – Loops", "List Comprehension Master Guide", "Itertools Documentation"],
        review: ["for vs while: when to use each?", "Write a list comprehension", "Create a nested loop", "Use break and continue correctly"],
        levels: [
          { l: 1, title: "For loop basics", goal: "Iterate through collections" },
          { l: 2, title: "While loops", goal: "Condition-based iteration" },
          { l: 3, title: "Comprehensions", goal: "Use list/dict comprehensions" },
          { l: 4, title: "Generator functions", goal: "Create lazy iterators with yield" },
          { l: 5, title: "itertools mastery", goal: "Use itertools for complex patterns" }
        ]
      }
    ]
  },
  {
    week: 3, color: "#534AB7", lightColor: "#EEEDFE", tag: "Structure",
    topic: "Functions & OOP",
    sessions: [
      {
        id: "s5", num: 5, title: "Functions, Args & Decorators", duration: "2h", icon: "⚙️",
        resources: ["Real Python – Functions", "*args and **kwargs Explained", "Decorators Tutorial"],
        review: ["Define a function with 3 argument types", "args vs kwargs: core difference?", "Use a default parameter", "Write a decorator"],
        levels: [
          { l: 1, title: "Define & call", goal: "Create simple functions" },
          { l: 2, title: "Parameters & return", goal: "Work with args and return values" },
          { l: 3, title: "Advanced arguments", goal: "Master *args, **kwargs, defaults" },
          { l: 4, title: "Decorators", goal: "Create and apply decorators" },
          { l: 5, title: "Functional patterns", goal: "Use higher-order functions" }
        ]
      },
      {
        id: "s6", num: 6, title: "Classes & Object-Oriented Python", duration: "2h", icon: "🏗️",
        resources: ["Real Python – OOP", "Class Design Patterns", "Inheritance & Polymorphism Guide"],
        review: ["Create a class with 3 methods", "Explain self and __init__", "Write a subclass", "Use an instance in a program"],
        levels: [
          { l: 1, title: "Class syntax", goal: "Define basic classes" },
          { l: 2, title: "Initialization", goal: "Use __init__ and attributes" },
          { l: 3, title: "Inheritance", goal: "Create parent-child classes" },
          { l: 4, title: "Polymorphism", goal: "Override methods and use super()" },
          { l: 5, title: "SOLID principles", goal: "Apply design patterns" }
        ]
      }
    ]
  },
  {
    week: 4, color: "#BA7517", lightColor: "#FAEEDA", tag: "AI Prep",
    topic: "Libraries & AI Foundations",
    sessions: [
      {
        id: "s7", num: 7, title: "NumPy for AI & Data Science", duration: "2h", icon: "🔢",
        resources: ["NumPy Official Docs", "NumPy vs Python Lists", "Broadcasting Explained"],
        review: ["Create and slice arrays", "Explain array indexing", "Run 3 math operations on an array", "Compare NumPy vs list performance"],
        levels: [
          { l: 1, title: "Create arrays", goal: "Initialize NumPy arrays" },
          { l: 2, title: "Indexing & slicing", goal: "Slice, index, reshape" },
          { l: 3, title: "Math operations", goal: "Use linear algebra functions" },
          { l: 4, title: "Broadcasting", goal: "Understand NumPy broadcasting rules" },
          { l: 5, title: "Vectorization", goal: "Optimize with vectorized ops" }
        ]
      },
      {
        id: "s8", num: 8, title: "File Handling & Error Management", duration: "2h", icon: "🛡️",
        resources: ["File I/O Complete Guide", "Exception Handling Best Practices", "Python Logging Tutorial"],
        review: ["Read and write a file", "Use the with statement", "Handle 3 types of exceptions", "Build a basic logging system"],
        levels: [
          { l: 1, title: "Read & write files", goal: "Basic file operations" },
          { l: 2, title: "Error handling", goal: "Use try-except correctly" },
          { l: 3, title: "Context managers", goal: "Master the with statement" },
          { l: 4, title: "Custom exceptions", goal: "Create exception classes" },
          { l: 5, title: "Logging & debugging", goal: "Build a production logging system" }
        ]
      }
    ]
  }
];

export type FlatSession = Session & {
  week: number;
  weekColor: string;
  weekLight: string;
  weekTag: string;
  weekTopic: string;
};

export const allSessions: FlatSession[] = curriculum.flatMap(w =>
  w.sessions.map(s => ({
    ...s,
    week: w.week,
    weekColor: w.color,
    weekLight: w.lightColor,
    weekTag: w.tag,
    weekTopic: w.topic,
  }))
);

export const generateDefaultProgress = (): Record<string, { completed: boolean; level: number }> => {
  const p: Record<string, { completed: boolean; level: number }> = {};
  allSessions.forEach(s => { p[s.id] = { completed: false, level: 0 }; });
  return p;
};

export const totalLevels = allSessions.length * 5; // 8 sessions × 5 levels = 40
export const totalSessions = allSessions.length;
export const totalHours = allSessions.length * 2; // 8 × 2h = 16h

export const getStats = (prog: Record<string, { completed?: boolean; level?: number } | undefined>) => {
  const done = allSessions.filter(s => prog[s.id]?.completed).length;
  const pct = Math.round((done / allSessions.length) * 100);
  const earnedLevels = allSessions.reduce((a, s) => a + (prog[s.id]?.level || 0), 0);
  return { done, pct, earnedLevels };
};
