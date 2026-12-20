import datetime
import json
import random
import re
from backend.db import get_conn


def _row_to_product(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "shortName": row["short_name"],
        "price": row["price"],
        "originalPrice": row["original_price"],
        "discount": row["discount"],
        "image": row["image"],
        "store": row["store"],
        "storeInitials": row["store_initials"],
        "city": row["city"],
        "rating": row["rating"],
        "sold": row["sold"],
        "stock": row["stock"],
        "flashSale": bool(row["flash_sale"]),
        "flashLabel": row["flash_label"],
        "flashProgress": row["flash_progress"],
        "category": row["category"],
        "cod": bool(row["cod"]),
        "variants": json.loads(row["variants_json"]),
        "warranty": row["warranty"],
        "description": row["description"],
    }


def _row_to_user(row):
    return {
        "name": row["name"],
        "phone": row["phone"],
        "address": row["address"],
        "city": row["city"],
        "tier": row["tier"],
        "coins": row["coins"],
        "tokopayBalance": row["tokopay_balance"],
    }


def _row_to_order(row):
    return {
        "id": row["id"],
        "status": row["status"],
        "store": row["store"],
        "productId": row["product_id"],
        "productName": row["product_name"],
        "variant": row["variant"],
        "image": row["image"],
        "total": row["total"],
        "courier": row["courier"],
        "paymentMethod": row["payment_method"],
        "tracking": json.loads(row["tracking_json"]),
        "reviewed": bool(row["reviewed"]),
    }


def get_bootstrap():
    with get_conn() as conn:
        user_row = conn.execute("SELECT * FROM users LIMIT 1").fetchone()
        products = [_row_to_product(r) for r in conn.execute("SELECT * FROM products").fetchall()]
        cart = [
            {
                "id": r["id"],
                "productId": r["product_id"],
                "variant": r["variant"],
                "qty": r["qty"],
                "selected": bool(r["selected"]),
            }
            for r in conn.execute("SELECT * FROM cart_items ORDER BY id ASC").fetchall()
        ]
        wishlist = [r["product_id"] for r in conn.execute("SELECT product_id FROM wishlist").fetchall()]
        vouchers = [
            {
                "id": r["id"],
                "tag": r["tag"],
                "tagTone": r["tag_tone"],
                "icon": r["icon"],
                "title": r["title"],
                "desc": r["description"],
                "discount": r["discount"],
                "claimed": bool(r["claimed"]),
            }
            for r in conn.execute("SELECT * FROM vouchers").fetchall()
        ]
        orders = [_row_to_order(r) for r in conn.execute("SELECT * FROM orders ORDER BY created_at DESC").fetchall()]
        tokopay_history = [
            {
                "title": r["title"],
                "time": r["time_label"],
                "amount": r["amount_label"],
                "positive": bool(r["positive"]),
            }
            for r in conn.execute("SELECT * FROM tokopay_transactions ORDER BY id DESC").fetchall()
        ]
        chat_messages = [
            {"from": r["sender"], "text": r["text"], "time": r["time_label"]}
            for r in conn.execute("SELECT * FROM chat_messages ORDER BY id ASC").fetchall()
        ]
        notifications = [
            {
                "id": r["id"],
                "tab": r["tab"],
                "icon": r["icon"],
                "tone": r["tone"],
                "title": r["title"],
                "body": r["body"],
                "time": r["time_label"],
                "unread": bool(r["unread"]),
            }
            for r in conn.execute("SELECT * FROM notifications").fetchall()
        ]
        return 200, {
            "user": _row_to_user(user_row),
            "products": products,
            "cart": cart,
            "wishlist": wishlist,
            "vouchers": vouchers,
            "orders": orders,
            "tokopayHistory": tokopay_history,
            "chatMessages": chat_messages,
            "notifications": notifications,
        }


