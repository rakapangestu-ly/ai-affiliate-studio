const test = require("node:test");
const assert = require("node:assert/strict");
const { formatRupiah, estimateCommission, generateCampaign,
        campaignToText, campaignsToCsv } = require("../app.js");

const sample = { workspace: "Channel utama", productName: "Lampu LED sensor gerak USB",
  price: 49900, commissionRate: 10, affiliateLink: "https://contoh.link/produk",
  category: "Rumah & dapur", platform: "Facebook Reel", audience: "anak kos",
  painPoint: "bangun malam gelap", benefit: "nyala otomatis tanpa kabel",
  proof: "demo jalan lewat, lampu nyala", tone: "santai", duration: 45 };

test("formatRupiah pakai pemisah ribuan Indonesia", () => {
  assert.equal(formatRupiah(49900), "Rp49.900");
});

test("estimasi komisi: 10rb views, CTR 2%, CVR 5%, komisi 10% dari Rp49.900", () => {
  const r = estimateCommission({ price: 49900, commissionRate: 10, views: 10000, ctr: 2, cvr: 5 });
  assert.equal(r.clicks, 200);
  assert.equal(r.orders, 10);
  assert.equal(Math.round(r.perOrder), 4990);
  assert.equal(Math.round(r.total), 49900);
});

test("generateCampaign menghasilkan paket lengkap", () => {
  const c = generateCampaign(sample);
  assert.equal(c.hooks.length, 5);
  assert.equal(c.scenes.length, 5);
  assert.ok(c.scenes[0].includes("0–3 dtk"));
  assert.ok(c.captions["Facebook Reel"].includes("Lampu LED"));
  assert.ok(c.captions["TikTok"]);
  assert.ok(c.pinnedComment.includes("https://contoh.link/produk"));
  assert.ok(c.checklist.some((x) => x.includes("Kemitraan afiliasi")));
  assert.equal(c.score, 100);
  assert.ok(campaignToText(c).includes("CHECKLIST"));
});

test("produk kosong ditolak, bahan kurang menurunkan skor", () => {
  assert.throws(() => generateCampaign({ productName: "  " }), /wajib/);
  assert.ok(generateCampaign({ productName: "X" }).score < 50);
});

test("CSV ter-escape dengan benar", () => {
  const csv = campaignsToCsv([generateCampaign({ ...sample, productName: 'Produk "A", bagus' })]);
  assert.ok(csv.includes('"Produk ""A"", bagus"'));
});
