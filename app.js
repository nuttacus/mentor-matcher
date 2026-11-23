const storageKey = "mentor-matcher-lists";
const matchLimit = 5;

const rogueSkills = ["Stealth", "Lockpicking", "Backstab"];
const clericSkills = ["Healing", "Protection", "Blessing"];
const tankSkills = ["Defense", "Taunt", "Shield Wall"];
const mageSkills = ["Fireball", "Teleportation", "Invisibility"];
const healerSkills = ["Healing Touch", "Revive", "Protective Shield"];

const defaultMentors = [
  { name: "Mira", skills: rogueSkills },
  { name: "Rowan", skills: clericSkills },
  { name: "Soren", skills: tankSkills },
  { name: "Talia", skills: mageSkills },
  { name: "Orin", skills: healerSkills },
];

const defaultStudents = [
  { name: "Aster", skills: ["Stealth", "Healing"], available: true },
  { name: "Briar", skills: ["Fireball", "Defense"], available: false },
  { name: "Cato", skills: ["Lockpicking", "Revive"], available: true },
  { name: "Della", skills: ["Invisibility", "Protective Shield"], available: true },
  { name: "Emil", skills: ["Taunt", "Blessing"], available: false },
];

let students = defaultStudents;
let mentors = defaultMentors;
const out = document.getElementById("out");
const status = document.getElementById("status");
const roster = document.getElementById("roster");

function isPersonList(value, isStudent) {
  return Array.isArray(value) && value.every((person) =>
    person !== null &&
    typeof person === "object" &&
    typeof person.name === "string" &&
    person.name.trim().length > 0 &&
    Array.isArray(person.skills) &&
    person.skills.every((skill) => typeof skill === "string" && skill.trim().length > 0) &&
    (!isStudent || typeof person.available === "boolean")
  );
}

function loadSavedLists() {
  const saved = localStorage.getItem(storageKey);
  if (saved === null) {
    return;
  }

  const parsed = JSON.parse(saved);
  if (!parsed || !isPersonList(parsed.students, true) || !isPersonList(parsed.mentors, false)) {
    throw new Error("Saved lists have an invalid format.");
  }

  students = parsed.students;
  mentors = parsed.mentors;
}

function saveLists(nextStudents, nextMentors) {
  localStorage.setItem(storageKey, JSON.stringify({
    students: nextStudents,
    mentors: nextMentors,
  }));
}

function findMentors(student) {
  return mentors
    .map((mentor) => {
      const sharedSkills = student.skills.filter((skill) => mentor.skills.includes(skill));
      return { mentor, sharedSkills };
    })
    .filter(({ sharedSkills }) => sharedSkills.length > 0)
    .sort((a, b) => b.sharedSkills.length - a.sharedSkills.length);
}

function findMatches(limit) {
  const matches = [];

  for (const student of students) {
    if (!student.available || matches.length >= limit) {
      continue;
    }

    const bestMatch = findMentors(student)[0];
    if (bestMatch) {
      matches.push({ student, ...bestMatch });
    }
  }

  return matches;
}

function formatMatches(matches) {
  if (matches.length === 0) {
    return "No matches found.";
  }

  return matches.map(({ student, mentor, sharedSkills }, index) =>
    `${index + 1}. ${student.name} → ${mentor.name} (${sharedSkills.join(", ")})`
  ).join("\n");
}

function renderRoster() {
  const studentNames = students.map(({ name }) => name).join(", ") || "None";
  const mentorNames = mentors.map(({ name }) => name).join(", ") || "None";
  roster.textContent = `Students: ${studentNames}\nMentors: ${mentorNames}`;
}

function renderMatches() {
  out.textContent = formatMatches(findMatches(matchLimit));
}

document.getElementById("build").addEventListener("click", renderMatches);

document.getElementById("clear").addEventListener("click", () => {
  out.textContent = "";
});

document.getElementById("person-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("person-name").value.trim();
  const skills = [...new Set(
    document.getElementById("person-skills").value
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean)
  )];
  const isStudent = document.getElementById("person-type").value === "student";

  if (!name || skills.length === 0) {
    status.textContent = "Enter a name and at least one skill.";
    return;
  }

  const newPerson = isStudent
    ? { name, skills, available: true }
    : { name, skills };
  const nextStudents = isStudent ? [...students, newPerson] : students;
  const nextMentors = isStudent ? mentors : [...mentors, newPerson];

  try {
    saveLists(nextStudents, nextMentors);
  } catch (error) {
    status.textContent = `Could not save the lists: ${error.message}`;
    return;
  }

  students = nextStudents;
  mentors = nextMentors;
  renderRoster();
  status.textContent = `${isStudent ? "Student" : "Mentor"} added and saved.`;
  event.currentTarget.reset();
});

try {
  loadSavedLists();
} catch (error) {
  status.textContent = `Could not load saved lists: ${error.message}`;
}

renderRoster();
