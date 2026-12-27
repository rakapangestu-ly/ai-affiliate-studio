"use strict";
/* AI Affiliate Studio v2 — Product Hunter, analisis, ide konten, database.
   Jalan 100% lokal di browser. Katalog bawaan = data contoh, bukan data live marketplace. */

function num(v, fallback = 0) {
  const n = Number(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : fallback;
}
function formatRupiah(v) { return "Rp" + Math.round(num(v)).toLocaleString("id-ID"); }
function formatSold(v) {
  const n = num(v);
  return n >= 1000 ? (n / 1000).toFixed(1).replace(".", ",") + "RB" : String(n);
}
function slugTags(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
    .filter((w) => w.length > 2).slice(0, 4).map((w) => "#" + w);
}

/* Katalog contoh (bukan data live). Pengguna menambah produk aslinya sendiri. */
const SAMPLE_PRODUCTS = [
  { id: "blender", name: "Portable Blender Mini 6 Blade", category: "Peralatan Dapur", emoji: "🥤", hue: "#ffe4e6",
    priceMin: 89000, priceMax: 129000, commission: 12, rating: 4.8, sold: 12500, competition: "sedang",
    audience: "anak kos & pekerja kantoran", painPoint: "pengen smoothie sehat tapi blender besar ribet dicuci",
    benefit: "blend langsung di botolnya, bisa dicas USB, gampang dibawa", proof: "demo blend stroberi + susu dalam 30 detik" },
  { id: "lampu", name: "Lampu Meja LED Sentuh", category: "Rumah & Dapur", emoji: "💡", hue: "#fef3c7",
    priceMin: 59000, priceMax: 89000, commission: 15, rating: 4.7, sold: 8300, competition: "rendah",
    audience: "pelajar & pekerja WFH", painPoint: "mata cepat capek belajar malam karena lampu kamar terlalu redup",
    benefit: "3 tingkat cahaya, cukup disentuh, leher lampu fleksibel", proof: "demo sentuh ganti tingkat cahaya di ruangan gelap" },
  { id: "tws", name: "TWS Earphone Bluetooth 5.3", category: "Gadget", emoji: "🎧", hue: "#e0e7ff",
    priceMin: 99000, priceMax: 159000, commission: 10, rating: 4.6, sold: 20100, competition: "tinggi",
    audience: "commuter & penikmat musik", painPoint: "kabel earphone kusut dan gampang putus",
    benefit: "tanpa kabel, casing pengisi, pairing cepat", proof: "demo pairing + tes bass lagu favorit" },
  { id: "humidifier", name: "Humidifier Mini Aroma Therapy", category: "Rumah & Dapur", emoji: "🌫️", hue: "#e0f2fe",
    priceMin: 69000, priceMax: 99000, commission: 14, rating: 4.7, sold: 14700, competition: "sedang",
    audience: "pekerja ruangan ber-AC", painPoint: "udara AC bikin kulit dan tenggorokan kering",
    benefit: "kabut halus + lampu tidur, ukuran mini di meja", proof: "demo kabut menyala di meja kerja" },
  { id: "sensor", name: "Lampu LED Sensor Gerak USB", category: "Rumah & Dapur", emoji: "🔦", hue: "#fef9c3",
    priceMin: 39900, priceMax: 59900, commission: 18, rating: 4.8, sold: 9800, competition: "rendah",
    audience: "anak kos & pekerja shift malam", painPoint: "bangun malam gelap dan takut kesandung",
    benefit: "nyala otomatis saat ada gerakan, tanpa kabel, bisa dicas USB", proof: "demo jalan lewat di gelap, lampu langsung nyala" },
  { id: "serum", name: "Serum Wajah Vitamin C 20ml", category: "Kecantikan", emoji: "✨", hue: "#fce7f3",
    priceMin: 79000, priceMax: 119000, commission: 20, rating: 4.6, sold: 18400, competition: "tinggi",
    audience: "perempuan 20–35 tahun", painPoint: "wajah kusam dan bekas jerawat susah hilang",
    benefit: "tekstur ringan, dipakai pagi sebelum sunscreen", proof: "tunjukkan tekstur + cara pakai 3 tetes (tanpa klaim hasil instan)" },
  { id: "organizer", name: "Organizer Kabel & Charger Travel", category: "Gadget", emoji: "🧳", hue: "#dcfce7",
    priceMin: 45000, priceMax: 75000, commission: 16, rating: 4.7, sold: 6200, competition: "rendah",
    audience: "sering bepergian & WFA", painPoint: "kabel dan charger berantakan di tas",
    benefit: "semua kabel rapi dalam satu pouch kecil", proof: "demo isi 5 kabel lalu tutup, tas langsung rapi" },
  { id: "botol", name: "Botol Minum Motivasi 2 Liter", category: "Kesehatan", emoji: "💧", hue: "#cffafe",
    priceMin: 55000, priceMax: 85000, commission: 11, rating: 4.5, sold: 11300, competition: "sedang",
    audience: "yang susah minum air cukup", painPoint: "sering lupa minum sampai pusing",
    benefit: "penanda jam minum + sedotan, sekali isi untuk seharian", proof: "tunjukkan penanda jam dan bawa seharian" },
  { id: "rak", name: "Rak Sepatu Lipat 5 Susun", category: "Rumah & Dapur", emoji: "👟", hue: "#ffedd5",
    priceMin: 119000, priceMax: 169000, commission: 9, rating: 4.6, sold: 5400, competition: "sedang",
    audience: "penghuni kos & kontrakan kecil", painPoint: "sepatu berserakan di depan pintu",
    benefit: "dilipat saat tidak dipakai, muat 10 pasang", proof: "demo rakit tanpa alat dalam 1 menit" },
  { id: "sikat", name: "Sikat Elektrik Pembersih Dapur", category: "Peralatan Dapur", emoji: "🧽", hue: "#dbeafe",
    priceMin: 129000, priceMax: 189000, commission: 13, rating: 4.5, sold: 7900, competition: "sedang",
    audience: "ibu rumah tangga & anak kos", painPoint: "kerak kompor dan wastafel susah dibersihkan manual",
    benefit: "kepala sikat berputar, 3 kepala untuk permukaan berbeda", proof: "demo bersihkan kerak kompor sebelum–sesudah" },
  { id: "tas", name: "Tas Selempang Anti Air Pria/Wanita", category: "Fashion", emoji: "👜", hue: "#ede9fe",
    priceMin: 85000, priceMax: 135000, commission: 14, rating: 4.7, sold: 9200, competition: "tinggi",
    audience: "pengendara motor & commuter", painPoint: "barang basah kehujanan di jalan",
    benefit: "bahan anti air, banyak kantong, tali bisa diatur", proof: "demo siram air, isi tetap kering" },
  { id: "mainan", name: "Mainan Edukasi Montessori Kayu", category: "Anak & Bayi", emoji: "🧩", hue: "#fef3c7",
    priceMin: 65000, priceMax: 99000, commission: 15, rating: 4.9, sold: 4800, competition: "rendah",
    audience: "orang tua anak 2–5 tahun", painPoint: "anak kecanduan layar, susah diajak main edukatif",
    benefit: "melatih motorik dan mengenal bentuk/warna tanpa layar", proof: "demo anak menyusun bentuk (dengan izin orang tua)" },
];

/** Skor peluang 0–100 dari rating, penjualan, komisi, harga, persaingan. */
function analysisScore(p) {
  const ratingPart = Math.min(num(p.rating) / 5, 1) * 30;
  const soldPart = Math.min(num(p.sold) / 15000, 1) * 25;
  const commissionPart = Math.min(num(p.commission) / 15, 1) * 25;
  const mid = (num(p.priceMin) + num(p.priceMax || p.priceMin)) / 2;
  const pricePart = mid >= 40000 && mid <= 200000 ? 10 : mid > 0 ? 5 : 0;
  const compPart = { rendah: 10, sedang: 6, tinggi: 2 }[p.competition] ?? 5;
  const score = Math.round(ratingPart + soldPart + commissionPart + pricePart + compPart);
  const label = score >= 80 ? "Peluang Tinggi" : score >= 65 ? "Peluang Baik"
    : score >= 50 ? "Peluang Sedang" : "Peluang Rendah";
  const reasons = [];
  if (num(p.sold) >= 10000) reasons.push("Permintaan pasar tinggi (terjual banyak)");
  else if (num(p.sold) >= 5000) reasons.push("Permintaan pasar cukup terbukti");
  else reasons.push("Penjualan masih kecil, perlu konten pembeda");
  if (num(p.commission) >= 12) reasons.push("Komisi menarik (" + p.commission + "%)");
  else reasons.push("Komisi tipis (" + p.commission + "%), kejar volume");
  if (num(p.rating) >= 4.7) reasons.push("Rating pembeli sangat baik (" + p.rating + ")");
  else if (num(p.rating) >= 4.5) reasons.push("Rating pembeli baik (" + p.rating + ")");
  else reasons.push("Rating perlu dicek, baca ulasan negatif dulu");
  reasons.push(p.competition === "rendah" ? "Persaingan masih rendah"
    : p.competition === "tinggi" ? "Persaingan tinggi, hook harus beda" : "Persaingan masih wajar");
  return { score, label, reasons };
}

function filterProducts(products, { query = "", category = "Semua", minCommission = 0,
                                   maxPrice = 0, sort = "score" } = {}) {
  const q = query.trim().toLowerCase();
  const list = products.filter((p) =>
    (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) &&
    (category === "Semua" || p.category === category) &&
    num(p.commission) >= num(minCommission) &&
    (!num(maxPrice) || num(p.priceMin) <= num(maxPrice)));
  const key = { commission: (p) => -num(p.commission), price: (p) => num(p.priceMin),
    sold: (p) => -num(p.sold), score: (p) => -analysisScore(p).score }[sort] || (() => 0);
  return list.sort((a, b) => key(a) - key(b));
}

function contentIdeas(p) {
  return [
    { type: "Video", title: `Unboxing & Review ${p.name}`, duration: "30–60 dtk", emoji: "📦",
      angle: `Buka paket di kamera, tunjukkan ${p.proof}, tutup dengan kekurangan jujur.` },
    { type: "Video", title: `Masalah ${p.audience} yang Sering Diabaikan`, duration: "30–45 dtk", emoji: "🎯",
      angle: `Hook dari masalah: ${p.painPoint}. Baru masukkan produk sebagai solusi.` },
    { type: "Video", title: `${p.name} vs Cara Lama`, duration: "45–60 dtk", emoji: "⚖️",
      angle: "Perbandingan berdampingan: cara lama yang ribet vs produk ini, timer di layar." },
    { type: "Foto", title: `Carousel: 5 Alasan Pakai ${p.name}`, duration: "5 slide", emoji: "🖼️",
      angle: `Slide 1 hook masalah, slide 2–4 manfaat (${p.benefit}), slide 5 CTA + link.` },
    { type: "Foto", title: "Foto Before–After yang Jujur", duration: "2 foto", emoji: "📸",
      angle: "Kondisi sebelum dan sesudah pakai, tanpa filter berlebihan, tulis kekurangannya." },
    { type: "Live", title: `Live Demo + Tanya Jawab ${p.name}`, duration: "15–30 mnt", emoji: "🔴",
      angle: "Demo langsung, jawab pertanyaan harga/ongkir/garansi, sematkan produk selama live." },
  ];
}

function estimateCommission({ price, commissionRate, views, ctr, cvr }) {
  const clicks = num(views) * num(ctr) / 100;
  const orders = clicks * num(cvr) / 100;
  const perOrder = num(price) * num(commissionRate) / 100;
  return { clicks, orders, perOrder, total: orders * perOrder };
}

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
  const linkLine = input.affiliateLink || "[tempel link affiliate di sini]";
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
    `[3–${Math.round(d * 0.3)} dtk · MASALAH] Ceritakan singkat: "${input.painPoint}, capek kan?"`,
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
  const pinnedComment = `Yang nanya link ${p}, ini ya 👉 ${linkLine}\nHarga bisa berubah, cek harga terakhir + ongkir di halaman produk sebelum checkout.`;
  const thumbnail = `${p.toUpperCase().slice(0, 42)}\n${input.benefit.slice(0, 42)}`;
  const checklist = [
    "Cek kelayakan akun: program affiliate aktif DAN boleh menempelkan produk (bukan cuma berbagi link).",
    "Tes 1 produk di 1 konten baru lewat jalur yang sama sebelum batch.",
    "Produk yang ditempel sesuai isi video (yang ditunjukkan / dibahas).",
    "Facebook Reel baru: upload lewat Monetisasi → Kemitraan afiliasi, tempel produk saat upload.",
    "Pastikan permukaan link bisa diklik (kartu produk / komentar tersemat / bio).",
    "Label konten AI terpasang bila video dibuat/diubah dengan AI.",
    "Setelah tayang: buka postingan publik, pastikan kartu/link tampil, lalu cek dashboard komisi.",
    "Catat views, klik, order, komisi 24 jam & 7 hari untuk evaluasi hook berikutnya.",
  ];
  const aiPrompt = `Kamu copywriter affiliate Indonesia. Perbaiki paket konten berikut jadi lebih natural, ` +
    `tanpa klaim berlebihan / janji penghasilan, hook 3 detik pertama paling keras, satu kekurangan jujur, CTA jelas. ` +
    `Produk: ${p}. Target: ${input.audience}. Masalah: ${input.painPoint}. Manfaat: ${input.benefit}. ` +
    `Bukti/demo: ${input.proof}. Platform: ${input.platform}, durasi ${d} detik, gaya ${input.tone}. ` +
    `Output: 5 hook, script per adegan dengan timestamp, caption, komentar tersemat, teks thumbnail.`;
  return { input, hooks, scenes, captions, pinnedComment, thumbnail, hashtags, checklist, aiPrompt,
    score: readinessScore({ ...raw, productName: input.productName, price: input.price,
      commissionRate: input.commissionRate, affiliateLink: input.affiliateLink }),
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
    `\n== CHECKLIST ==\n` + c.checklist.map((x) => "☐ " + x).join("\n")].join("\n");
}


