export const PRODUCTS = [
  {
    id: 'tws-earbuds-pro',
    name: 'TWS Earbuds Pro ANC Bluetooth 5.3 Low Latency 36 Jam Baterai',
    shortName: 'TWS Earbuds Pro ANC Bluetooth 5.3',
    price: 199000,
    originalPrice: 359000,
    discount: 45,
    image: 'assets/product-tws.png',
    store: 'AudioNusa Official',
    storeInitials: 'AN',
    city: 'Jakarta Selatan',
    rating: 4.9,
    sold: '1,2rb+',
    stock: 24,
    flashSale: true,
    flashLabel: 'Sisa 8 pcs',
    flashProgress: 80,
    category: 'Elektronik',
    cod: true,
    variants: ['Hitam Matte', 'Putih Mutiara', 'Abu Titanium'],
    warranty: 'Garansi Resmi 1 Tahun',
    description:
      'Earbuds nirkabel dengan Active Noise Cancellation hingga 38dB, Bluetooth 5.3 ultra stabil, mode gaming low-latency 45ms, serta total daya tahan baterai 36 jam dengan casing pengisi daya USB-C.'
  },
  {
    id: 'air-fryer-digital',
    name: 'Air Fryer Digital Low Watt 3.5L Touchscreen Anti Lengket',
    shortName: 'Air Fryer Digital 3.5L',
    price: 549000,
    originalPrice: 845000,
    discount: 35,
    image: 'assets/product-airfryer.png',
    store: 'DapurPintar Official',
    storeInitials: 'DP',
    city: 'Jakarta Barat',
    rating: 4.9,
    sold: '920+',
    stock: 15,
    flashSale: true,
    flashLabel: 'Terjual 62%',
    flashProgress: 62,
    category: 'Elektronik',
    cod: true,
    variants: ['Putih Minimalis 3.5L', 'Hitam Elegan 3.5L'],
    warranty: 'Garansi Resmi 1 Tahun',
    description:
      'Memasak lebih sehat tanpa minyak berlebih dengan sirkulasi udara panas 360 derajat, daya hemat 650W, layar sentuh digital dengan 8 preset otomatis, dan keranjang anti lengket yang mudah dibersihkan.'
  },
  {
    id: 'kemeja-linen-sage',
    name: 'Kemeja Linen Lengan Pendek Sage Premium Adem',
    shortName: 'Kemeja Linen Lengan Pendek Sage',
    price: 149000,
    originalPrice: 199000,
    discount: 0,
    image: 'assets/product-kemeja.png',
    store: 'GayaLokal Official',
    storeInitials: 'GL',
    city: 'Bandung',
    rating: 4.9,
    sold: '850+',
    stock: 42,
    flashSale: false,
    category: 'Fashion Pria',
    cod: true,
    variants: ['Ukuran M', 'Ukuran L', 'Ukuran XL'],
    warranty: 'Garansi Tukar Ukuran 7 Hari',
    description:
      'Terbuat dari 100% serat linen katun pilihan yang ringan, breathable, dan nyaman dipakai sepanjang hari di iklim tropis. Cocok untuk gaya kasual maupun semi-formal.'
  },
  {
    id: 'kopi-arabika-gayo',
    name: 'Kopi Arabika Aceh Gayo Specialty 250g Biji / Bubuk',
    shortName: 'Kopi Arabika Aceh Gayo Specialty 250g',
    price: 88000,
    originalPrice: 110000,
    discount: 20,
    image: 'assets/product-kopi.png',
    store: 'Kopi Nusantara',
    storeInitials: 'KN',
    city: 'Jakarta Barat',
    rating: 4.8,
    sold: '2,1rb',
    stock: 68,
    flashSale: false,
    category: 'Makanan',
    cod: true,
    variants: ['Biji Utuh (Whole Bean)', 'Giling Halus', 'Giling Sedang'],
    warranty: 'Fresh Roast Mingguan',
    description:
      'Single origin Arabika dataran tinggi Gayo dengan notes cokelat hitam, karamel, dan hint rempah yang seimbang. Dipanggang medium roast untuk seduhan V60, tubruk, maupun espresso.'
  },
  {
    id: 'sepatu-lari-ultralight',
    name: 'Sepatu Lari UltraLight Breathable Running Shoes',
    shortName: 'Sepatu Lari UltraLight Breathable',
    price: 329000,
    originalPrice: 429000,
    discount: 0,
    image: 'assets/product-sepatu.png',
    store: 'KicksIndo Official',
    storeInitials: 'KI',
    city: 'Surabaya',
    rating: 4.9,
    sold: '640',
    stock: 19,
    flashSale: false,
    category: 'Fashion Pria',
    cod: true,
    variants: ['Putih Teal 40', 'Putih Teal 41', 'Putih Teal 42', 'Putih Teal 43'],
    warranty: 'Garansi Lem 3 Bulan',
    description:
      'Sepatu lari super ringan dengan upper mesh berpori tinggi, midsole EVA responsif untuk meredam benturan, serta outsole karet anti selip untuk lari pagi maupun gym.'
  },
  {
    id: 'serum-vitamin-c',
    name: 'Serum Vitamin C 10% Niacinamide 30ml Brightening',
    shortName: 'Serum Vitamin C 10% Niacinamide 30ml',
    price: 115000,
    originalPrice: 145000,
    discount: 0,
    image: 'assets/product-serum.png',
    store: 'CantikAlami Store',
    storeInitials: 'CA',
    city: 'Tangerang',
    rating: 4.8,
    sold: '3,4rb',
    stock: 120,
    flashSale: false,
    category: 'Kecantikan',
    cod: true,
    variants: ['30ml (Reguler)', '50ml (Jumbo)'],
    warranty: 'BPOM Terdaftar & Original',
    description:
      'Formula pencerah wajah dengan kombinasi Vitamin C stabil 10%, Niacinamide 5%, dan Hyaluronic Acid untuk membantu menyamarkan noda hitam serta menjaga kelembapan kulit.'
  }
];

