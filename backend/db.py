import json
import os
import sqlite3

if os.environ.get("VERCEL"):
    DB_PATH = "/tmp/tokokita.db"
else:
    DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "tokokita.db")


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                phone TEXT NOT NULL,
                address TEXT NOT NULL,
                city TEXT NOT NULL,
                tier TEXT NOT NULL DEFAULT 'Member Gold',
                coins INTEGER NOT NULL DEFAULT 12400,
                tokopay_balance INTEGER NOT NULL DEFAULT 850000
            );

            CREATE TABLE IF NOT EXISTS products (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                short_name TEXT NOT NULL,
                price INTEGER NOT NULL,
                original_price INTEGER NOT NULL DEFAULT 0,
                discount INTEGER NOT NULL DEFAULT 0,
                image TEXT NOT NULL,
                store TEXT NOT NULL,
                store_initials TEXT NOT NULL,
                city TEXT NOT NULL,
                rating REAL NOT NULL DEFAULT 4.9,
                sold TEXT NOT NULL DEFAULT '0',
                stock INTEGER NOT NULL DEFAULT 10,
                flash_sale INTEGER NOT NULL DEFAULT 0,
                flash_label TEXT DEFAULT '',
                flash_progress INTEGER NOT NULL DEFAULT 0,
                category TEXT NOT NULL,
                cod INTEGER NOT NULL DEFAULT 1,
                variants_json TEXT NOT NULL,
                warranty TEXT NOT NULL,
                description TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS cart_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id TEXT NOT NULL,
                variant TEXT NOT NULL,
                qty INTEGER NOT NULL DEFAULT 1,
                selected INTEGER NOT NULL DEFAULT 1,
                UNIQUE(product_id, variant)
            );

            CREATE TABLE IF NOT EXISTS wishlist (
                product_id TEXT PRIMARY KEY
            );

            CREATE TABLE IF NOT EXISTS vouchers (
                id TEXT PRIMARY KEY,
                tag TEXT NOT NULL,
                tag_tone TEXT NOT NULL,
                icon TEXT NOT NULL,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                discount INTEGER NOT NULL DEFAULT 0,
                claimed INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS orders (
                id TEXT PRIMARY KEY,
                status TEXT NOT NULL,
                store TEXT NOT NULL,
                product_id TEXT NOT NULL,
                product_name TEXT NOT NULL,
                variant TEXT NOT NULL,
                image TEXT NOT NULL,
                total INTEGER NOT NULL,
                courier TEXT NOT NULL,
                payment_method TEXT NOT NULL DEFAULT 'QRIS Instan',
                tracking_json TEXT NOT NULL,
                reviewed INTEGER NOT NULL DEFAULT 0,
                review_rating INTEGER,
                review_text TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS tokopay_transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                time_label TEXT NOT NULL,
                amount_label TEXT NOT NULL,
                positive INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS chat_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sender TEXT NOT NULL,
                text TEXT NOT NULL,
                time_label TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS notifications (
                id TEXT PRIMARY KEY,
                tab TEXT NOT NULL,
                icon TEXT NOT NULL,
                tone TEXT NOT NULL,
                title TEXT NOT NULL,
                body TEXT NOT NULL,
                time_label TEXT NOT NULL,
                unread INTEGER NOT NULL DEFAULT 1
            );
            """
        )

        # Seed user if empty
        if conn.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0:
            conn.execute(
                """
                INSERT INTO users (name, phone, address, city, tier, coins, tokopay_balance)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    "Budi Santoso",
                    "0812-8890-4321",
                    "Jl. Kemang Raya No. 45, Mampang Prapatan, Jakarta Selatan 12730",
                    "Jakarta Selatan",
                    "Member Gold",
                    12400,
                    850000,
                ),
            )

        # Seed products if empty
        if conn.execute("SELECT COUNT(*) FROM products").fetchone()[0] == 0:
            seed_products = [
                (
                    "tws-earbuds-pro",
                    "TWS Earbuds Pro ANC Bluetooth 5.3 Low Latency 36 Jam Baterai",
                    "TWS Earbuds Pro ANC Bluetooth 5.3",
                    199000,
                    359000,
                    45,
                    "assets/product-tws.png",
                    "AudioNusa Official",
                    "AN",
                    "Jakarta Selatan",
                    4.9,
                    "1,2rb+",
                    24,
                    1,
                    "Sisa 8 pcs",
                    80,
                    "Elektronik",
                    1,
                    json.dumps(["Hitam Matte", "Putih Mutiara", "Abu Titanium"]),
                    "Garansi Resmi 1 Tahun",
                    "Earbuds nirkabel dengan Active Noise Cancellation hingga 38dB, Bluetooth 5.3 ultra stabil, mode gaming low-latency 45ms, serta total daya tahan baterai 36 jam dengan casing pengisi daya USB-C.",
                ),
                (
                    "air-fryer-digital",
                    "Air Fryer Digital Low Watt 3.5L Touchscreen Anti Lengket",
                    "Air Fryer Digital 3.5L",
                    549000,
                    845000,
                    35,
                    "assets/product-airfryer.png",
                    "DapurPintar Official",
                    "DP",
                    "Jakarta Barat",
                    4.9,
                    "920+",
                    15,
                    1,
                    "Terjual 62%",
                    62,
                    "Elektronik",
                    1,
                    json.dumps(["Putih Minimalis 3.5L", "Hitam Elegan 3.5L"]),
                    "Garansi Resmi 1 Tahun",
                    "Memasak lebih sehat tanpa minyak berlebih dengan sirkulasi udara panas 360 derajat, daya hemat 650W, layar sentuh digital dengan 8 preset otomatis.",
                ),
                (
                    "kemeja-linen-sage",
                    "Kemeja Linen Lengan Pendek Sage Premium Adem",
                    "Kemeja Linen Lengan Pendek Sage",
                    149000,
                    199000,
                    0,
                    "assets/product-kemeja.png",
                    "GayaLokal Official",
                    "GL",
                    "Bandung",
                    4.9,
                    "850+",
                    42,
                    0,
                    "",
                    0,
                    "Fashion Pria",
                    1,
                    json.dumps(["Ukuran M", "Ukuran L", "Ukuran XL"]),
                    "Garansi Tukar Ukuran 7 Hari",
                    "Terbuat dari 100% serat linen katun pilihan yang ringan, breathable, dan nyaman dipakai sepanjang hari di iklim tropis.",
                ),
                (
                    "kopi-arabika-gayo",
                    "Kopi Arabika Aceh Gayo Specialty 250g Biji / Bubuk",
                    "Kopi Arabika Aceh Gayo Specialty 250g",
                    88000,
                    110000,
                    20,
                    "assets/product-kopi.png",
                    "Kopi Nusantara",
                    "KN",
                    "Jakarta Barat",
                    4.8,
                    "2,1rb",
                    68,
                    0,
                    "",
                    0,
                    "Makanan",
                    1,
                    json.dumps(["Biji Utuh (Whole Bean)", "Giling Halus", "Giling Sedang"]),
                    "Fresh Roast Mingguan",
                    "Single origin Arabika dataran tinggi Gayo dengan notes cokelat hitam, karamel, dan hint rempah yang seimbang.",
                ),
                (
                    "sepatu-lari-ultralight",
                    "Sepatu Lari UltraLight Breathable Running Shoes",
                    "Sepatu Lari UltraLight Breathable",
                    329000,
                    429000,
                    0,
                    "assets/product-sepatu.png",
                    "KicksIndo Official",
                    "KI",
                    "Surabaya",
                    4.9,
                    "640",
                    19,
                    0,
                    "",
                    0,
                    "Fashion Pria",
                    1,
                    json.dumps(["Putih Teal 40", "Putih Teal 41", "Putih Teal 42", "Putih Teal 43"]),
                    "Garansi Lem 3 Bulan",
                    "Sepatu lari super ringan dengan upper mesh berpori tinggi, midsole EVA responsif, serta outsole karet anti selip.",
                ),
                (
                    "serum-vitamin-c",
                    "Serum Vitamin C 10% Niacinamide 30ml Brightening",
                    "Serum Vitamin C 10% Niacinamide 30ml",
                    115000,
                    145000,
                    0,
                    "assets/product-serum.png",
                    "CantikAlami Store",
                    "CA",
                    "Tangerang",
                    4.8,
                    "3,4rb",
                    120,
                    0,
                    "",
                    0,
                    "Kecantikan",
                    1,
                    json.dumps(["30ml (Reguler)", "50ml (Jumbo)"]),
                    "BPOM Terdaftar & Original",
                    "Formula pencerah wajah dengan kombinasi Vitamin C stabil 10%, Niacinamide 5%, dan Hyaluronic Acid.",
                ),
            ]
            conn.executemany(
                """
                INSERT INTO products (
                    id, name, short_name, price, original_price, discount, image, store,
                    store_initials, city, rating, sold, stock, flash_sale, flash_label,
                    flash_progress, category, cod, variants_json, warranty, description
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                seed_products,
            )

        # Seed cart if empty
        if conn.execute("SELECT COUNT(*) FROM cart_items").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO cart_items (product_id, variant, qty, selected) VALUES (?, ?, ?, ?)",
                [
                    ("tws-earbuds-pro", "Hitam Matte", 1, 1),
                    ("kemeja-linen-sage", "Ukuran L", 2, 1),
                ],
            )

        # Seed wishlist
        if conn.execute("SELECT COUNT(*) FROM wishlist").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO wishlist (product_id) VALUES (?)",
                [("tws-earbuds-pro",), ("kemeja-linen-sage",)],
            )

        # Seed vouchers
        if conn.execute("SELECT COUNT(*) FROM vouchers").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO vouchers (id, tag, tag_tone, icon, title, description, discount, claimed) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                [
                    ("v-ongkir", "Gratis Ongkir", "teal", "local_shipping", "Gratis Ongkir s.d. Rp30.000", "Min. belanja Rp50.000 • S&K Berlaku", 0, 0),
                    ("v-cashback", "Cashback", "red", "confirmation_number", "Cashback 15% TokoPay", "Maks. Rp50.000 • Berlaku s.d. 31 Des", 10000, 1),
                    ("v-gajian", "Promo Toko", "amber", "bolt", "Diskon Gajian Rp10.000", "Berlaku untuk produk AudioNusa & GayaLokal", 10000, 1),
                ],
            )

        # Seed orders
        if conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0] == 0:
            tracking = [
                {"text": "Paket sedang dibawa kurir ke alamatmu", "time": "20 Des 2026, 14:20 WIB • Jakarta Selatan", "active": True},
                {"text": "Paket telah keluar dari gudang sortir Jakarta", "time": "20 Des 2026, 08:15 WIB", "active": False},
            ]
            conn.execute(
                """
                INSERT INTO orders (id, status, store, product_id, product_name, variant, image, total, courier, tracking_json, reviewed)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    "TK-20261220-881",
                    "Dikirim",
                    "AudioNusa Official",
                    "tws-earbuds-pro",
                    "TWS Earbuds Pro ANC Bluetooth 5.3",
                    "Hitam Matte • 1 barang",
                    "assets/product-tws.png",
                    199000,
                    "SiCepat REG",
                    json.dumps(tracking),
                    0,
                ),
            )

        # Seed TokoPay history
        if conn.execute("SELECT COUNT(*) FROM tokopay_transactions").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO tokopay_transactions (title, time_label, amount_label, positive) VALUES (?, ?, ?, ?)",
                [
                    ("Top Up BCA Virtual Account", "20 Des 2026, 09:15", "+Rp500.000", 1),
                    ("Bayar Token Listrik PLN", "18 Des 2026, 19:40", "-Rp102.500", 0),
                    ("Cashback Belanja GayaLokal", "15 Des 2026, 11:20", "+Rp15.000", 1),
                ],
            )

        # Seed Chat
        if conn.execute("SELECT COUNT(*) FROM chat_messages").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO chat_messages (sender, text, time_label) VALUES (?, ?, ?)",
                [
                    ("buyer", "Halo kak, untuk varian Hitam Matte apakah ready dan bisa kirim hari ini?", "14:10"),
                    ("seller", "Halo kak! Ready stok ya, pesanan sebelum jam 16.00 WIB langsung kami kirim hari ini juga.", "14:11"),
                ],
            )

        # Seed Notifications
        if conn.execute("SELECT COUNT(*) FROM notifications").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO notifications (id, tab, icon, tone, title, body, time_label, unread) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                [
                    ("n1", "Pesanan", "local_shipping", "teal", "Paketmu Sedang Diantar Kurir", "Pesanan #TK-20261220-881 dari AudioNusa Official akan tiba hari ini.", "10 menit lalu", 1),
                    ("n2", "Promo", "bolt", "red", "Flash Sale Gajian Dimulai!", "Klaim voucher Gratis Ongkir Rp30.000 sebelum kuota habis.", "2 jam lalu", 1),
                    ("n3", "Info", "verified", "teal", "Selamat! Kamu Naik ke Member Gold", "Nikmati ekstra 12.400 Koin TokoKita dan prioritas layanan pelanggan.", "Kemarin", 0),
                ],
            )
