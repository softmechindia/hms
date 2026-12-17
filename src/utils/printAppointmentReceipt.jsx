// src/utils/printAppointmentReceipt.js

// Patient data ko HTML mein daalne se pehle escape karo
const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// "YYYY-MM-DD..." -> "DD-MM-YYYY"
const formatDate = (value) => {
  const raw = value || new Date().toLocaleDateString("en-CA");
  const [year, month, day] = String(raw).substring(0, 10).split("-");
  return `${day}-${month}-${year}`;
};

// API response se receipt data nikalo; na mile to null
const parseReceipt = (text) => {
  try {
    const arrStart = text.indexOf("[");
    const arrEnd = text.lastIndexOf("]");
    if (arrStart !== -1 && arrEnd > arrStart) {
      return JSON.parse(text.substring(arrStart, arrEnd + 1));
    }

    const objStart = text.indexOf("{");
    const objEnd = text.lastIndexOf("}");
    if (objStart !== -1 && objEnd > objStart) {
      return [JSON.parse(text.substring(objStart, objEnd + 1))];
    }
  } catch {
    // Invalid JSON: fallback data use hoga
  }
  return null;
};

const buildReceiptHtml = (d) => {
  const isReview = d.review_patient === "1" || d.review_patient === "Yes";

  const row = (label, value, style = "") =>
    `<tr style="${style}"><td>${label}</td><td>${esc(value)}</td></tr>`;

  const chargesHtml = isReview
    ? `<div class="review">Reviewed Patient</div>`
    : `<table class="charges">
        ${row("Charges Desc", "Fees", "font-weight:bold;border-bottom:1px solid #000;")}
        ${row("Registration", `${d.registration_fees || "0"}/-`)}
        ${row("Consultation", `${d.consulting_fees || "0"}/-`)}
        ${row("Total Amount", `${d.grand_total || "0"}/-`)}
        ${row("Net Payable Amount", `${d.grand_total || "0"}/-`, "font-weight:bold;border-top:1px solid #000;")}
      </table>`;

  return `<!doctype html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Cash Receipt</title>
  <style>
    body { margin: 0; font-family: Arial, sans-serif; font-size: 13px; color: #000; }
    .sheet { box-sizing: border-box; width: 816px; min-height: 1056px; padding: 48px 56px; background: #fff; }
    .center { text-align: center; }
    h4 { margin: 0 0 14px; font-size: 17px; text-decoration: underline; }
    .address { margin: 0; font-size: 14px; font-weight: bold; line-height: 1.35; }
    .title { margin: 14px 0; font-size: 15px; font-weight: bold; text-decoration: underline; }
    .meta { display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 3px 0; }
    .info { margin: 8px 0 12px; }
    .info p { margin: 4px 0; }
    .charges { width: 100%; border-collapse: collapse; table-layout: fixed; border: 1px solid #000; }
    .charges td { padding: 2px 3px; }
    .review { border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 6px 0; text-align: center; font-weight: bold; }
    .time { margin-top: 12px; }
    .panel { display: none; }
    @media screen {
      body { height: 100vh; overflow: hidden; background: #808080; }
      .preview { position: fixed; inset: 0 280px 0 0; overflow: auto; padding: 16px; }
      .sheet { margin: 0 auto; box-shadow: 0 2px 10px rgba(0,0,0,.4); }
      .panel { display: flex; flex-direction: column; position: fixed; top: 0; right: 0; bottom: 0; width: 280px; box-sizing: border-box; padding: 16px; background: #f9f9fb; border-radius: 10px 0 0 10px; }
      .head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; border-bottom: 1px solid #ccc; }
      .head b { font-size: 18px; }
      .options { flex: 1; overflow-y: auto; padding-bottom: 12px; }
      .panel label { display: block; margin-top: 12px; }
      .panel label.line { margin-top: 6px; }
      .panel input[type=number] { width: 70px; margin-left: 8px; }
      .toggle { display: flex; margin-top: 6px; border: 1px solid #8f8f9d; border-radius: 18px; padding: 2px; }
      .toggle label { flex: 1; margin: 0; text-align: center; cursor: pointer; }
      .toggle input { position: absolute; opacity: 0; }
      .toggle span { display: block; padding: 6px; border-radius: 16px; }
      .toggle input:checked + span { background: #5b3fd6; color: #fff; }
      .toggle input:focus-visible + span { outline: 2px solid #000; }
      .panel select { display: block; width: 100%; margin-top: 6px; padding: 7px 10px; border: 1px solid #8f8f9d; border-radius: 16px; background: #fff; }
      .actions { display: flex; justify-content: flex-end; gap: 10px; padding-top: 12px; border-top: 1px solid #ccc; }
      .actions button { padding: 8px 22px; border-radius: 18px; border: 1px solid #5b3fd6; background: #fff; cursor: pointer; }
      .actions #printBtn { background: #5b3fd6; color: #fff; }
    }
  </style>
</head>
<body>
  <div class="preview">
  <div class="sheet">
  <div class="content">
  <div class="center">
    <h4>PUNJAB RHEUMATOLOGY</h4>
    <p class="address">B-35-922/2/1,Ferozepur Road<br>Near MBD Mall,Ludhiana (PB)<br>+91 98787-36644</p>
    <p class="title">Cash Receipt</p>
  </div>

  <div class="meta">
    <span>Receipt ID : ${esc(d.invoice_no || "N/A")}</span>
    <span>Date : ${esc(formatDate(d.today_date))}</span>
  </div>

  <div class="info">
    <p>Patient ID : ${esc(d.user_id || "N/A")}</p>
    <p>Name : ${esc(d.user_name || "N/A")}</p>
    <p>Age : ${esc(d.age || "N/A")} | ${esc(d.gender || "N/A")} | City:${esc(d.city || "N/A")}</p>
    <p>Mobile Number : ${esc(d.mobile_no || "N/A")}</p>
  </div>

  ${chargesHtml}

  <div class="time">${esc(d.appointment_time)}</div>

  </div>
  </div>
  </div>

  <div class="panel">
    <div class="head"><b>Print</b><span>1 sheet of paper</span></div>
    <div class="options">
      <label>Destination
        <select disabled><option>Agle step mein chunein</option></select>
      </label>
      <label>Orientation</label>
      <div class="toggle">
        <label><input type="radio" name="orientation" value="portrait" checked><span>Portrait</span></label>
        <label><input type="radio" name="orientation" value="landscape"><span>Landscape</span></label>
      </div>
      <label>Pages
        <select disabled><option>All</option></select>
      </label>
      <label>Color mode
        <select id="color"><option value="color">Color</option><option value="bw">Black and white</option></select>
      </label>
      <label>Paper size
        <select id="paper"><option value="letter">US Letter</option><option value="A4">A4</option></select>
      </label>
      <label>Scale</label>
      <label class="line"><input type="radio" name="scale" value="fit" checked> Fit to page width</label>
      <label class="line"><input type="radio" name="scale" value="custom"> Scale <input type="number" id="percent" value="100" min="50" max="150" disabled></label>
      <label>Pages per sheet
        <select disabled><option>1</option></select>
      </label>
      <label>Margins
        <select id="margins"><option value="48px 56px">Default</option><option value="24px">Narrow</option><option value="8px">None</option></select>
      </label>
    </div>
    <div class="actions">
      <button type="button" id="printBtn">Print</button>
      <button type="button" id="cancelBtn">Cancel</button>
    </div>
  </div>
</body>
</html>`;
};

