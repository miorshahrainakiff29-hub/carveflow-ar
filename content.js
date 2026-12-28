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

export const MASCOTS = {
  leper: { name: 'Leper', tool: 'Pahat Leper', ratio: 2.5568 },
  kutek: { name: 'Kutek', tool: 'Pahat Kuku Cetek', ratio: 1.4167 },
  kuyu: { name: 'Kuyu', tool: 'Tukul Kayu', ratio: 1.1969 },
  wati: { name: 'Wati', tool: 'Pisau Wali', ratio: 1.5536 },
  aslah: { name: 'Aslah', tool: 'Batu Asah', ratio: 0.6551 },
  kulam: { name: 'Kulam', tool: 'Pahat Kuku Dalam', ratio: 2.2819 },
};