export const CATEGORIES = [
  {
    id: 'Elektronik',
    label: 'Elektronik',
    title: 'Elektronik & Gadget',
    icon: 'devices',
    subcategories: [
      { name: 'Audio & TWS', image: 'assets/product-tws.png', query: 'TWS' },
      { name: 'Dapur Pintar', image: 'assets/product-airfryer.png', query: 'Air Fryer' },
      { name: 'HP & Tablet', icon: 'smartphone', tone: 'teal', query: '' },
      { name: 'Laptop', icon: 'laptop_mac', tone: 'amber', query: '' }
    ],
    brands: ['AudioNusa', 'DapurPintar', 'KicksIndo']
  },
  {
    id: 'Fashion Pria',
    label: 'Fashion Pria',
    title: 'Fashion & Olahraga Pria',
    icon: 'checkroom',
    subcategories: [
      { name: 'Kemeja Kasual', image: 'assets/product-kemeja.png', query: 'Kemeja' },
      { name: 'Sepatu Lari', image: 'assets/product-sepatu.png', query: 'Sepatu' },
      { name: 'Jaket & Hoodie', icon: 'apparel', tone: 'teal', query: '' },
      { name: 'Jam Tangan', icon: 'watch', tone: 'amber', query: '' }
    ],
    brands: ['GayaLokal', 'KicksIndo', 'NusantaraWear']
  },
  {
    id: 'Fashion Wanita',
    label: 'Fashion Wanita',
    title: 'Fashion Wanita',
    icon: 'styler',
    subcategories: [
      { name: 'Atasan Linen', image: 'assets/product-kemeja.png', query: 'Linen' },
      { name: 'Sneakers Wanita', image: 'assets/product-sepatu.png', query: 'Sepatu' },
      { name: 'Tas & Dompet', icon: 'shopping_bag', tone: 'teal', query: '' },
      { name: 'Aksesoris', icon: 'diamond', tone: 'amber', query: '' }
    ],
    brands: ['GayaLokal', 'CantikAlami']
  },
  {
    id: 'Rumah Tangga',
    label: 'Rumah Tangga',
    title: 'Peralatan Rumah Tangga',
    icon: 'chair',
    subcategories: [
      { name: 'Peralatan Dapur', image: 'assets/product-airfryer.png', query: 'Air Fryer' },
      { name: 'Kopi & Minuman', image: 'assets/product-kopi.png', query: 'Kopi' },
      { name: 'Dekorasi Rumah', icon: 'weekend', tone: 'teal', query: '' },
      { name: 'Kebersihan', icon: 'cleaning_services', tone: 'amber', query: '' }
    ],
    brands: ['DapurPintar', 'RumahAsri']
  },
  {
    id: 'Makanan',
    label: 'Makanan',
    title: 'Makanan & Minuman',
    icon: 'restaurant',
    subcategories: [
      { name: 'Kopi Nusantara', image: 'assets/product-kopi.png', query: 'Kopi' },
      { name: 'Camilan Sehat', icon: 'bakery_dining', tone: 'amber', query: '' },
      { name: 'Bahan Masak', icon: 'kitchen', tone: 'teal', query: '' },
      { name: 'Minuman Herbal', icon: 'local_cafe', tone: 'teal', query: '' }
    ],
    brands: ['Kopi Nusantara', 'SariLokal']
  },
  {
    id: 'Kecantikan',
    label: 'Kecantikan',
    title: 'Perawatan & Kecantikan',
    icon: 'face_retouching_natural',
    subcategories: [
      { name: 'Serum Wajah', image: 'assets/product-serum.png', query: 'Serum' },
      { name: 'Skincare Harian', icon: 'spa', tone: 'teal', query: 'Vitamin' },
      { name: 'Sunscreen', icon: 'wb_sunny', tone: 'amber', query: '' },
      { name: 'Body Care', icon: 'water_drop', tone: 'teal', query: '' }
    ],
    brands: ['CantikAlami', 'GlowIndo']
  }
];