/** Deteksi platform + tebak nama produk dari link yang ditempel pengguna. */
function parseAffiliateLink(raw) {
  const url = String(raw || "").trim();
  let host = "", path = "";
  try { const u = new URL(url); host = u.hostname.toLowerCase(); path = decodeURIComponent(u.pathname); }
  catch { return { platform: "Tidak dikenal", nameGuess: "", url }; }
  let platform = "Lainnya";
  if (host.includes("shopee")) platform = "Shopee Affiliate";
  else if (host.includes("tiktok")) platform = "TikTok Shop";
  else if (host.includes("facebook") || host.includes("fb.")) platform = "Facebook";
  else if (host.includes("tokopedia")) platform = "Tokopedia";
  const slug = path.split("/").filter(Boolean)
    .find((seg) => seg.includes("-") && !/^\d+$/.test(seg)) || "";
  const nameGuess = slug.replace(/-i\.\d+\.\d+.*$/, "").replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase()).trim();
  return { platform, nameGuess, url };
}

const PLATFORMS = [
  { id: "shopee", name: "Shopee Affiliate", emoji: "🟠",
    dashboard: "https://affiliate.shopee.co.id/offer/product_offer",
    dashboardLabel: "Buka katalog Shopee Affiliate",
    steps: ["Login di dashboard Shopee Affiliate dengan akunmu",
      "Pilih produk di katalog, cek komisi + rating + terjualnya",
      "Buat Link Khusus (Penawaran > Link Khusus) dari link produknya",
      "Tempel link khusus itu di Database aplikasi ini",
      "Posting kontennya, link di komentar tersemat / kartu produk"] },
  { id: "tiktok", name: "TikTok Shop", emoji: "🎵",
    dashboard: "https://www.tiktok.com/",
    dashboardLabel: "Buka TikTok (lanjut di aplikasi HP)",
    steps: ["Di aplikasi TikTok: Profil > TikTok Studio > Monetisasi > TikTok Shop untuk Kreator",
      "Kreator Afiliasi butuh 600+ pengikut & 18+; di bawah itu Link-Share Only",
      "Selesaikan verifikasi identitas bila diminta platform",
      "Pusat Afiliasi > pilih produk > tambah ke etalase",
      "Tempel link produknya di Database aplikasi ini; keranjang kuning ditempel saat upload dari HP"] },
  { id: "facebook", name: "Facebook Kemitraan Afiliasi", emoji: "🔵",
    dashboard: "https://www.facebook.com/professional_dashboard/monetization/affiliate_partnerships/",
    dashboardLabel: "Buka Kemitraan Afiliasi Facebook",
    steps: ["Pastikan Page memenuhi syarat monetisasi + kemitraan afiliasi aktif",
      "Hubungkan Shopee di menu Kemitraan afiliasi Dasbor Kreator",
      "Buat Reel baru lewat Monetisasi > Kemitraan afiliasi, tempel produk saat upload",
      "Produk harus sesuai isi reel; reel lama tidak bisa ditempeli kartu produk",
      "Setelah tayang, verifikasi kartu produk tampil + cek dashboard komisi"] },
];


