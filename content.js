// Everything you may want to edit lives here: which mascot guides which motif, and what it says.
// Order must stay the same as the image targets in targets.mind.
export const MOTIFS = [
  { id: 'melaka', state: 'Melaka', motif: 'Bunga Kesidang', mascot: 'leper',
    en: "Inspired by the fragrant Kesidang flower, this motif celebrates Melaka’s regional identity through a floral design reimagined into playful geometric shapes.",
    ms: "Diilhamkan daripada bunga Kesidang yang harum, motif ini meraikan identiti negeri Melaka melalui rekaan bunga yang diolah menjadi bentuk geometri yang ceria." },
  { id: 'penang', state: 'Pulau Pinang', motif: 'Bunga Pinang', mascot: 'wati',
    en: "Inspired by the flowers of the areca palm, this motif reflects Pulau Pinang’s regional identity through a simplified and symmetrical floral arrangement.",
    ms: "Diilhamkan daripada bunga pokok pinang, motif ini mencerminkan identiti negeri Pulau Pinang melalui susunan bunga yang ringkas dan simetri." },
  { id: 'johor', state: 'Johor', motif: 'Gambir & Lada Hitam', mascot: 'kuyu',
    en: "Gambier and black pepper played an important role in Johor’s economic history. These plants are featured in the state’s coat of arms as symbols of its heritage.",
    ms: "Gambir dan lada hitam memainkan peranan penting dalam sejarah ekonomi Johor. Kedua-dua tumbuhan ini terdapat pada jata negeri sebagai simbol warisannya." },
  { id: 'pahang', state: 'Pahang', motif: 'Bunga Pecah Empat', mascot: 'kulam',
    en: "Found in Pahang’s traditional Terenang pottery, this four-part floral motif showcases the beauty of symmetry and geometric patterns in Malay craftsmanship.",
    ms: "Ditemui pada tembikar tradisional Terenang di Pahang, motif bunga empat bahagian ini menonjolkan keindahan simetri dan corak geometri dalam kraf Melayu." },
  { id: 'sabah', state: 'Sabah', motif: 'Geometri Murut', mascot: 'aslah',
    en: "Inspired by the decorative arts of the Murut community, this design features repeating geometric shapes that celebrate Sabah’s rich indigenous cultural heritage.",
    ms: "Diilhamkan daripada seni hias masyarakat Murut, rekaan ini menampilkan bentuk geometri berulang yang meraikan warisan budaya peribumi Sabah yang kaya." },
  { id: 'sarawak', state: 'Sarawak', motif: 'Antu Engkeramba', mascot: 'kutek',
    en: "Inspired by human-like figures found in traditional Iban Pua Kumbu textiles, this motif introduces the artistic traditions and cultural beliefs of the Iban community.",
    ms: "Diilhamkan daripada figura menyerupai manusia pada tekstil tradisional Pua Kumbu kaum Iban, motif ini memperkenalkan tradisi seni dan kepercayaan budaya masyarakat Iban." },
];

// talk and rest are [width, height] of the two poses: img/char_<id>_talk.svg while the text is typed, char_<id>_rest.svg after.
export const MASCOTS = {
  leper: { name: 'Leper', tool: 'Pahat Leper', talk: [39.5, 104.0], rest: [39.0, 101.9] },
  kutek: { name: 'Kutek', tool: 'Pahat Kuku Cetek', talk: [53.5, 103.0], rest: [49.1, 104.6] },
  kuyu: { name: 'Kuyu', tool: 'Tukul Kayu', talk: [81.5, 100.6], rest: [80.7, 95.7] },
  wati: { name: 'Wati', tool: 'Pisau Wali', talk: [42.8, 101.2], rest: [40.6, 101.0] },
  aslah: { name: 'Aslah', tool: 'Batu Asah', talk: [96.8, 62.9], rest: [95.0, 56.8] },
  kulam: { name: 'Kulam', tool: 'Pahat Kuku Dalam', talk: [50.6, 105.0], rest: [45.1, 102.0] },
};