export const ONBOARDING_SLIDES = [
  {
    badge: 'Marketplace Pilihan Indonesia',
    badgeIcon: 'verified',
    title: 'Belanja Mudah\nRibuan Produk Lokal',
    desc: 'Temukan kebutuhan harian, fashion, hingga elektronik dari toko terpercaya dengan promo Flash Sale setiap hari.',
    image: 'assets/onboarding-1.png'
  },
  {
    badge: 'Transaksi Aman & Instan',
    badgeIcon: 'shield',
    title: 'Bayar Praktis\ndengan QRIS & TokoPay',
    desc: 'Nikmati verifikasi otomatis, cashback koin di setiap transaksi, serta perlindungan garansi uang kembali.',
    image: 'assets/onboarding-1.png'
  },
  {
    badge: 'Pengiriman Cepat Se-Indonesia',
    badgeIcon: 'local_shipping',
    title: 'Gratis Ongkir\nSampai Depan Pintu',
    desc: 'Lacak posisi paket secara real-time dengan pilihan kurir instan, reguler, hingga COD bayar di tempat.',
    image: 'assets/onboarding-1.png'
  }
];

export const VOUCHERS = [
  {
    id: 'v-ongkir',
    tag: 'Gratis Ongkir',
    tagTone: 'teal',
    icon: 'local_shipping',
    title: 'Gratis Ongkir s.d. Rp30.000',
    desc: 'Min. belanja Rp50.000 • S&K Berlaku',
    discount: 0,
    claimed: false
  },
  {
    id: 'v-cashback',
    tag: 'Cashback',
    tagTone: 'red',
    icon: 'confirmation_number',
    title: 'Cashback 15% TokoPay',
    desc: 'Maks. Rp50.000 • Berlaku s.d. 31 Des',
    discount: 10000,
    claimed: true
  },
  {
    id: 'v-gajian',
    tag: 'Promo Toko',
    tagTone: 'amber',
    icon: 'bolt',
    title: 'Diskon Gajian Rp10.000',
    desc: 'Berlaku untuk produk AudioNusa & GayaLokal',
    discount: 10000,
    claimed: true
  }
];

export const NOTIFICATIONS = [
  {
    id: 'n1',
    tab: 'Pesanan',
    icon: 'local_shipping',
    tone: 'teal',
    title: 'Paketmu Sedang Diantar Kurir',
    body: 'Pesanan #TK-20261220-881 dari AudioNusa Official akan tiba hari ini.',
    time: '10 menit lalu',
    unread: true
  },
  {
    id: 'n2',
    tab: 'Promo',
    icon: 'bolt',
    tone: 'red',
    title: 'Flash Sale Gajian Dimulai!',
    body: 'Klaim voucher Gratis Ongkir Rp30.000 sebelum kuota habis.',
    time: '2 jam lalu',
    unread: true
  },
  {
    id: 'n3',
    tab: 'Info',
    icon: 'verified',
    tone: 'teal',
    title: 'Selamat! Kamu Naik ke Member Gold',
    body: 'Nikmati ekstra 12.400 Koin TokoKita dan prioritas layanan pelanggan.',
    time: 'Kemarin',
    unread: false
  }
];

export const INITIAL_ORDERS = [
  {
    id: 'TK-20261220-881',
    status: 'Dikirim',
    store: 'AudioNusa Official',
    productId: 'tws-earbuds-pro',
    productName: 'TWS Earbuds Pro ANC Bluetooth 5.3',
    variant: 'Hitam Matte • 1 barang',
    image: 'assets/product-tws.png',
    total: 199000,
    courier: 'SiCepat REG',
    tracking: [
      { text: 'Paket sedang dibawa kurir ke alamatmu', time: '20 Des 2026, 14:20 WIB • Jakarta Selatan', active: true },
      { text: 'Paket telah keluar dari gudang sortir Jakarta', time: '20 Des 2026, 08:15 WIB', active: false }
    ],
    reviewed: false
  }
];

export const TOKOPAY_HISTORY = [
  { title: 'Top Up BCA Virtual Account', time: '20 Des 2026, 09:15', amount: '+Rp500.000', positive: true },
  { title: 'Bayar Token Listrik PLN', time: '18 Des 2026, 19:40', amount: '-Rp102.500', positive: false },
  { title: 'Cashback Belanja GayaLokal', time: '15 Des 2026, 11:20', amount: '+Rp15.000', positive: true }
];

export const SELLER_SALES_7D = [
  { day: 'Sen', value: 42 },
  { day: 'Sel', value: 58 },
  { day: 'Rab', value: 48 },
  { day: 'Kam', value: 66 },
  { day: 'Jum', value: 55 },
  { day: 'Sab', value: 82 },
  { day: 'Min', value: 96 }
];

export function formatRupiah(amount) {
  return 'Rp' + Number(amount || 0).toLocaleString('id-ID');
}
