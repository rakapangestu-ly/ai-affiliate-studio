"use strict";
/* AI Affiliate Studio — generator lokal, tanpa API key, tanpa server.
   Data campaign hanya disimpan di localStorage browser pengguna. */

function num(v, fallback = 0) {
  const n = Number(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : fallback;
}
function formatRupiah(v) {
  return "Rp" + Math.round(num(v)).toLocaleString("id-ID");
}
function slugTags(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
    .filter((w) => w.length > 2).slice(0, 4).map((w) => "#" + w);
}

/** Estimasi komisi: views -> klik (CTR) -> pembelian (CVR) -> komisi per order. */
function estimateCommission({ price, commissionRate, views, ctr, cvr }) {
  const clicks = num(views) * num(ctr) / 100;
  const orders = clicks * num(cvr) / 100;
  const perOrder = num(price) * num(commissionRate) / 100;
  return { clicks, orders, perOrder, total: orders * perOrder };
}

/** Skor kesiapan 0-100 dari kelengkapan bahan campaign (bukan prediksi viral). */
function readinessScore(input) {
  let s = 0;
  if (input.productName) s += 20;
  if (num(input.price) > 0) s += 10;
  if (num(input.commissionRate) > 0) s += 10;
  if (input.affiliateLink) s += 15;
  if (input.audience) s += 10;
  if (input.painPoint) s += 15;
  if (input.benefit) s += 10;
  if (input.proof) s += 10;
  return Math.min(100, s);
}

function generateCampaign(raw) {
  const input = {
    workspace: (raw.workspace || "Umum").trim(),
    productName: (raw.productName || "").trim(),
    price: num(raw.price), commissionRate: num(raw.commissionRate),
    affiliateLink: (raw.affiliateLink || "").trim(),
    category: raw.category || "Lainnya", platform: raw.platform || "TikTok",
    audience: (raw.audience || "kamu").trim(),
    painPoint: (raw.painPoint || "masalah yang itu-itu lagi").trim(),
    benefit: (raw.benefit || "lebih praktis dipakai tiap hari").trim(),
    proof: (raw.proof || "demo langsung di depan kamera").trim(),
    tone: raw.tone || "santai", duration: num(raw.duration, 45),
  };
  if (!input.productName) throw new Error("Nama produk wajib diisi.");
  const p = input.productName;
  const priceText = input.price ? `, harganya ${formatRupiah(input.price)}` : "";
  const linkLine = input.affiliateLink ? input.affiliateLink : "[tempel link affiliate di sini]";

  const hooks = [
    `Stop scroll dulu — ${input.painPoint}? Ini yang aku pakai.`,
    `${input.audience} wajib lihat ini sebelum beli yang lain.`,
    `Aku kira gimmick, ternyata ${p} beneran kepakai.`,
    `3 detik pertama ini buktinya: ${input.proof}.`,
    `Kalau ${input.painPoint}, jangan buru-buru checkout sebelum lihat ini.`,
  ];
  const d = input.duration;
  const scenes = [
    `[0–3 dtk · HOOK] Tampilkan masalahnya langsung. Ucapkan: "${hooks[0]}"`,
    `[3–${Math.round(d * 0.3)} dtk · MASALAH] Ceritakan singkat: "${input.painPoint}, capek kan?" Tunjukkan kondisi sebelum pakai produk.`,
    `[${Math.round(d * 0.3)}–${Math.round(d * 0.65)} dtk · DEMO] ${input.proof}. Jelaskan manfaatnya: ${input.benefit}.`,
    `[${Math.round(d * 0.65)}–${Math.round(d * 0.85)} dtk · JUJUR] Sebut satu kekurangan kecil + untuk siapa produk ini cocok / tidak cocok.`,
    `[${Math.round(d * 0.85)}–${d} dtk · CTA] "Link-nya aku taruh di ${input.platform === "Facebook Reel" ? "produk yang tertaut / komentar tersemat" : "keranjang / komentar tersemat"}. Cek harga terakhirnya di sana ya${priceText}."`,
  ];
  const hashtags = [...new Set([...slugTags(p), ...slugTags(input.category),
    "#racunshopee", "#reviewjujur", "#affiliate"])].slice(0, 8).join(" ");
  const captions = {
    "Facebook Reel": `${hooks[1]}\n${p} — ${input.benefit}.\nProduknya tertaut di reel ini, cek di sana ya.\n${hashtags}`,
    "TikTok": `${hooks[2]} ${input.benefit}. Link di keranjang kuning / komentar tersemat 👇\n${hashtags}`,
    "YouTube Shorts": `${p}: ${input.benefit} #shorts\nLink produk: ${linkLine}\n${hashtags}`,
    "Instagram Reel": `${hooks[0]}\n${input.benefit}. Link di bio / story hari ini.\n${hashtags}`,
    "Threads": `Baru nyoba ${p}. Yang kerasa: ${input.benefit}. Kekurangannya aku tulis jujur di video. Link: ${linkLine}`,
  };
  const pinnedComment =
    `Yang nanya link ${p}, ini ya 👉 ${linkLine}\nHarga bisa berubah, cek harga terakhir + ongkir di halaman produk sebelum checkout.`;
  const thumbnail = `${p.toUpperCase().slice(0, 42)}\n${input.benefit.slice(0, 42)}`;
  const checklist = [
    "Cek kelayakan akun: program affiliate aktif DAN boleh menempelkan produk (bukan cuma berbagi link).",
    "Tes 1 produk di 1 konten baru lewat jalur yang sama sebelum batch.",
    "Produk yang ditempel sesuai isi video (yang ditunjukkan / dibahas).",
    "Facebook Reel baru: upload lewat Monetisasi → Kemitraan afiliasi, tempel produk saat upload.",
    "Pastikan permukaan link bisa diklik (kartu produk / komentar tersemat / bio), bukan cuma teks deskripsi.",
    "Label konten AI terpasang bila video dibuat/diubah dengan AI.",
    "Setelah tayang: buka postingan publik, pastikan kartu/link tampil, lalu cek dashboard komisi.",
    "Catat views, klik, order, komisi 24 jam & 7 hari untuk evaluasi hook berikutnya.",
  ];
  const aiPrompt =
    `Kamu copywriter affiliate Indonesia. Perbaiki paket konten berikut jadi lebih natural, ` +
    `tanpa klaim berlebihan / janji penghasilan, hook 3 detik pertama paling keras, ` +
    `satu kekurangan jujur, CTA jelas. Produk: ${p}. Target: ${input.audience}. ` +
    `Masalah: ${input.painPoint}. Manfaat: ${input.benefit}. Bukti/demo: ${input.proof}. ` +
    `Platform: ${input.platform}, durasi ${d} detik, gaya ${input.tone}. ` +
    `Output: 5 hook, script per adegan dengan timestamp, caption, komentar tersemat, teks thumbnail.`;

  return { input, hooks, scenes, captions, pinnedComment, thumbnail, hashtags,
           checklist, aiPrompt,
           // Skor dari bahan asli pengguna, bukan nilai default pengisi.
           score: readinessScore({ ...raw, productName: input.productName,
             price: input.price, commissionRate: input.commissionRate,
             affiliateLink: input.affiliateLink }),
           createdAt: new Date().toISOString() };
}

function campaignToText(c) {
  const cap = Object.entries(c.captions).map(([k, v]) => `--- Caption ${k} ---\n${v}`).join("\n\n");
  return [`AI AFFILIATE STUDIO — ${c.input.productName}`,
    `Workspace: ${c.input.workspace} · Platform utama: ${c.input.platform} · Skor kesiapan: ${c.score}/100`,
    `\n== 5 HOOK ==\n` + c.hooks.map((h, i) => `${i + 1}. ${h}`).join("\n"),
    `\n== SCRIPT ${c.input.duration} DETIK ==\n` + c.scenes.join("\n"),
    `\n== CAPTION PER PLATFORM ==\n` + cap,
    `\n== KOMENTAR TERSEMAT ==\n${c.pinnedComment}`,
    `\n== TEKS THUMBNAIL ==\n${c.thumbnail}`,
    `\n== CHECKLIST SEBELUM & SESUDAH POSTING ==\n` + c.checklist.map((x) => "☐ " + x).join("\n"),
  ].join("\n");
}

function campaignsToCsv(list) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [["workspace","produk","harga","komisi_persen","platform","link","skor","dibuat"]];
  for (const c of list) rows.push([c.input.workspace, c.input.productName, c.input.price,
    c.input.commissionRate, c.input.platform, c.input.affiliateLink, c.score, c.createdAt]);
  return rows.map((r) => r.map(esc).join(",")).join("\n");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { formatRupiah, estimateCommission, readinessScore,
                     generateCampaign, campaignToText, campaignsToCsv };
}

