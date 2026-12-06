const ACTIVE_STATUSES = ["booking", "pending", "confirmed"];

export const toYMD = (value) => {
  const s = String(value ?? "").trim().split(/[ T]/)[0];
  const pad = (n) => String(n).padStart(2, "0");

  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;

  m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  return m ? `${m[3]}-${pad(m[2])}-${pad(m[1])}` : "";
};
// Sirf AAJ ki active appointment dhundta hai. Upcoming/future ka logic nahi hai.
export function findTodayActiveAppointment(history, today) {
  const t = toYMD(today);
  if (!Array.isArray(history) || !t) return null;

  return (
    history.find((item) => {
      const status = String(item?.vstatus || item?.status || "").toLowerCase();
      const d = toYMD(item?.appointment_date || item?.date);
      return ACTIVE_STATUSES.includes(status) && d === t;
    }) || null
  );
}

export const hasActiveTodayAppointment = (history, today) =>
  findTodayActiveAppointment(history, today) !== null;