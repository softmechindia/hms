const ACTIVE_STATUSES = ["booking", "pending"];


const toYMD = (value) => {
  const s = String(value ?? "").trim().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
};


// update API needs.
export function findActiveAppointmentOnDate(history, date) {
  const target = toYMD(date);
  if (!Array.isArray(history) || !target) return null;

  return (
    history.find((item) => {
      const status = String(item?.vstatus || item?.status || "").toLowerCase();
      const itemDate = toYMD(item?.appointment_date || item?.date);
      return ACTIVE_STATUSES.includes(status) && itemDate === target;
    }) || null
  );
}

export const hasActiveAppointmentOnDate = (history, date) =>
  findActiveAppointmentOnDate(history, date) !== null;
