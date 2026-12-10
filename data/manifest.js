/*
 * SENARAI BAB – ikut susunan buku "Kisah Para Nabi" (Ibnu Katsir).
 * Fail ini SAHAJA yang dikemas kini setiap batch: tukar `siap: true` dan
 * pastikan `fail` menunjuk kepada fail data bab yang baharu.
 * Halaman = nombor halaman BERCETAK buku.
 */
window.KPN_MANIFEST = {
  versi: "Batch 10",
  dikemaskini: "2026-12-10",
  bab: [
    { id: "adam", no: 1, tajuk: "Nabi Adam a.s.", arab: "آدم", jenis: "nabi", hlm: "31–110", batch: 1, warna: "#3f7d4e", ikon: "pokok", fail: "data/01-adam.js", siap: true },
    { id: "idris", no: 2, tajuk: "Nabi Idris a.s.", arab: "إدريس", jenis: "nabi", hlm: "111–114", batch: 1, warna: "#3c4f93", ikon: "bintang", fail: "data/02-idris.js", siap: true },
    { id: "nuh", no: 3, tajuk: "Nabi Nuh a.s.", arab: "نوح", jenis: "nabi", hlm: "115–164", batch: 2, warna: "#2f6f8f", ikon: "bahtera", fail: "data/03-nuh.js", siap: true },
    { id: "hud", no: 4, tajuk: "Nabi Hud a.s.", arab: "هود", jenis: "nabi", hlm: "165–192", batch: 3, warna: "#9a6b2f", ikon: "angin", fail: "data/04-hud.js", siap: true },
    { id: "saleh", no: 5, tajuk: "Nabi Saleh a.s.", arab: "صالح", jenis: "nabi", hlm: "193–216", batch: 3, warna: "#a0522d", ikon: "unta", fail: "data/05-saleh.js", siap: true },
    { id: "ibrahim-1", no: 6, tajuk: "Nabi Ibrahim a.s. – Bahagian 1", arab: "إبراهيم", jenis: "nabi", hlm: "217–259", batch: 4, warna: "#c0562b", ikon: "api", fail: "data/06a-ibrahim-1.js", siap: true },
    { id: "ibrahim-2", no: 6, tajuk: "Nabi Ibrahim a.s. – Bahagian 2", arab: "إبراهيم", jenis: "nabi", hlm: "260–306", batch: 5, warna: "#b8452a", ikon: "kaabah", fail: "data/06b-ibrahim-2.js", siap: true },
    { id: "lut", no: 7, tajuk: "Nabi Lut a.s.", arab: "لوط", jenis: "nabi", hlm: "307–328", batch: 6, warna: "#6b5b4b", ikon: "runtuhan", fail: "data/07-lut.js", siap: true },
    { id: "syuaib", no: 8, tajuk: "Nabi Syuaib a.s.", arab: "شعيب", jenis: "nabi", hlm: "329–348", batch: 6, warna: "#7a6a1f", ikon: "timbangan", fail: "data/08-syuaib.js", siap: true },
    { id: "keturunan-ibrahim", no: 9, tajuk: "Keturunan Ibrahim (Ismail, Ishak, Yaakub)", arab: "", jenis: "umum", hlm: "349–364", batch: 6, warna: "#8a5a2b", ikon: "telaga", fail: "data/09-keturunan-ibrahim.js", siap: true },
    { id: "yusuf", no: 10, tajuk: "Nabi Yusuf a.s.", arab: "يوسف", jenis: "nabi", hlm: "365–423", batch: 7, warna: "#5b4a9a", ikon: "bulan", fail: "data/10a-yusuf.js", siap: true },
    { id: "ayub", no: 10, tajuk: "Nabi Ayub a.s.", arab: "أيوب", jenis: "nabi", hlm: "424–433", batch: 8, warna: "#2f7f7a", ikon: "mataair", fail: "data/10b-ayub.js", siap: true },
    { id: "zulkifli", no: 10, tajuk: "Nabi Zulkifli a.s.", arab: "ذو الكفل", jenis: "nabi", hlm: "434–438", batch: 8, warna: "#4a6b3a", ikon: "skrol", fail: "data/10c-zulkifli.js", siap: true },
    { id: "umat-dibinasakan", no: 11, tajuk: "Umat-umat yang Dibinasakan", arab: "", jenis: "umum", hlm: "439–450", batch: 8, warna: "#5a4a3a", ikon: "runtuhan", fail: "data/11-umat-dibinasakan.js", siap: true },
    { id: "yunus", no: 12, tajuk: "Nabi Yunus a.s.", arab: "يونس", jenis: "nabi", hlm: "451–464", batch: 8, warna: "#1f6f9a", ikon: "ombak", fail: "data/12-yunus.js", siap: true },
    { id: "musa-1", no: 13, tajuk: "Nabi Musa a.s. – Bahagian 1", arab: "موسى", jenis: "nabi", hlm: "465–519", batch: 9, warna: "#8b3a3a", ikon: "tongkat", fail: "data/13a-musa-1.js", siap: true },
    { id: "musa-2", no: 13, tajuk: "Nabi Musa a.s. – Bahagian 2", arab: "موسى", jenis: "nabi", hlm: "520–586", batch: 10, warna: "#7d3434", ikon: "ombak", fail: "data/13b-musa-2.js", siap: true },
    { id: "musa-3", no: 13, tajuk: "Nabi Musa a.s. – Bahagian 3", arab: "موسى", jenis: "nabi", hlm: "587–642", batch: 11, warna: "#743030", ikon: "skrol", fail: "data/13c-musa-3.js", siap: false },
    { id: "musa-4", no: 13, tajuk: "Nabi Musa a.s. – Bahagian 4", arab: "موسى", jenis: "nabi", hlm: "643–672", batch: 12, warna: "#6a2c2c", ikon: "khemah", fail: "data/13d-musa-4.js", siap: false },
    { id: "yusya", no: 14, tajuk: "Nabi Yusya' a.s.", arab: "يوشع", jenis: "nabi", hlm: "673–688", batch: 12, warna: "#b07a1f", ikon: "matahari", fail: "data/14-yusya.js", siap: false },
    { id: "khidir-ilyas", no: 15, tajuk: "Nabi Khidir & Nabi Ilyas a.s.", arab: "الخضر · إلياس", jenis: "nabi", hlm: "689–722", batch: 13, warna: "#2f7d5a", ikon: "perahu", fail: "data/15-khidir-ilyas.js", siap: false },
    { id: "nabi-bani-israel-selepas-musa", no: 16, tajuk: "Para Nabi Bani Israel Selepas Musa", arab: "", jenis: "umum", hlm: "723–740", batch: 13, warna: "#6a5a2a", ikon: "skrol", fail: "data/16-nabi-bani-israel-selepas-musa.js", siap: false },
    { id: "daud", no: 17, tajuk: "Nabi Daud a.s.", arab: "داود", jenis: "nabi", hlm: "741–760", batch: 14, warna: "#7a5c1e", ikon: "perisai", fail: "data/17-daud.js", siap: false },
    { id: "sulaiman", no: 18, tajuk: "Nabi Sulaiman a.s.", arab: "سليمان", jenis: "nabi", hlm: "761–796", batch: 14, warna: "#8a6d1f", ikon: "mahkota", fail: "data/18-sulaiman.js", siap: false },
    { id: "nabi-bani-israel-akhir", no: 19, tajuk: "Nabi-nabi Bani Israel (Sya'ya, Armia, Daniel, Uzair)", arab: "", jenis: "umum", hlm: "797–830", batch: 15, warna: "#5a5a6a", ikon: "runtuhan", fail: "data/19-nabi-bani-israel-akhir.js", siap: false },
    { id: "zakaria-yahya", no: 20, tajuk: "Nabi Zakaria & Nabi Yahya a.s.", arab: "زكريا · يحيى", jenis: "nabi", hlm: "831–852", batch: 15, warna: "#3a6a8a", ikon: "mihrab", fail: "data/20-zakaria-yahya.js", siap: false },
    { id: "isa-1", no: 21, tajuk: "Nabi Isa a.s. – Bahagian 1", arab: "عيسى", jenis: "nabi", hlm: "853–898", batch: 16, warna: "#2a6a6a", ikon: "kurma", fail: "data/21a-isa-1.js", siap: false },
    { id: "isa-2", no: 21, tajuk: "Nabi Isa a.s. – Bahagian 2", arab: "عيسى", jenis: "nabi", hlm: "899–±966", batch: 17, warna: "#245e5e", ikon: "bintang", fail: "data/21b-isa-2.js", siap: false }
  ]
};