/* ---------------- UI (browser saja) ---------------- */
if (typeof document !== "undefined") {
  const $ = (s) => document.querySelector(s);
  const KEY = "ai-affiliate-studio:campaigns";
  let current = null;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const store = (list) => localStorage.setItem(KEY, JSON.stringify(list));
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2200); }
  async function copyText(text, msg = "Tersalin ✓") {
    try { await navigator.clipboard.writeText(text); }
    catch { const ta = document.createElement("textarea"); ta.value = text;
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    toast(msg);
  }
  function card(title, body) {
    return `<div class="card"><button class="btn copy" type="button" data-copy="${esc(body)}">Salin</button>` +
           `<h3>${esc(title)}</h3><pre>${esc(body)}</pre></div>`;
  }
  function render(c) {
    current = c;
    $("#emptyState").hidden = true; $("#result").hidden = false;
    const score = $("#scoreBox"); score.hidden = false;
    score.textContent = `Skor kesiapan ${c.score}/100`;
    $("#resultBody").innerHTML =
      card("5 hook (pilih 1 untuk 3 detik pertama)", c.hooks.map((h, i) => `${i + 1}. ${h}`).join("\n")) +
      card(`Script ${c.input.duration} detik`, c.scenes.join("\n")) +
      Object.entries(c.captions).map(([k, v]) => card("Caption " + k, v)).join("") +
      card("Komentar tersemat", c.pinnedComment) +
      card("Teks thumbnail", c.thumbnail) +
      card("Checklist posting & verifikasi", c.checklist.map((x) => "☐ " + x).join("\n"));
    document.querySelectorAll("[data-copy]").forEach((b) =>
      b.addEventListener("click", () => copyText(b.dataset.copy)));
    updateCalc();
  }
  function formData() { return Object.fromEntries(new FormData($("#campaignForm")).entries()); }
  function updateCalc() {
    const f = formData();
    const r = estimateCommission({ price: f.price, commissionRate: f.commissionRate,
      views: $("#views").value, ctr: $("#ctr").value, cvr: $("#cvr").value });
    $("#viewsOut").textContent = Number($("#views").value).toLocaleString("id-ID");
    $("#calcResult").innerHTML = num(f.price) && num(f.commissionRate)
      ? `Per order: <strong>${formatRupiah(r.perOrder)}</strong><br>` +
        `≈ ${Math.round(r.clicks).toLocaleString("id-ID")} klik → ${r.orders.toFixed(1)} order<br>` +
        `Estimasi total: <strong>${formatRupiah(r.total)}</strong>`
      : "Isi harga + komisi, estimasi muncul di sini.";
  }
  function renderLibrary() {
    const q = $("#searchLibrary").value.toLowerCase();
    const list = load().filter((c) =>
      (c.input.productName + " " + c.input.workspace).toLowerCase().includes(q));
    $("#libraryList").innerHTML = list.length ? list.map((c, i) =>
      `<div class="lib-item"><div><strong>${esc(c.input.productName)}</strong>` +
      `<small>${esc(c.input.workspace)} · ${esc(c.input.platform)} · skor ${c.score}/100 · ` +
      `${new Date(c.createdAt).toLocaleString("id-ID")}</small></div>` +
      `<div class="actions"><button class="btn" data-open="${i}">Buka</button>` +
      `<button class="btn ghost" data-del="${i}">Hapus</button></div></div>`).join("")
      : `<p class="hint">Library kosong. Buat paket lalu tekan “Simpan ke library”.</p>`;
    document.querySelectorAll("[data-open]").forEach((b) => b.onclick = () => {
      const c = list[Number(b.dataset.open)];
      for (const [k, v] of Object.entries(c.input)) {
        const el = document.querySelector(`[name="${k}"]`); if (el) el.value = v;
      }
      render(c); window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => {
      const all = load(); const target = list[Number(b.dataset.del)];
      store(all.filter((c) => c.createdAt !== target.createdAt)); renderLibrary(); toast("Dihapus");
    });
  }
  function download(name, text, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
    URL.revokeObjectURL(a.href);
  }

  $("#campaignForm").addEventListener("submit", (e) => {
    e.preventDefault();
    try { render(generateCampaign(formData())); toast("Paket konten jadi ✓"); }
    catch (err) { toast(err.message); }
  });
  $("#campaignForm").addEventListener("input", updateCalc);
  ["views", "ctr", "cvr"].forEach((id) => $("#" + id).addEventListener("input", updateCalc));
  $("#sampleBtn").onclick = () => {
    const sample = { workspace: "Channel utama", productName: "Lampu LED sensor gerak USB",
      price: 49900, commissionRate: 10, affiliateLink: "https://contoh.link/produk",
      category: "Rumah & dapur", platform: "Facebook Reel", audience: "anak kos & pekerja shift malam",
      painPoint: "bangun malam gelap dan takut kesandung", benefit: "nyala otomatis saat ada gerakan, tanpa kabel, bisa dicas USB",
      proof: "demo jalan lewat di gelap, lampu langsung nyala", tone: "santai", duration: 45 };
    for (const [k, v] of Object.entries(sample)) {
      const el = document.querySelector(`[name="${k}"]`); if (el) el.value = v;
    }
    render(generateCampaign(sample)); toast("Contoh dimuat ✓");
  };
  $("#copyAllBtn").onclick = () => current && copyText(campaignToText(current), "Semua tersalin ✓");
  $("#promptBtn").onclick = () => current && copyText(current.aiPrompt, "Prompt AI tersalin ✓");
  $("#saveBtn").onclick = () => { if (!current) return;
    const list = load(); list.unshift(current); store(list); renderLibrary(); toast("Tersimpan di library ✓"); };
  $("#searchLibrary").addEventListener("input", renderLibrary);
  $("#exportJsonBtn").onclick = () => download("ai-affiliate-studio.json",
    JSON.stringify(load(), null, 2), "application/json");
  $("#exportCsvBtn").onclick = () => download("ai-affiliate-studio.csv",
    campaignsToCsv(load()), "text/csv");
  updateCalc(); renderLibrary();
}
