export const DOODLE_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const DOODLE_THEMES = [
  "A World Waiting to Be Explored", "For the Love of Travel", "Colours Across Cultures",
  "Our Planet, Our Responsibility", "Beyond the Horizon", "Oceans Without Borders",
  "Adventures Untold", "Celebrating Cultural Heritage", "The World Through Your Eyes",
  "Festivals Without Borders", "A World Full of Light", "A Journey to Remember",
];

export const DOODLE_MATERIALS = [
  "Colour pencils", "Crayons", "Sketch pens", "Watercolours", "Acrylic paints",
  "Poster colours", "Oil pastels", "Graphite pencils", "Charcoal",
];

function kolkataParts(now) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const value = (type) => Number(parts.find((part) => part.type === type)?.value);
  return { year: value("year"), month: value("month"), day: value("day") };
}

export function doodleWindow(now = new Date()) {
  const { year, month, day } = kolkataParts(now);
  const index = month - 1;
  return {
    open: year === 2027 && day >= 1 && day <= 20,
    registrationOpen: year === 2027 && day >= 1 && day <= 20,
    year,
    month,
    day,
    monthKey: `${year}-${String(month).padStart(2, "0")}`,
    competitionMonth: `${DOODLE_MONTHS[index]} ${year}`,
    theme: year === 2027 ? DOODLE_THEMES[index] : "",
  };
}

export function doodleAge(birth, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birth)) return null;
  const [year, month, day] = birth.split("-").map(Number);
  const today = kolkataParts(now);
  const beforeBirthday = today.month < month || (today.month === month && today.day < day);
  return today.year - year - Number(beforeBirthday);
}

export function doodleFee(nationality, feeCategory) {
  const kind = nationality ? (nationality === "IN" ? "indian" : "foreign") : feeCategory;
  if (kind === "indian") return { feeClass: "indian", currency: "INR", amountMinor: 500, label: "₹5" };
  if (kind === "foreign") return { feeClass: "foreign", currency: "USD", amountMinor: 200, label: "US$2.00" };
  return null;
}

export function participantKey(name, birth) {
  return `${String(name).trim().replace(/\s+/g, " ").toLowerCase()}|${birth}`;
}
