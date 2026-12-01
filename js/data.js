// Shared data for Recharge. Everything is saved in this browser (localStorage).
const Data = (() => {
  const KEY = "recharge-v1";
  const blank = () => ({ days: [], scores: [] });
  // days:   {date: "YYYY-MM-DD", recovery, sleepHours}
  // scores: {id, date: "YYYY-MM-DD", cls, what, score}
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
  function update(fn) { const d = load(); fn(d); save(d); return d; }

  function today(offset = 0) {
    const x = new Date();
    x.setDate(x.getDate() + offset);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  }

  // WHOOP recovery zones: green 67-100, yellow 34-66, red 0-33
  function zone(recovery) {
    if (recovery >= 67) return "green";
    if (recovery >= 34) return "yellow";
    return "red";
  }

  function saveDay(entry) {
    return update(d => {
      d.days = d.days.filter(x => x.date !== entry.date);
      d.days.push(entry);
    });
  }

  function dayFor(d, date) { return d.days.find(x => x.date === date); }

  function toCSV(d) {
    const rows = [["type", "date", "recovery_pct", "sleep_hours", "class", "what", "score_pct"]];
    d.days.forEach(x => rows.push(["day", x.date, x.recovery, x.sleepHours, "", "", ""]));
    d.scores.forEach(s => rows.push(["score", s.date, "", "", s.cls, s.what, s.score]));
    return rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  }

  return { load, save, update, today, zone, saveDay, dayFor, toCSV };
})();

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
