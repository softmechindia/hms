const fail = (field, message) => ({ valid: false, field, message });

export function validateAppointment(d = {}) {
  const name = String(d.name ?? "").trim();
  const mobile = String(d.mobile_no ?? "").trim();
  const patientId = String(d.patient_id ?? "").trim();
  const birthYear = String(d.birth_of_year ?? "").trim();
  const currentYear = new Date().getFullYear();

  if (!name) return fail("name", "Patient name is required.");

  if (!mobile) return fail("mobile_no", "Mobile number is required.");
  if (!/^\d{10}$/.test(mobile))
    return fail("mobile_no", "Mobile number must be 10 digits.");

  if (d.patient_type === "0" && !patientId)
    return fail("patient_id", "Please select an existing patient.");

  if (!d.gender) return fail("gender", "Please select Gender.");
  if (!d.doctor_id) return fail("doctor_id", "Please select a Doctor.");
  if (!d.consultancy) return fail("consultancy", "Please select Consultancy.");

  if (!birthYear) return fail("birth_of_year", "Please Fill Birth Year.");
  if (
    !/^\d{4}$/.test(birthYear) ||
    Number(birthYear) < 1900 ||
    Number(birthYear) > currentYear
  ) {
    return fail(
      "birth_of_year",
      `Please enter a valid Birth Year (1900-${currentYear}).`
    );
  }

  // Sirf aaj ki (current) date allow — past aur upcoming dates block
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
  const apptDate = String(d.appointment_date || today).trim();
  if (apptDate !== today) {
    return fail(
      "appointment_date",
      "Only today's appointments can be booked."
    );
  }

  if (!d.appointment_time || d.appointment_time === "Select Time")
    return fail("appointment_time", "Please select an Appointment Time.");

  return { valid: true };
}