/**
 * Zero-dependency branded PDF invoice generator for KrishiSutra.
 * Opens a clean print-formatted invoice window so users can click "Save as PDF".
 */
export function downloadInvoicePdf({
  ref = "KS-INV-0001",
  title = "Transaction Invoice",
  type = "Produce Deal",
  date = new Date().toLocaleString(),
  fromParty = "Farmer",
  toParty = "Buyer",
  description = "Agricultural Produce",
  qtyLabel = "",
  gross = 0,
  feeRate = 0.05,
  status = "Confirmed",
  otp = "",
  notes = "",
}) {
  const safeGross = Number(gross) || 0;
  const isCancelled = status === "Cancelled";
  const fee = isCancelled ? 0 : Math.round(safeGross * feeRate);
  const net = isCancelled ? 0 : safeGross - fee;
  const logoUrl = `${window.location.origin}/krishisutra-logo.webp`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${ref} — KrishiSutra Invoice</title>
<style>
  * { box-sizing: border-box; font-family: "Segoe UI", system-ui, -apple-system, sans-serif; }
  body { margin: 0; padding: 32px; background: #f4f7f5; color: #0f172a; }
  .sheet { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #d1d5db; border-radius: 18px; overflow: hidden; box-shadow: 0 12px 36px rgba(0,0,0,0.08); }
  .head { background: #062118; color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
  .brand { display: flex; align-items: center; gap: 12px; }
  .logo-wrap { width: 48px; height: 48px; border-radius: 999px; background: #fff; overflow: hidden; border: 2px solid #34d399; flex-shrink: 0; }
  .logo-wrap img { width: 100%; height: 100%; object-fit: cover; transform: scale(1.78); }
  .brand h1 { margin: 0; font-size: 22px; letter-spacing: -0.02em; }
  .brand p { margin: 2px 0 0; font-size: 11px; color: #a7f3d0; }
  .inv-meta { text-align: right; font-size: 12px; }
  .inv-meta strong { display: block; font-size: 15px; color: #fcd34d; }
  .body { padding: 26px 28px; }
  .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; background: ${isCancelled ? "#fee2e2" : status === "Received" ? "#d1fae5" : "#fef3c7"}; color: ${isCancelled ? "#991b1b" : status === "Received" ? "#065f46" : "#92400e"}; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 18px 0 22px; }
  .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px; font-size: 12px; }
  .box .lbl { text-transform: uppercase; font-size: 10px; font-weight: 800; color: #64748b; letter-spacing: 0.06em; margin-bottom: 4px; }
  .box strong { font-size: 13px; color: #0f172a; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { text-align: left; padding: 11px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
  th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; color: #475569; letter-spacing: 0.05em; }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  .totals { margin-top: 16px; margin-left: auto; max-width: 300px; font-size: 13px; }
  .t-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #cbd5e1; }
  .t-row.net { border-bottom: none; margin-top: 6px; padding: 10px 12px; background: #ecfdf5; border: 1px solid #6ee7b7; border-radius: 10px; font-weight: 900; font-size: 15px; color: #065f46; }
  .foot { margin-top: 24px; padding-top: 14px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 11px; color: #64748b; }
  .actions { max-width: 720px; margin: 16px auto 0; text-align: right; }
  .btn { padding: 10px 18px; border-radius: 10px; border: none; font-weight: 800; font-size: 13px; cursor: pointer; background: #059669; color: #fff; }
  .btn.sec { background: #e2e8f0; color: #0f172a; margin-right: 8px; }
  @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; border: none; } .actions { display: none; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="head">
      <div class="brand">
        <div class="logo-wrap"><img src="${logoUrl}" alt="KrishiSutra" /></div>
        <div>
          <h1>KrishiSutra</h1>
          <p>Direct Farm-to-Market Platform • Digital Receipt</p>
        </div>
      </div>
      <div class="inv-meta">
        <span>${title}</span>
        <strong>${ref}</strong>
        <span>${date}</span>
      </div>
    </div>
    <div class="body">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:12px;font-weight:700;color:#475569;">Type: ${type}${otp ? ` • Delivery OTP: ${otp}` : ""}</span>
        <span class="badge">${status}</span>
      </div>
      <div class="grid">
        <div class="box"><div class="lbl">From</div><strong>${fromParty}</strong></div>
        <div class="box"><div class="lbl">To</div><strong>${toParty}</strong></div>
      </div>
      <table>
        <thead>
          <tr><th>Description</th><th>Qty / Detail</th><th class="num">Amount (₹)</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>${description}</strong></td>
            <td>${qtyLabel || "Standard Lot / Trip"}</td>
            <td class="num">₹${safeGross.toLocaleString("en-IN")}</td>
          </tr>
        </tbody>
      </table>
      <div class="totals">
        <div class="t-row"><span>Gross Amount</span><strong>₹${safeGross.toLocaleString("en-IN")}</strong></div>
        <div class="t-row"><span>Platform Fee (${Math.round(feeRate * 100)}%)</span><strong>₹${fee.toLocaleString("en-IN")}</strong></div>
        <div class="t-row net"><span>Net Payout (${100 - Math.round(feeRate * 100)}%)</span><span>₹${net.toLocaleString("en-IN")}</span></div>
      </div>
      ${notes ? `<div style="margin-top:16px;font-size:11px;color:#475569;background:#f8fafc;border-radius:8px;padding:10px 12px;"><strong>Note:</strong> ${notes}</div>` : ""}
      <div class="foot">
        <span>Generated by KrishiSutra Cloud Ledger</span>
        <span>This is a computer-generated invoice for demonstration.</span>
      </div>
    </div>
  </div>
  <div class="actions">
    <button class="btn sec" onclick="window.close()">Close</button>
    <button class="btn" onclick="window.print()">Download / Save PDF</button>
  </div>
  <script>setTimeout(() => { try { window.print(); } catch(e){} }, 350);</script>
</body>
</html>`;

  const win = window.open("", "_blank", "width=820,height=780");
  if (!win) {
    // Fallback downloadable HTML receipt if popup blocked
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ref}-KrishiSutra-Invoice.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}
