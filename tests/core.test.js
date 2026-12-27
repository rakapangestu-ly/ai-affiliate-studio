const test = require("node:test");
const assert = require("node:assert/strict");
const { SAMPLE_PRODUCTS, formatRupiah, formatSold, analysisScore, filterProducts,
        contentIdeas, estimateCommission, generateCampaign, campaignToText,
        parseAffiliateLink, PLATFORMS, oneClickLink } = require("../app.js");

const sample = { workspace: "Channel utama", productName: "Lampu LED sensor gerak USB",
  price: 49900, commissionRate: 10, affiliateLink: "https://contoh.link/produk",
  category: "Rumah & dapur", platform: "Facebook Reel", audience: "anak kos",
  painPoint: "bangun malam gelap", benefit: "nyala otomatis tanpa kabel",
  proof: "demo jalan lewat, lampu nyala", tone: "santai", duration: 45 };

test("format rupiah & terjual gaya Indonesia", () => {
  assert.equal(formatRupiah(49900), "Rp49.900");
  assert.equal(formatSold(12500), "12,5RB");
});

test("katalog contoh lengkap dan skor peluang masuk akal", () => {
  assert.ok(SAMPLE_PRODUCTS.length >= 12);
  for (const p of SAMPLE_PRODUCTS) {
    const a = analysisScore(p);
    assert.ok(a.score >= 0 && a.score <= 100, p.name);
    assert.ok(a.reasons.length >= 3);
  }
  const blender = SAMPLE_PRODUCTS.find((p) => p.id === "blender");
  assert.ok(analysisScore(blender).score >= 80);
});

test("filter Product Hunter: kata kunci, kategori, komisi, urutan", () => {
  assert.ok(filterProducts(SAMPLE_PRODUCTS, { query: "blender" }).length === 1);
  assert.ok(filterProducts(SAMPLE_PRODUCTS, { category: "Gadget" })
    .every((p) => p.category === "Gadget"));
  const byCommission = filterProducts(SAMPLE_PRODUCTS, { minCommission: 15, sort: "commission" });
  assert.ok(byCommission.every((p) => p.commission >= 15));
  assert.ok(byCommission[0].commission >= byCommission.at(-1).commission);
});

test("ide konten ada Video, Foto, Live", () => {
  const ideas = contentIdeas(SAMPLE_PRODUCTS[0]);
  for (const t of ["Video", "Foto", "Live"]) assert.ok(ideas.some((i) => i.type === t));
});

test("estimasi komisi: 10rb views, CTR 2%, CVR 5%, komisi 10% dari Rp49.900", () => {
  const r = estimateCommission({ price: 49900, commissionRate: 10, views: 10000, ctr: 2, cvr: 5 });
  assert.equal(r.clicks, 200); assert.equal(r.orders, 10);
  assert.equal(Math.round(r.total), 49900);
});

test("generateCampaign menghasilkan paket lengkap", () => {
  const c = generateCampaign(sample);
  assert.equal(c.hooks.length, 5);
  assert.ok(c.captions["Facebook Reel"].includes("Lampu LED"));
  assert.ok(c.checklist.some((x) => x.includes("Kemitraan afiliasi")));
  assert.equal(c.score, 100);
  assert.ok(campaignToText(c).includes("CHECKLIST"));
  assert.throws(() => generateCampaign({ productName: " " }), /wajib/);
});

test("deteksi link Shopee/TikTok/Facebook + tebak nama produk", () => {
  const shopee = parseAffiliateLink("https://shopee.co.id/Portable-Blender-Mini-6-Blade-i.123.456");
  assert.equal(shopee.platform, "Shopee Affiliate");
  assert.equal(shopee.nameGuess, "Portable Blender Mini 6 Blade");
  assert.equal(parseAffiliateLink("https://vt.tiktok.com/abc/").platform, "TikTok Shop");
  assert.equal(parseAffiliateLink("https://www.facebook.com/reel/123").platform, "Facebook");
  assert.equal(parseAffiliateLink("bukan link").platform, "Tidak dikenal");
  assert.deepEqual(PLATFORMS.map((p) => p.id), ["shopee", "tiktok", "facebook"]);
});

test("satu klik buat link menyalin produk + membuka Link Khusus Shopee", () => {
  const plan = oneClickLink(" https://shopee.co.id/produk-i.1.2 ");
  assert.equal(plan.copyText, "https://shopee.co.id/produk-i.1.2");
  assert.equal(plan.openUrl, "https://affiliate.shopee.co.id/offer/custom_link");
});
