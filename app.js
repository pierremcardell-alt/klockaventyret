const LEVELS = [
  {
    name: "Nivå 1 · Hel och halv timme",
    minutes: [0, 30]
  },
  {
    name: "Nivå 2 · Kvart över och kvart i",
    minutes: [15, 45]
  },
  {
    name: "Nivå 3 · Fem över och fem i",
    minutes: [5, 55]
  },
  {
    name: "Nivå 4 · Tio och tjugo över/i",
    minutes: [10, 20, 40, 50]
  },
  {
    name: "Nivå 5 · Var femte minut",
    minutes: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]
  },
  {
    name: "Nivå 6 · Alla möjliga klockslag",
    minutes: Array.from({ length: 60 }, (_, minute) => minute)
  }
];

const QUESTIONS_PER_LEVEL = 15;

const $ = selector => document.querySelector(selector);

const clock = $("#clock");
const hourHand = $("#hour");
const minuteHand = $("#minute");

/* Skapa siffrorna 1–12 på den analoga klockan */
for (let number = 1; number <= 12; number++) {
  const angle = (number * 30 - 90) * Math.PI / 180;
  const element = document.createElement("div");

  element.className = "num";
  element.textContent = number;

  element.style.left =
    50 + 40 * Math.cos(angle) + "%";

  element.style.top =
    50 + 40 * Math.sin(angle) + "%";

  clock.appendChild(element);
}

let questions = [];
let questionIndex = 0;
let score = 0;
let locked = false;


/* ==============================
   DIGITAL TID
   ============================== */

function formatTime(hour, minute) {
  return (
    String(hour).padStart(2, "0") +
    ":" +
    String(minute).padStart(2, "0")
  );
}


/* Exempel:
   01:00 → 01:00 / 13:00
   10:00 → 10:00 / 22:00