/** Satu klik buat link: salin URL produk + buka halaman Link Khusus Shopee.
    Generate final tetap di Shopee karena wajib login akun affiliate pemilik. */
function oneClickLink(productUrl) {
  return { copyText: String(productUrl || "").trim(),
           openUrl: "https://affiliate.shopee.co.id/offer/custom_link" };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { SAMPLE_PRODUCTS, formatRupiah, formatSold, analysisScore, filterProducts,
    contentIdeas, estimateCommission, readinessScore, generateCampaign, campaignToText,
    parseAffiliateLink, PLATFORMS, oneClickLink };
}

/* ---------------- UI ---------------- */
if (typeof document !== "undefined") {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const store = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const K = { saved: "aas:saved", fav: "aas:fav", custom: "aas:custom",
              campaigns: "aas:campaigns", settings: "aas:settings", connections: "aas:connections" };
  let view = "home", selected = SAMPLE_PRODUCTS[0], ideaType = "Video", dbTab = "Semua";
  let hunter = { query: "", category: "Semua", minCommission: 0, maxPrice: 0, sort: "score" };
  let campaignPrefill = {}, currentCampaign = null;

  const allProducts = () => [...load(K.custom, []), ...SAMPLE_PRODUCTS];
  const isSaved = (id) => load(K.saved, []).includes(id);
  const isFav = (id) => load(K.fav, []).includes(id);
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2400); }
  async function copyText(text, msg = "Tersalin ✓") {
    try { await navigator.clipboard.writeText(text); }
    catch { const ta = document.createElement("textarea"); ta.value = text;
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    toast(msg);
  }
  function priceRange(p) { return p.priceMax && p.priceMax !== p.priceMin
    ? `${formatRupiah(p.priceMin)} – ${formatRupiah(p.priceMax)}` : formatRupiah(p.priceMin); }
  function productCard(p) {
    const a = analysisScore(p);
    return `<button class="product" data-product="${esc(p.id)}" type="button">
      <span class="thumb" style="background:${esc(p.hue || "#e0f2fe")}">${esc(p.emoji || "🛍️")}</span>
      <span><h3>${esc(p.name)}</h3>
      <span class="meta">⭐ ${p.rating} | ${formatSold(p.sold)} terjual · Skor ${a.score}%</span><br>
      <span class="commission">Komisi: ${p.commission}%</span><br>
      <span class="price">${priceRange(p)}</span></span></button>`;
  }
  function bindProducts(root = document) {
    $$("[data-product]", root).forEach((b) => b.onclick = () => {
      selected = allProducts().find((p) => p.id === b.dataset.product) || selected;
      view = "detail"; render();
    });
  }

  function viewHome() {
    const saved = load(K.saved, []).length, campaigns = load(K.campaigns, []).length;
    return `<section class="hero"><h1>Selamat datang 👋</h1>
      <p>Mulai perjalanan affiliate kamu bersama AI Affiliate Studio. Temukan produk, cek peluangnya, buat kontennya.</p>
      <button class="btn primary big" data-go="hunter" type="button">🔍 Mulai Product Hunter →</button>
      <span class="bag" aria-hidden="true">🛍️</span></section>
      <div class="menu-grid">
        <button class="menu-card" data-go="hunter" type="button"><span class="icon">🔍</span><strong>Product Hunter</strong><small>Cari produk terbaik</small></button>
        <button class="menu-card" data-go="analysis" type="button"><span class="icon">📊</span><strong>Analisis Produk</strong><small>Cek peluang &amp; risiko</small></button>
        <button class="menu-card" data-go="content" type="button"><span class="icon">💡</span><strong>Ide Konten</strong><small>Dapatkan ide konten menarik</small></button>
        <button class="menu-card" data-go="connections" type="button"><span class="icon">🔗</span><strong>Pusat Koneksi</strong><small>Shopee · TikTok · Facebook</small></button>
        <button class="menu-card" data-go="database" type="button"><span class="icon">🗄️</span><strong>Database</strong><small>Kelola data produkmu (${saved} tersimpan)</small></button>
      </div>
      <div class="banner"><div><strong>🚀 Mulai lebih mudah!</strong><br>
        <span class="meta">Dengan AI, semua lebih terarah. ${campaigns} campaign sudah kamu buat.</span></div>
        <button class="btn primary" data-go="content" type="button">Buat konten →</button></div>`;
  }

  function viewHunter() {
    const cats = ["Semua", ...new Set(allProducts().map((p) => p.category))];
    const results = filterProducts(allProducts(), hunter);
    return `<h2 class="page">Temukan produk affiliate terbaik!</h2>
      <p class="sub">Cari berdasarkan kata kunci, kategori, atau filter lainnya. Katalog bawaan adalah data contoh — tambahkan produk aslimu di Database.</p>
      <div class="panel"><div class="filters">
        <label>Cari produk<input id="hQuery" placeholder="Cari produk…" value="${esc(hunter.query)}"></label>
        <label>Kategori<select id="hCategory">${cats.map((c) =>
          `<option ${c === hunter.category ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
        <label>Komisi minimum<select id="hCommission">
          ${[0, 10, 12, 15].map((v) => `<option value="${v}" ${v === hunter.minCommission ? "selected" : ""}>${v ? "≥ " + v + "%" : "Semua"}</option>`).join("")}</select></label>
        <label>Harga maksimum<select id="hPrice">
          ${[[0, "Semua"], [75000, "≤ Rp75rb"], [100000, "≤ Rp100rb"], [150000, "≤ Rp150rb"]]
            .map(([v, t]) => `<option value="${v}" ${v === hunter.maxPrice ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      </div>
      <p class="meta" style="margin:14px 0 0">Urutkan berdasarkan:</p>
      <div class="chips">${[["score", "Skor Peluang"], ["commission", "Komisi"], ["price", "Harga"], ["sold", "Terjual"]]
        .map(([v, t]) => `<button class="chip ${hunter.sort === v ? "active" : ""}" data-sort="${v}" type="button">${t}</button>`).join("")}</div>
      </div>
      <div class="found">📊 Ditemukan ${results.length} produk</div>
      <div class="product-list">${results.map(productCard).join("") ||
        `<p class="sub">Tidak ada produk yang cocok. Longgarkan filternya ya.</p>`}</div>`;
  }

  function viewDetail() {
    const p = selected, a = analysisScore(p);
    const perOrder = Math.round(p.priceMin * p.commission / 100);
    return `<button class="btn ghost" data-go="hunter" type="button">← Kembali</button>
      <div class="detail-hero" style="background:${esc(p.hue || "#e0f2fe")};margin-top:14px">${esc(p.emoji || "🛍️")}</div>
      <h2 class="page">${esc(p.name)}</h2>
      <p class="sub">⭐ ${p.rating} (${formatSold(p.sold)} terjual) · Skor peluang ${a.score}% — ${a.label}</p>
      <p class="price" style="font-size:24px">${priceRange(p)}</p>
      <div class="panel"><strong>🪙 Komisi Affiliate ${p.commission}%</strong>
        <span class="meta"> ≈ ${formatRupiah(perOrder)} per penjualan (dari harga terendah)</span></div>
      <div class="panel"><h3>Informasi Produk</h3><ul class="check">
        <li>Kategori: ${esc(p.category)}</li><li>Harga: ${priceRange(p)}</li>
        <li>Target: ${esc(p.audience)}</li><li>Manfaat: ${esc(p.benefit)}</li>
        <li>Persaingan: ${esc(p.competition)}</li></ul></div>
      <div class="actions">
        <button class="btn primary big" id="oneClick" type="button">🔗 Buat Link Affiliate (1 klik)</button>
        <button class="btn" id="saveProduct" type="button">${isSaved(p.id) ? "✓ Tersimpan di Database" : "🔖 Simpan ke Database"}</button>
        <button class="btn" id="favProduct" type="button">${isFav(p.id) ? "⭐ Favorit" : "☆ Jadikan Favorit"}</button>
        <button class="btn" data-go="analysis" type="button">📊 Analisis</button>
        <button class="btn" id="makeContent" type="button">💡 Buat Konten</button>
      </div>`;
  }

  function viewAnalysis() {
    const p = selected, a = analysisScore(p);
    return `<h2 class="page">Analisis Produk</h2>
      <p class="sub">Pilih produk dari Product Hunter, skor peluangnya dihitung dari rating, penjualan, komisi, harga, dan persaingan.</p>
      <div class="panel"><div class="score-wrap">
        <div class="ring" style="--p:${a.score}"><div><span><strong>${a.score}%</strong><small>Skor Peluang</small></span></div></div>
        <div><h3 style="margin:0 0 6px">${esc(p.emoji)} ${esc(p.name)}</h3>
        <span class="commission">${a.label}</span>
        <ul class="check">${a.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>
      </div></div>
      <div class="stat-row">
        <div class="stat"><strong>⭐ ${p.rating}</strong><small>Rating</small></div>
        <div class="stat"><strong>${formatSold(p.sold)}</strong><small>Terjual</small></div>
        <div class="stat"><strong>${p.commission}%</strong><small>Komisi</small></div>
        <div class="stat"><strong>${formatRupiah(Math.round(p.priceMin * p.commission / 100))}</strong><small>Komisi / order</small></div>
      </div>
      <div class="panel"><h3>Kalkulator estimasi komisi</h3>
        <div class="form-grid">
          <label>Views<input id="cViews" type="number" value="10000" min="0"></label>
          <label>Klik produk (CTR %)<input id="cCtr" type="number" value="2" min="0" step="0.1"></label>
          <label>Klik jadi beli (CVR %)<input id="cCvr" type="number" value="5" min="0" step="0.1"></label>
          <div class="card" id="cResult" style="margin:0"></div>
        </div><p class="meta">Estimasi kasar untuk membandingkan produk — bukan janji penghasilan.</p></div>
      <div class="actions"><button class="btn primary big" data-go="content" type="button">Lihat Rekomendasi Konten →</button>
      <button class="btn" data-go="hunter" type="button">Ganti Produk</button></div>`;
  }

  function ideaCards() {
    return contentIdeas(selected).filter((i) => i.type === ideaType).map((i) =>
      `<button class="idea" data-idea="${esc(i.title)}" type="button">
        <span class="thumb" style="background:${esc(selected.hue || "#e0f2fe")}">${i.emoji}</span>
        <span><strong>${esc(i.title)}</strong><br><span class="meta">Durasi: ${i.duration}<br>${esc(i.angle)}</span></span></button>`).join("");
  }

  function viewContent() {
    const s = load(K.settings, {});
    const f = { workspace: s.workspace || "", platform: s.platform || "TikTok", ...campaignPrefill };
    return `<h2 class="page">Ide Konten 💡</h2>
      <p class="sub">Ide konten kreatif untuk <strong>${esc(selected.name)}</strong>. Klik ide untuk mengisi generator, atau isi produkmu sendiri.</p>
      <div class="chips">${["Video", "Foto", "Live"].map((t) =>
        `<button class="chip ${ideaType === t ? "active" : ""}" data-idea-type="${t}" type="button">${t}</button>`).join("")}</div>
      <div id="ideaList">${ideaCards()}</div>
      <div class="banner" style="margin:16px 0"><span>💡 <strong>Tips:</strong> Gunakan cerita pengalaman pribadi untuk meningkatkan daya tarik.</span></div>
      <div class="panel"><h3>Generator paket konten</h3>
      <form id="campaignForm"><div class="form-grid">
        <label>Workspace / channel<input name="workspace" value="${esc(f.workspace)}" placeholder="mis. Channel utama"></label>
        <label>Nama produk *<input name="productName" required value="${esc(f.productName || "")}"></label>
        <label>Harga (Rp)<input name="price" type="number" min="0" value="${esc(f.price || "")}"></label>
        <label>Komisi (%)<input name="commissionRate" type="number" min="0" max="100" step="0.1" value="${esc(f.commissionRate || "")}"></label>
        <label class="full">Link affiliate<input name="affiliateLink" type="url" placeholder="https://…" value="${esc(f.affiliateLink || "")}"></label>
        <label>Platform utama<select name="platform">${["Facebook Reel", "TikTok", "YouTube Shorts", "Instagram Reel", "Threads"]
          .map((x) => `<option ${x === f.platform ? "selected" : ""}>${x}</option>`).join("")}</select></label>
        <label>Durasi<select name="duration">${[30, 45, 60].map((x) =>
          `<option value="${x}" ${x === 45 ? "selected" : ""}>${x} detik</option>`).join("")}</select></label>
        <label>Target penonton<input name="audience" value="${esc(f.audience || "")}"></label>
        <label>Masalah yang dirasakan<input name="painPoint" value="${esc(f.painPoint || "")}"></label>
        <label>Manfaat utama<input name="benefit" value="${esc(f.benefit || "")}"></label>
        <label>Bukti / demo<input name="proof" value="${esc(f.proof || "")}"></label>
        <input type="hidden" name="category" value="${esc(f.category || "Lainnya")}">
        <input type="hidden" name="tone" value="santai">
      </div>
      <div class="actions"><button class="btn primary big" type="submit">Buat paket konten</button></div></form>
      <div id="campaignResult"></div></div>`;
  }

  function viewDatabase() {
    const savedIds = load(K.saved, []), favIds = load(K.fav, []);
    let list = allProducts();
    if (dbTab === "Tersimpan") list = list.filter((p) => savedIds.includes(p.id));
    if (dbTab === "Favorit") list = list.filter((p) => favIds.includes(p.id));
    if (dbTab === "Analisis") list = [...list].sort((a, b) => analysisScore(b).score - analysisScore(a).score);
    const campaigns = load(K.campaigns, []);
    return `<h2 class="page">Database</h2>
      <div class="stat-row">
        <div class="stat"><strong>${savedIds.length}</strong><small>Produk tersimpan</small></div>
        <div class="stat"><strong>${favIds.length}</strong><small>Favorit</small></div>
        <div class="stat"><strong>${campaigns.length}</strong><small>Campaign dibuat</small></div>
        <div class="stat"><strong>${allProducts().length}</strong><small>Total katalog</small></div>
      </div>
      <div class="chips">${["Semua", "Tersimpan", "Favorit", "Analisis"].map((t) =>
        `<button class="chip ${dbTab === t ? "active" : ""}" data-db-tab="${t}" type="button">${t}</button>`).join("")}</div>
      <div class="product-list">${list.map(productCard).join("") ||
        `<p class="sub">Belum ada di tab ini. Simpan produk dari Product Hunter ya.</p>`}</div>
      <div class="panel"><h3>➕ Tambah produk aslimu</h3>
      <form id="addProduct"><div class="form-grid">
        <label>Nama produk *<input name="name" required value="${esc((JSON.parse(sessionStorage.getItem('aas:paste') || '{}')).nameGuess || '')}"></label>
        <label>Kategori<input name="category" placeholder="mis. Peralatan Dapur"></label>
        <label>Harga (Rp)<input name="price" type="number" min="0" required></label>
        <label>Komisi (%)<input name="commission" type="number" min="0" max="100" step="0.1" required></label>
        <label>Rating (0–5)<input name="rating" type="number" min="0" max="5" step="0.1" value="4.7"></label>
        <label>Terjual<input name="sold" type="number" min="0" value="1000"></label>
        <label class="full">Link affiliate<input name="affiliateLink" type="url" placeholder="https://…" value="${esc((JSON.parse(sessionStorage.getItem('aas:paste') || '{}')).url || '')}"></label>
      </div><div class="actions"><button class="btn primary" type="submit">Simpan produk</button>
      <button class="btn" id="exportBtn" type="button">Export JSON</button></div></form></div>
      ${campaigns.length ? `<div class="panel"><h3>Campaign terakhir</h3>${campaigns.slice(0, 5).map((c) =>
        `<p class="meta"><strong>${esc(c.input.productName)}</strong> · ${esc(c.input.platform)} · skor ${c.score}/100 · ${new Date(c.createdAt).toLocaleString("id-ID")}</p>`).join("")}</div>` : ""}`;
  }

  function viewSettings() {
    const s = load(K.settings, {});
    return `<h2 class="page">Pengaturan</h2>
      <div class="panel"><div class="score-wrap"><span class="logo">A</span>
        <div><strong style="font-size:19px">AI Affiliate Studio</strong><br>
        <span class="meta">Versi 2.2.0 · gratis · data tersimpan di browser ini</span></div></div></div>
      <div class="panel"><h3>Preferensi</h3><form id="settingsForm"><div class="form-grid">
        <label>Workspace / channel utama<input name="workspace" value="${esc(s.workspace || "")}" placeholder="mis. Channel utama"></label>
        <label>Platform utama<select name="platform">${["Facebook Reel", "TikTok", "YouTube Shorts", "Instagram Reel", "Threads"]
          .map((x) => `<option ${x === (s.platform || "TikTok") ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      </div><div class="actions"><button class="btn primary" type="submit">Simpan preferensi</button></div></form></div>
      <div class="settings-list">
        <button class="setting" id="exportBtn2" type="button"><span>⬇️ <strong>Export database (JSON)</strong><small>Backup produk, favorit, dan campaign</small></span><span>›</span></button>
        <label class="setting"><span>⬆️ <strong>Import database (JSON)</strong><small>Pulihkan dari file backup</small></span>
          <input id="importFile" type="file" accept="application/json" style="width:auto"></label>
        <button class="setting" id="shareBtn" type="button"><span>🔗 <strong>Bagikan aplikasi</strong><small>Salin link AI Affiliate Studio</small></span><span>›</span></button>
        <button class="setting" id="helpBtn" type="button"><span>❓ <strong>Bantuan &amp; panduan</strong><small>Checklist affiliate sebelum posting</small></span><span>›</span></button>
        <button class="setting" id="resetBtn" type="button"><span>🗑️ <strong>Hapus semua data lokal</strong><small>Produk tersimpan, favorit, campaign, preferensi</small></span><span>›</span></button>
      </div>
      <div id="helpBox"></div>`;
  }


  function viewConnections() {
    const conns = load(K.connections, {});
    return `<h2 class="page">Pusat Koneksi 🔗</h2>
      <p class="sub">Sambungkan Shopee, TikTok, dan Facebook lewat jalur resmi masing-masing.
      Aplikasi ini tidak meminta password dan tidak login atas namamu — kamu login di platformnya,
      lalu tempel link produknya di sini. Tandai statusnya setelah kamu verifikasi sendiri di platform.</p>
      <div class="panel"><h3>Tempel link produk / affiliate</h3>
        <div class="form-grid"><label class="full">Link dari Shopee / TikTok / Facebook
          <input id="pasteLink" type="url" placeholder="https://…"></label></div>
        <div class="actions"><button class="btn primary big" id="oneClickPaste" type="button">🔗 Buat Link Affiliate (1 klik)</button>
        <button class="btn" id="detectLink" type="button">Deteksi &amp; isi Database</button></div>
        <p class="meta" id="detectResult"></p></div>
      ${PLATFORMS.map((pl) => { const c = conns[pl.id] || {};
        return `<div class="panel"><h3>${pl.emoji} ${pl.name}
          <span class="commission">${c.connected ? "✓ Terhubung (manual)" : "Belum ditandai terhubung"}</span></h3>
          <ol class="check" style="list-style:decimal;padding-left:22px">${pl.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
          <div class="form-grid"><label>Nama akun / Page / channel
            <input data-conn-account="${pl.id}" value="${esc(c.account || "")}" placeholder="mis. @username / nama Page"></label></div>
          <div class="actions">
            <a class="btn primary" href="${pl.dashboard}" target="_blank" rel="noopener">${pl.dashboardLabel} ↗</a>
            <button class="btn" data-conn-toggle="${pl.id}" type="button">${c.connected ? "Batalkan tanda terhubung" : "Tandai sudah terhubung"}</button>
          </div></div>`; }).join("")}`;
  }
  function bindConnections() {
    $("#oneClickPaste").onclick = async () => {
      const url = $("#pasteLink").value.trim();
      if (!url) { toast("Tempel link produknya dulu bro"); return; }
      const plan = oneClickLink(url);
      await copyText(plan.copyText, "Link produk tersalin — tinggal paste di Shopee lalu tekan Buat Link ✓");
      window.open(plan.openUrl, "_blank", "noopener");
    };
    $("#detectLink").onclick = () => {
      const r = parseAffiliateLink($("#pasteLink").value);
      if (!r.url) { toast("Tempel link-nya dulu bro"); return; }
      $("#detectResult").textContent = `Terdeteksi: ${r.platform}${r.nameGuess ? " · produk: " + r.nameGuess : ""}. Membuka Database…`;
      sessionStorage.setItem("aas:paste", JSON.stringify(r));
      setTimeout(() => { view = "database"; render(); }, 600);
    };
    $$("[data-conn-toggle]").forEach((b) => b.onclick = () => {
      const conns = load(K.connections, {}); const id = b.dataset.connToggle;
      const account = document.querySelector(`[data-conn-account="${id}"]`).value.trim();
      conns[id] = { connected: !(conns[id] || {}).connected, account };
      store(K.connections, conns); render();
      toast(conns[id].connected ? "Ditandai terhubung ✓" : "Tanda terhubung dibatalkan");
    });
    $$("[data-conn-account]").forEach((input) => input.addEventListener("change", () => {
      const conns = load(K.connections, {});
      conns[input.dataset.connAccount] = { ...(conns[input.dataset.connAccount] || {}), account: input.value.trim() };
      store(K.connections, conns);
    }));
  }

  function render() {
    const views = { home: viewHome, hunter: viewHunter, detail: viewDetail, analysis: viewAnalysis,
                    content: viewContent, database: viewDatabase, settings: viewSettings, connections: viewConnections };
    $("#app").innerHTML = (views[view] || viewHome)();
    $$("[data-nav]").forEach((b) => b.classList.toggle("active",
      b.dataset.nav === view || (view === "detail" && b.dataset.nav === "hunter") ||
      (view === "database" && b.dataset.nav === "settings")));
    $$("[data-go]").forEach((b) => b.onclick = () => { view = b.dataset.go; render(); window.scrollTo(0, 0); });
    bindProducts();
    if (view === "hunter") bindHunter();
    if (view === "detail") bindDetail();
    if (view === "analysis") bindAnalysis();
    if (view === "content") bindContent();
    if (view === "database") bindDatabase();
    if (view === "settings") bindSettings();
    if (view === "connections") bindConnections();
  }

  function bindHunter() {
    const update = () => {
      hunter = { query: $("#hQuery").value, category: $("#hCategory").value,
        minCommission: num($("#hCommission").value), maxPrice: num($("#hPrice").value), sort: hunter.sort };
      const pos = $("#hQuery").selectionStart; render();
      const q = $("#hQuery"); q.focus(); q.setSelectionRange(pos, pos);
    };
    $("#hQuery").addEventListener("input", update);
    ["hCategory", "hCommission", "hPrice"].forEach((id) => $("#" + id).addEventListener("change", update));
    $$("[data-sort]").forEach((b) => b.onclick = () => { hunter.sort = b.dataset.sort; render(); });
  }
  function toggleIn(key, id) {
    const list = load(key, []);
    store(key, list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }
  function bindDetail() {
    $("#oneClick").onclick = async () => {
      const link = selected.affiliateLink || selected.url || selected.name;
      const plan = oneClickLink(link);
      await copyText(plan.copyText, "Link produk tersalin — tinggal paste di Shopee lalu tekan Buat Link ✓");
      window.open(plan.openUrl, "_blank", "noopener");
    };
    $("#saveProduct").onclick = () => { toggleIn(K.saved, selected.id); render();
      toast(isSaved(selected.id) ? "Tersimpan di Database ✓" : "Dihapus dari Database"); };
    $("#favProduct").onclick = () => { toggleIn(K.fav, selected.id); render(); };
    $("#makeContent").onclick = () => { prefillFrom(selected); view = "content"; render(); window.scrollTo(0, 0); };
  }
  function prefillFrom(p) {
    campaignPrefill = { productName: p.name, price: p.priceMin, commissionRate: p.commission,
      affiliateLink: p.affiliateLink || "", category: p.category, audience: p.audience || "",
      painPoint: p.painPoint || "", benefit: p.benefit || "", proof: p.proof || "" };
  }
  function bindAnalysis() {
    const update = () => {
      const r = estimateCommission({ price: selected.priceMin, commissionRate: selected.commission,
        views: $("#cViews").value, ctr: $("#cCtr").value, cvr: $("#cCvr").value });
      $("#cResult").innerHTML = `<strong>Estimasi: ${formatRupiah(r.total)}</strong><br>` +
        `<span class="meta">≈ ${Math.round(r.clicks).toLocaleString("id-ID")} klik → ${r.orders.toFixed(1)} order × ${formatRupiah(r.perOrder)}</span>`;
    };
    ["cViews", "cCtr", "cCvr"].forEach((id) => $("#" + id).addEventListener("input", update));
    update();
  }
  function bindContent() {
    $$("[data-idea-type]").forEach((b) => b.onclick = () => { ideaType = b.dataset.ideaType; render(); });
    $$("[data-idea]").forEach((b) => b.onclick = () => { prefillFrom(selected); render();
      toast("Ide dipilih, generator terisi ✓"); $("#campaignForm").scrollIntoView({ behavior: "smooth" }); });
    $("#campaignForm").addEventListener("submit", (e) => {
      e.preventDefault();
      try {
        currentCampaign = generateCampaign(Object.fromEntries(new FormData(e.target).entries()));
        const list = load(K.campaigns, []); list.unshift(currentCampaign); store(K.campaigns, list);
        const c = currentCampaign;
        const card = (t, body) => `<div class="card"><button class="btn copy" type="button" data-copy="${esc(body)}">Salin</button><h3>${esc(t)}</h3><pre>${esc(body)}</pre></div>`;
        $("#campaignResult").innerHTML =
          `<div class="actions"><button class="btn primary" id="copyAll" type="button">Salin semua</button>
           <button class="btn" id="copyPrompt" type="button">Salin prompt AI lanjutan</button>
           <span class="commission">Skor kesiapan ${c.score}/100 · tersimpan di Database</span></div>` +
          card("5 hook", c.hooks.map((h, i) => `${i + 1}. ${h}`).join("\n")) +
          card(`Script ${c.input.duration} detik`, c.scenes.join("\n")) +
          Object.entries(c.captions).map(([k, v]) => card("Caption " + k, v)).join("") +
          card("Komentar tersemat", c.pinnedComment) + card("Teks thumbnail", c.thumbnail) +
          card("Checklist posting & verifikasi", c.checklist.map((x) => "☐ " + x).join("\n"));
        $$("[data-copy]").forEach((b) => b.onclick = () => copyText(b.dataset.copy));
        $("#copyAll").onclick = () => copyText(campaignToText(c), "Semua tersalin ✓");
        $("#copyPrompt").onclick = () => copyText(c.aiPrompt, "Prompt AI tersalin ✓");
        toast("Paket konten jadi ✓");
      } catch (err) { toast(err.message); }
    });
  }
  function exportData() {
    const data = { saved: load(K.saved, []), fav: load(K.fav, []), custom: load(K.custom, []),
                   campaigns: load(K.campaigns, []), settings: load(K.settings, {}) };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = "ai-affiliate-studio-backup.json"; a.click(); URL.revokeObjectURL(a.href);
  }
  function bindDatabase() {
    $$("[data-db-tab]").forEach((b) => b.onclick = () => { dbTab = b.dataset.dbTab; render(); });
    $("#addProduct").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target).entries());
      const p = { id: "custom-" + Date.now(), name: f.name.trim(), category: f.category.trim() || "Lainnya",
        emoji: "🛍️", hue: "#dcfce7", priceMin: num(f.price), priceMax: num(f.price),
        commission: num(f.commission), rating: num(f.rating, 4.7), sold: num(f.sold),
        competition: "sedang", audience: "", painPoint: "", benefit: "", proof: "",
        affiliateLink: f.affiliateLink.trim() };
      const custom = load(K.custom, []); custom.unshift(p); store(K.custom, custom);
      toggleIn(K.saved, p.id); selected = p; toast("Produk tersimpan ✓"); render();
    });
    $("#exportBtn").onclick = exportData;
  }
  function bindSettings() {
    $("#settingsForm").addEventListener("submit", (e) => { e.preventDefault();
      store(K.settings, Object.fromEntries(new FormData(e.target).entries())); toast("Preferensi tersimpan ✓"); });
    $("#exportBtn2").onclick = exportData;
    $("#shareBtn").onclick = () => copyText(location.href, "Link aplikasi tersalin ✓");
    $("#helpBtn").onclick = () => { $("#helpBox").innerHTML =
      `<div class="panel"><h3>Checklist sebelum posting</h3><ul class="check">
       <li>Cek kelayakan program affiliate akunmu (boleh tempel produk, bukan cuma berbagi link)</li>
       <li>Tes 1 produk di 1 konten baru dulu</li>
       <li>Produk sesuai isi video, link di permukaan yang bisa diklik</li>
       <li>Label AI bila video dibuat/diubah dengan AI</li>
       <li>Setelah tayang: verifikasi kartu/link tampil + cek dashboard komisi</li></ul></div>`; };
    $("#resetBtn").onclick = () => { if (confirm("Hapus semua data lokal AI Affiliate Studio?")) {
      Object.values(K).forEach((k) => localStorage.removeItem(k)); toast("Data lokal dihapus"); render(); } };
    $("#importFile").addEventListener("change", async (e) => {
      try { const data = JSON.parse(await e.target.files[0].text());
        store(K.saved, data.saved || []); store(K.fav, data.fav || []);
        store(K.custom, data.custom || []); store(K.campaigns, data.campaigns || []);
        store(K.settings, data.settings || {}); toast("Database ter-import ✓"); render();
      } catch { toast("File backup tidak valid"); }
    });
  }

  $$("[data-nav]").forEach((b) => b.onclick = () => { view = b.dataset.nav; render(); window.scrollTo(0, 0); });
  render();
}
