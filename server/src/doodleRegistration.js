import {
  DOODLE_MATERIALS,
  doodleAge,
  doodleFee,
  doodleWindow,
  participantKey,
} from "../../shared/doodleCompetition.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COUNTRY = /^[A-Z]{2}$/;
const MOBILE = /^\+[0-9]{1,3} [0-9]{5,14}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function text(value, max) {
  const cleaned = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!cleaned || cleaned.length > max) return null;
  return cleaned;
}

function optional(value, max) {
  const cleaned = String(value ?? "").trim().replace(/\s+/g, " ");
  if (!cleaned) return null;
  if (cleaned.length > max) return undefined;
  return cleaned;
}

function words(value) {
  return String(value ?? "").trim().split(/\s+/).filter(Boolean).length;
}

export function readDoodleOrder(body, { requireOpen = true } = {}) {
  const email = text(body?.email, 320)?.toLowerCase();
  const participantName = text(body?.participantName, 200);
  const dateOfBirth = text(body?.dateOfBirth, 10);
  const nationality = text(body?.nationality, 2)?.toUpperCase() || "";
  const feeCategory = text(body?.feeCategory, 16) || "";
  const window = doodleWindow();
  if (requireOpen && !window.registrationOpen) {
    return { error: "doodleBhook registration and payment are open from the 1st to the 20th of each month." };
  }
  if (!email || !EMAIL.test(email)) return { error: "Enter a valid email" };
  if (!participantName || !dateOfBirth || !DATE.test(dateOfBirth)) {
    return { error: "Participant name and date of birth are required" };
  }
  const age = doodleAge(dateOfBirth);
  if (age === null || age < 5 || age > 12) return { error: "The participant must be 5–12 years old." };
  if (nationality && !COUNTRY.test(nationality)) return { error: "Choose a nationality from the list" };
  const fee = doodleFee(nationality, feeCategory);
  if (!fee) return { error: "Choose the fee category" };
  return {
    email,
    participantName,
    dateOfBirth,
    participantKey: participantKey(participantName, dateOfBirth),
    window,
    fee,
  };
}

export function readDoodleRegistration(body) {
  // A fee paid on the 20th can still be saved if the confirmation arrives later.
  const order = readDoodleOrder(body, { requireOpen: false });
  if (order.error) return order;
  const residenceCountry = text(body?.residenceCountry, 2)?.toUpperCase();
  const regionChoice = text(body?.residenceRegion, 120);
  const otherRegion = text(body?.otherRegion, 120);
  const city = text(body?.city, 120);
  const participation = text(body?.participation, 40);
  const guardianName = text(body?.guardianName, 200);
  const relationship = text(body?.relationship, 40);
  const mobile = text(body?.mobile, 40);
  if (
    !residenceCountry || !COUNTRY.test(residenceCountry) || !regionChoice || !city
    || !participation || !guardianName || !relationship || !mobile || !MOBILE.test(mobile)
  ) {
    return { error: "Complete the required registration fields" };
  }
  if (!["School", "Art academy", "Independent"].includes(participation)) {
    return { error: "Choose how the participant is entering" };
  }
  if (!["Parent", "Legal guardian"].includes(relationship)) {
    return { error: "Choose the relationship with the participant" };
  }
  if (regionChoice === "other" && !otherRegion) return { error: "Enter the state or province" };
  if (String(body?.guardianConfirm ?? "") !== "yes") {
    return { error: "Confirm that you are the parent or legal guardian" };
  }
  const age = doodleAge(order.dateOfBirth);
  return {
    ...order,
    age,
    ageCategory: age <= 8 ? "Junior Artists (5–8)" : "Young Artists (9–12)",
    gender: optional(body?.gender, 40) || null,
    nationality: text(body?.nationality, 2)?.toUpperCase() || null,
    residenceCountry,
    residenceRegion: regionChoice === "other" ? otherRegion : regionChoice === "none" ? "Not applicable" : regionChoice,
    city,
    postalCode: optional(body?.postalCode, 20) || null,
    schoolName: optional(body?.schoolName, 200) || null,
    grade: optional(body?.grade, 40) || null,
    schoolCity: optional(body?.schoolCity, 120) || null,
    schoolBoard: optional(body?.schoolBoard, 40) || null,
    artAcademy: optional(body?.artAcademy, 200) || null,
    artTeacher: optional(body?.artTeacher, 200) || null,
    participation,
    guardianName,
    relationship,
    mobile,
    whatsapp: optional(body?.whatsapp, 40) || null,
    language: optional(body?.language, 40) || null,
  };
}

export function readDoodleLookup(body) {
  const participantName = text(body?.participantName, 200);
  const email = text(body?.email, 320)?.toLowerCase();
  const dateOfBirth = text(body?.dateOfBirth, 10);
  if (!participantName || !email || !EMAIL.test(email)) {
    return { error: "Enter the participant name as registered and the registered email." };
  }
  if (dateOfBirth && !DATE.test(dateOfBirth)) {
    return { error: "Enter the participant date of birth." };
  }
  return { participantName, email, dateOfBirth: dateOfBirth || null, window: doodleWindow() };
}

export function readDoodleSubmission(body) {
  const lookup = readDoodleLookup(body);
  if (lookup.error) return lookup;
  const window = lookup.window;
  if (!window.open) return { error: `${window.competitionMonth} artwork can be submitted only from the 1st to the 20th of that month.` };
  const artworkTitle = text(body?.artworkTitle, 200);
  const paperSize = text(body?.paperSize, 20);
  const materials = String(body?.materials ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const inspiration = optional(body?.inspiration, 2000);
  const story = optional(body?.story, 4000);
  if (!artworkTitle || !paperSize) return { error: "Complete the required artwork fields" };
  if (!["A4", "A3", "Other"].includes(paperSize)) return { error: "Choose the paper size" };
  if (!materials.length || materials.some((item) => !DOODLE_MATERIALS.includes(item))) {
    return { error: "Choose at least one art material" };
  }
  if (inspiration === undefined || story === undefined || words(body?.inspiration) > 150) {
    return { error: "Shorten the artwork notes" };
  }
  const completedOn = optional(body?.completedOn, 10);
  if (completedOn && !DATE.test(completedOn)) return { error: "Enter a valid artwork completion date" };
  return {
    ...lookup,
    window,
    artworkTitle,
    paperSize,
    inspiration: inspiration || null,
    story: story || null,
    completedOn: completedOn || null,
    materials: materials.join(", "),
  };
}

export async function sendDoodleCodeMail(mailer, { email, code, minutes }) {
  await mailer({
    to: email,
    subject: "Your doodleBhook email code",
    text: [
      `Your doodleBhook email code is ${code}`,
      "",
      `Enter it on the registration form to continue to payment. It is valid for ${minutes} minutes.`,
      "",
      "If you did not ask for this code, ignore this email.",
      "",
      "TourBhook",
    ].join("\n"),
  });
}