def handle_api(method, path, query, body):
    if method == "GET" and path == "/api/health":
        return 200, {"ok": True, "service": "TokoKita API"}

    if method == "GET" and path == "/api/bootstrap":
        return get_bootstrap()

    # Products
    if method == "GET" and path == "/api/products":
        with get_conn() as conn:
            rows = conn.execute("SELECT * FROM products").fetchall()
            items = [_row_to_product(r) for r in rows]
        q = (query.get("q", [""])[0] or "").strip().lower()
        if q:
            items = [
                p
                for p in items
                if q in p["name"].lower() or q in p["store"].lower() or q in p["category"].lower()
            ]
        return 200, {"products": items}

    if method == "POST" and path == "/api/products":
        name = (body.get("name") or "").strip()
        price = int(body.get("price") or 0)
        if not name or price <= 0:
            return 400, {"error": "Nama dan harga produk wajib diisi"}
        slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") + "-" + str(random.randint(10, 99))
        with get_conn() as conn:
            conn.execute(
                """
                INSERT INTO products (
                    id, name, short_name, price, original_price, discount, image, store,
                    store_initials, city, rating, sold, stock, flash_sale, flash_label,
                    flash_progress, category, cod, variants_json, warranty, description
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    slug,
                    name,
                    name[:40],
                    price,
                    price,
                    0,
                    "assets/product-tws.png",
                    "AudioNusa Official",
                    "AN",
                    "Jakarta Selatan",
                    5.0,
                    "0",
                    int(body.get("stock") or 20),
                    0,
                    "",
                    0,
                    body.get("category") or "Elektronik",
                    1,
                    json.dumps(["Standar"]),
                    "Garansi Toko 7 Hari",
                    body.get("description") or "Produk baru dari AudioNusa Official.",
                ),
            )
            row = conn.execute("SELECT * FROM products WHERE id = ?", (slug,)).fetchone()
        return 201, {"product": _row_to_product(row)}

    # User profile
    if method == "PUT" and path == "/api/user":
        with get_conn() as conn:
            row = conn.execute("SELECT * FROM users LIMIT 1").fetchone()
            name = body.get("name", row["name"])
            phone = body.get("phone", row["phone"])
            address = body.get("address", row["address"])
            city = body.get("city", row["city"])
            conn.execute(
                "UPDATE users SET name = ?, phone = ?, address = ?, city = ? WHERE id = ?",
                (name, phone, address, city, row["id"]),
            )
            updated = conn.execute("SELECT * FROM users WHERE id = ?", (row["id"],)).fetchone()
        return 200, {"user": _row_to_user(updated)}

    # Cart
    if method == "POST" and path == "/api/cart":
        product_id = body.get("productId")
        variant = body.get("variant") or "Standar"
        qty = max(1, int(body.get("qty") or 1))
        with get_conn() as conn:
            existing = conn.execute(
                "SELECT * FROM cart_items WHERE product_id = ? AND variant = ?",
                (product_id, variant),
            ).fetchone()
            if existing:
                conn.execute(
                    "UPDATE cart_items SET qty = qty + ?, selected = 1 WHERE id = ?",
                    (qty, existing["id"]),
                )
            else:
                conn.execute(
                    "INSERT INTO cart_items (product_id, variant, qty, selected) VALUES (?, ?, ?, 1)",
                    (product_id, variant, qty),
                )
            rows = conn.execute("SELECT * FROM cart_items ORDER BY id ASC").fetchall()
        return 200, {
            "cart": [
                {
                    "id": r["id"],
                    "productId": r["product_id"],
                    "variant": r["variant"],
                    "qty": r["qty"],
                    "selected": bool(r["selected"]),
                }
                for r in rows
            ]
        }

    m = re.match(r"^/api/cart/(\d+)$", path)
    if m:
        cart_id = int(m.group(1))
        with get_conn() as conn:
            if method == "PATCH":
                if "qty" in body:
                    qty = int(body["qty"])
                    if qty <= 0:
                        conn.execute("DELETE FROM cart_items WHERE id = ?", (cart_id,))
                    else:
                        conn.execute("UPDATE cart_items SET qty = ? WHERE id = ?", (qty, cart_id))
                if "selected" in body:
                    conn.execute(
                        "UPDATE cart_items SET selected = ? WHERE id = ?",
                        (1 if body["selected"] else 0, cart_id),
                    )
            elif method == "DELETE":
                conn.execute("DELETE FROM cart_items WHERE id = ?", (cart_id,))
            rows = conn.execute("SELECT * FROM cart_items ORDER BY id ASC").fetchall()
        return 200, {
            "cart": [
                {
                    "id": r["id"],
                    "productId": r["product_id"],
                    "variant": r["variant"],
                    "qty": r["qty"],
                    "selected": bool(r["selected"]),
                }
                for r in rows
            ]
        }

    # Wishlist toggle
    if method == "POST" and path == "/api/wishlist/toggle":
        product_id = body.get("productId")
        with get_conn() as conn:
            exists = conn.execute("SELECT 1 FROM wishlist WHERE product_id = ?", (product_id,)).fetchone()
            if exists:
                conn.execute("DELETE FROM wishlist WHERE product_id = ?", (product_id,))
            else:
                conn.execute("INSERT INTO wishlist (product_id) VALUES (?)", (product_id,))
            wishlist = [r["product_id"] for r in conn.execute("SELECT product_id FROM wishlist").fetchall()]
        return 200, {"wishlist": wishlist}

    # Claim voucher
    m = re.match(r"^/api/vouchers/([^/]+)/claim$", path)
    if m and method == "POST":
        vid = m.group(1)
        with get_conn() as conn:
            conn.execute("UPDATE vouchers SET claimed = 1 WHERE id = ?", (vid,))
        return 200, {"ok": True, "id": vid}

    # Checkout -> create order
    if method == "POST" and path == "/api/checkout":
        order_id = "TK-20261220-" + str(random.randint(100, 999))
        total = int(body.get("total") or 0)
        courier = body.get("courier") or "SiCepat REG"
        payment_method = body.get("paymentMethod") or "QRIS Instan"
        use_coins = bool(body.get("useCoins"))
        with get_conn() as conn:
            user = conn.execute("SELECT * FROM users LIMIT 1").fetchone()
            if use_coins and user["coins"] >= 5000:
                conn.execute("UPDATE users SET coins = coins - 5000 WHERE id = ?", (user["id"],))
            if payment_method == "TokoPay" and user["tokopay_balance"] >= total:
                conn.execute("UPDATE users SET tokopay_balance = tokopay_balance - ? WHERE id = ?", (total, user["id"]))
                conn.execute(
                    "INSERT INTO tokopay_transactions (title, time_label, amount_label, positive) VALUES (?, ?, ?, 0)",
                    (f"Bayar Pesanan #{order_id}", "Baru saja", f"-Rp{total:,}".replace(",", ".")),
                )

            tracking = [
                {
                    "text": "Pembayaran berhasil diverifikasi otomatis",
                    "time": "Baru saja • " + user["city"],
                    "active": True,
                }
            ]
            conn.execute(
                """
                INSERT INTO orders (id, status, store, product_id, product_name, variant, image, total, courier, payment_method, tracking_json, reviewed)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
                """,
                (
                    order_id,
                    "Dikemas",
                    "AudioNusa Official",
                    "tws-earbuds-pro",
                    f"Pesanan TokoKita ({payment_method})",
                    "Siap diproses penjual",
                    "assets/product-tws.png",
                    total,
                    courier,
                    payment_method,
                    json.dumps(tracking),
                ),
            )
            conn.execute("DELETE FROM cart_items WHERE selected = 1")
            order_row = conn.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()
        return 201, {"order": _row_to_order(order_row)}

    # Confirm order received
    m = re.match(r"^/api/orders/([^/]+)/confirm$", path)
    if m and method == "POST":
        oid = m.group(1)
        with get_conn() as conn:
            conn.execute("UPDATE orders SET status = 'Selesai' WHERE id = ?", (oid,))
            user = conn.execute("SELECT * FROM users LIMIT 1").fetchone()
            conn.execute("UPDATE users SET coins = coins + 200 WHERE id = ?", (user["id"],))
        return 200, {"ok": True}

    # Review order
    m = re.match(r"^/api/orders/([^/]+)/review$", path)
    if m and method == "POST":
        oid = m.group(1)
        rating = int(body.get("rating") or 5)
        text = body.get("text") or ""
        with get_conn() as conn:
            conn.execute(
                "UPDATE orders SET reviewed = 1, review_rating = ?, review_text = ? WHERE id = ?",
                (rating, text, oid),
            )
        return 200, {"ok": True}

    # TokoPay topup
    if method == "POST" and path == "/api/tokopay/topup":
        amount = int(body.get("amount") or 100000)
        with get_conn() as conn:
            user = conn.execute("SELECT * FROM users LIMIT 1").fetchone()
            conn.execute("UPDATE users SET tokopay_balance = tokopay_balance + ? WHERE id = ?", (amount, user["id"]))
            conn.execute(
                "INSERT INTO tokopay_transactions (title, time_label, amount_label, positive) VALUES (?, ?, ?, 1)",
                ("Top Up Instan TokoPay", "Baru saja", f"+Rp{amount:,}".replace(",", ".")),
            )
            updated = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
        return 200, {"tokopayBalance": updated["tokopay_balance"]}

    # Chat
    if method == "POST" and path == "/api/chat":
        text = (body.get("text") or "").strip()
        if not text:
            return 400, {"error": "Pesan kosong"}
        now_str = datetime.datetime.now().strftime("%H:%M")
        reply = "Terima kasih kak! Stok produk tersedia dan siap dikirim hari ini juga."
        with get_conn() as conn:
            conn.execute("INSERT INTO chat_messages (sender, text, time_label) VALUES ('buyer', ?, ?)", (text, now_str))
            conn.execute("INSERT INTO chat_messages (sender, text, time_label) VALUES ('seller', ?, ?)", (reply, now_str))
            rows = conn.execute("SELECT * FROM chat_messages ORDER BY id ASC").fetchall()
        return 200, {
            "chatMessages": [{"from": r["sender"], "text": r["text"], "time": r["time_label"]} for r in rows]
        }

    return 404, {"error": f"Endpoint {method} {path} tidak ditemukan"}