export const printAppointmentReceipt = async ({
  appointment_id,
  patient_id,
  invoice_no = "",
  fallbackData = {},
  onError,
  onAfterWindowOpen,
}) => {
  // Popup screen se bahar na jaye, isliye size screen ke andar rakho
  const width = Math.min(1200, window.screen?.availWidth ?? 1200);
  const height = Math.min(800, (window.screen?.availHeight ?? 860) - 60);
  const printWindow = window.open(
    "",
    "_blank",
    `left=0,top=0,width=${width},height=${height}`
  );

  if (!printWindow) {
    onError?.("Browser blocked the print window. Please allow popups.");
    return;
  }

  printWindow.document.write(
    "<h3 style='font-family:sans-serif;text-align:center;margin-top:50px;'>Generating Receipt... Please Wait.</h3>"
  );

  // Print window khulte hi form reset karne ke liye callback
  onAfterWindowOpen?.();

  // API se data na mile to form data se receipt banegi
  const fallback = {
    invoice_no: invoice_no || "N/A",
    user_id: patient_id,
    user_name: fallbackData.name,
    age: fallbackData.age,
    gender: fallbackData.gender,
    city: fallbackData.city,
    mobile_no: fallbackData.mobile_no,
    registration_fees: "0",
    consulting_fees: fallbackData.doctor_fees || "0",
    grand_total: fallbackData.doctor_fees || "0",
    appointment_time: fallbackData.appointment_time,
    review_patient: fallbackData.review_patient,
  };

  let data = fallback;

  try {
    const response = await fetch("/appbooking-print-details", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ appointment_id, patient_id, invoice_no }),
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    data = parseReceipt(await response.text())?.[0] || fallback;
  } catch (err) {
    console.error("Print fetch error:", err);
  }

  printWindow.document.open();
  printWindow.document.write(buildReceiptHtml(data));
  printWindow.document.close();

  const doc = printWindow.document;
  const sheet = doc.querySelector(".sheet");
  const content = doc.querySelector(".content");
  const paper = doc.getElementById("paper");
  const color = doc.getElementById("color");
  const margins = doc.getElementById("margins");
  const percent = doc.getElementById("percent");
  const checked = (name) => doc.querySelector(`input[name=${name}]:checked`).value;
  const pageStyle = doc.head.appendChild(doc.createElement("style"));

  // Panel ki settings ko preview aur print page par lagao
  const updatePage = () => {
    const orientation = checked("orientation");
    let [w, h] = paper.value === "A4" ? [794, 1123] : [816, 1056];
    if (orientation === "landscape") [w, h] = [h, w];
    const zoom = Math.min(
      (printWindow.innerWidth - 320) / w,
      (printWindow.innerHeight - 40) / h
    );

    percent.disabled = checked("scale") !== "custom";
    const scale = percent.disabled ? 1 : (Number(percent.value) || 100) / 100;

    sheet.style.padding = margins.value;
    content.style.zoom = scale;
    content.style.filter = color.value === "bw" ? "grayscale(1)" : "none";

    pageStyle.textContent = `
      @page { size: ${paper.value} ${orientation}; margin: 0; }
      @media screen { .sheet { width: ${w}px; min-height: ${h}px; zoom: ${Math.max(zoom, 0.4)}; } }
      @media print { .sheet { width: auto; min-height: 0; } }
    `;
  };

  doc.querySelector(".panel").oninput = updatePage;
  printWindow.onresize = updatePage;
  updatePage();

  doc.getElementById("printBtn").onclick = () => {
    printWindow.focus();
    printWindow.print();
  };
  doc.getElementById("cancelBtn").onclick = () => printWindow.close();
};