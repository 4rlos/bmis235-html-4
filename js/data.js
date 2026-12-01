// Shared data for Recharge. Everything is saved in this browser (localStorage).
// One entry per day:
// {date: "YYYY-MM-DD", scoreFirst: true/false, recovery, routineDone, energy (1-5),
//  classes: "all" | "some" | "none", planned, done}
const Data = (() => {
  const KEY = "recharge-v2";
  const blank = () => ({ days: [] });
  let memory = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...blank(), ...JSON.parse(raw) } : blank();
    } catch (e) { return memory || blank(); }
  }
  function save(d) {
    memory = d;
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage blocked */ }
  }

  function today() {
    const x = new Date();
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  }

  // WHOOP recovery zones: green 67-100, yellow 34-66, red 0-33
  function zone(recovery) {
    if (recovery >= 67) return "green";
    if (recovery >= 34) return "yellow";
    return "red";
  }

  function getDay(date) { return load().days.find(x => x.date === date) || null; }

  // Merge new fields into that day's entry (morning and evening fill different parts)
  function saveDay(date, fields) {
    const d = load();
    const i = d.days.findIndex(x => x.date === date);
    if (i >= 0) d.days[i] = { ...d.days[i], ...fields };
    else d.days.push({ date, ...fields });
    save(d);
    return d;
  }

  function deleteDay(date) {
    const d = load();
    d.days = d.days.filter(x => x.date !== date);
    save(d);
  }

  function toCSV(d) {
    const cols = ["date", "scoreFirst", "recovery", "routineDone", "energy", "classes", "planned", "done"];
    const rows = [cols].concat(d.days.map(x => cols.map(c => x[c] ?? "")));
    return rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  }

  return { load, save, today, zone, getDay, saveDay, deleteDay, toCSV };
})();

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
