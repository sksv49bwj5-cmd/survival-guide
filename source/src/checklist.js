// Supply checklist data and quantity logic. Shared by the app (browser) and the PDF builder (Node).
// per: "p" = per person, "h" = per household. scale: "day" = x days, "week" = x weeks (rounded up), "" = fixed.
var CHECK_CATS = ["Water", "Food & cooking", "Light & power", "Communication", "First aid & health",
  "Warmth & shelter", "Tools", "Sanitation & hygiene", "Documents & money"];

var ITEMS = [
  // id, cat index, name, per, qty, scale, unit, note
  ["water", 0, "Drinking water", "p", 1, "day", "gal", "1 gallon per person per day (Ready.gov)"],
  ["bleach", 0, "Unscented bleach (6% or 8.25%)", "h", 1, "", "bottle", "For disinfecting water. Replace yearly."],
  ["wfilter", 0, "Water filter", "h", 1, "", "", ""],
  ["wjugs", 0, "Empty food-grade containers for collecting water", "h", 2, "", "", ""],
  ["food", 1, "Non-perishable food", "h", 1, "day", "days", "Count how many days it would feed everyone"],
  ["opener", 1, "Manual can opener", "h", 1, "", "", ""],
  ["stove", 1, "Camp stove or grill (outdoor use only)", "h", 1, "", "", ""],
  ["fuel", 1, "Fuel for stove", "h", 1, "", "supply", "Check burn time on the label"],
  ["matches", 1, "Lighters or waterproof matches", "h", 3, "", "", ""],
  ["utensils", 1, "Plates, cups and utensils", "p", 1, "", "set", ""],
  ["flash", 2, "Flashlight or headlamp", "p", 1, "", "", ""],
  ["lantern", 2, "Battery lantern", "h", 1, "", "", ""],
  ["batt", 2, "Spare batteries for every device", "h", 1, "", "set", "Check sizes: AA, AAA, D"],
  ["bank", 2, "Power bank (charged)", "h", 2, "", "", ""],
  ["solar", 2, "Solar or hand-crank charger", "h", 1, "", "", ""],
  ["radio", 3, "Battery or hand-crank radio (NOAA Weather Radio)", "h", 1, "", "", ""],
  ["whistle", 3, "Whistle", "p", 1, "", "", ""],
  ["walkie", 3, "Two-way radios", "h", 2, "", "", ""],
  ["cables", 3, "Phone charging cables", "h", 1, "", "set", ""],
  ["contacts", 3, "Paper list of phone numbers and meeting places", "h", 1, "", "", ""],
  ["fak", 4, "First aid kit", "h", 1, "", "", ""],
  ["rx", 4, "Prescription medicines", "h", 1, "", "", "At least a 7-day supply for each person who takes them"],
  ["otc", 4, "Pain/fever reducer, anti-diarrhea medicine, antacid", "h", 1, "", "set", ""],
  ["tq", 4, "Tourniquet", "h", 1, "", "", ""],
  ["n95", 4, "N95 masks", "p", 2, "", "", ""],
  ["sanitizer", 4, "Hand sanitizer", "h", 2, "", "", ""],
  ["glasses", 4, "Spare glasses or contacts", "h", 1, "", "", "If anyone needs them"],
  ["thermo", 4, "Thermometer", "h", 1, "", "", ""],
  ["coalarm", 4, "Battery carbon monoxide (CO) alarm", "h", 1, "", "", ""],
  ["extinguisher", 4, "Fire extinguisher", "h", 1, "", "", ""],
  ["sleep", 5, "Sleeping bag or warm blanket", "p", 1, "", "", ""],
  ["clothes", 5, "Change of warm clothes, hat and gloves", "p", 1, "", "set", ""],
  ["shoes", 5, "Sturdy shoes", "p", 1, "", "pair", ""],
  ["rain", 5, "Rain gear or poncho", "p", 1, "", "", ""],
  ["mylar", 5, "Emergency (Mylar) blanket", "p", 1, "", "", ""],
  ["tarp", 5, "Tarp", "h", 1, "", "", ""],
  ["sheeting", 5, "Plastic sheeting and duct tape", "h", 1, "", "set", ""],
  ["knife", 6, "Multi-tool or knife", "h", 1, "", "", ""],
  ["wrench", 6, "Wrench or pliers to turn off utilities", "h", 1, "", "", ""],
  ["gloves", 6, "Work gloves", "p", 1, "", "pair", ""],
  ["cord", 6, "Paracord or rope", "h", 1, "", "", ""],
  ["shovel", 6, "Shovel", "h", 1, "", "", ""],
  ["maps", 6, "Paper maps of your area", "h", 1, "", "", ""],
  ["compass", 6, "Compass", "h", 1, "", "", ""],
  ["buckets", 7, "5-gallon buckets with lids", "h", 2, "", "", "For an emergency toilet"],
  ["bags", 7, "Heavy-duty trash bags", "h", 1, "", "box", ""],
  ["litter", 7, "Kitty litter or sawdust", "h", 1, "", "bag", ""],
  ["tp", 7, "Toilet paper", "p", 1, "week", "rolls", "Estimate: 1 roll per person per week"],
  ["soap", 7, "Soap and wet wipes", "h", 1, "", "set", ""],
  ["fem", 7, "Feminine and personal hygiene supplies", "h", 1, "", "set", "If needed"],
  ["cash", 8, "Cash in small bills", "h", 1, "", "", "ATMs and card readers need power"],
  ["docs", 8, "Copies of IDs, insurance and medical info in a waterproof bag", "h", 1, "", "", ""],
  ["plan", 8, "Written family emergency plan", "h", 1, "", "", ""],
  ["keys", 8, "Spare house and car keys", "h", 1, "", "set", ""]
].map(function (a) {
  return { id: a[0], cat: a[1], name: a[2], per: a[3], qty: a[4], scale: a[5], unit: a[6], note: a[7] };
});

function need(item, people, days) {
  var n = item.qty * (item.per === "p" ? people : 1);
  if (item.scale === "day") n *= days;
  if (item.scale === "week") n *= Math.ceil(days / 7);
  return n;
}

function status(item, have, people, days) {
  var n = need(item, people, days);
  var h = Number(have);
  if (!isFinite(h) || h < 0) h = 0;
  var short = Math.max(0, n - h);
  return { need: n, have: h, short: short, ok: short === 0 };
}

function summary(items, haveMap, people, days) {
  var map = haveMap && typeof haveMap === "object" ? haveMap : {};
  var ready = items.filter(function (i) { return status(i, map[i.id], people, days).ok; }).length;
  return { ready: ready, total: items.length, pct: items.length ? Math.round(ready / items.length * 100) : 0 };
}

if (typeof module !== "undefined") module.exports = { CHECK_CATS: CHECK_CATS, ITEMS: ITEMS, need: need, status: status, summary: summary };
