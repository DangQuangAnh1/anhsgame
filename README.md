# Game Nuôi Thú - Pet Care Game

Ứng dụng web game nuôi thú cưng được xây dựng bằng Python Flask.

## Cài đặt

Cài đặt các thư viện cần thiết:

```bash
pip install -r requirements.txt
```

## Chạy ứng dụng

### Cách 1: Sử dụng Gunicorn (Khuyến nghị cho Production)

**Khởi động website với Gunicorn:**
```bash
./start_gunicorn.sh
```

**Dừng website:**
```bash
./stop_gunicorn.sh
```

**Tùy chỉnh số workers:**
```bash
WORKERS=5 PORT=8000 ./start_gunicorn.sh
```

### Cách 2: Sử dụng Flask development server

**Khởi động website:**
```bash
./start.sh
```

**Dừng website:**
```bash
./stop.sh
```

### Cách 3: Chạy trực tiếp

Khởi động server web Flask:

```bash
python3 app.py
```

Sau đó mở trình duyệt và truy cập:
- **Trang chủ**: http://127.0.0.1:5000
- **Game**: http://127.0.0.1:5000/game

Nhấn `Ctrl+C` để dừng server.

## Cấu trúc thư mục

```
ML/
├── app.py                  # Ứng dụng web Flask
├── start.sh                # Script khởi động (Flask dev server)
├── stop.sh                 # Script dừng (Flask dev server)
├── start_gunicorn.sh       # Script khởi động với Gunicorn (Production)
├── stop_gunicorn.sh        # Script dừng Gunicorn
├── requirements.txt        # Các thư viện cần thiết
├── README.md              # Tài liệu hướng dẫn
├── static/                # Static files (CSS, JS)
│   ├── css/
│   └── js/
└── templates/             # Thư mục chứa HTML templates
    ├── index.html         # Trang chủ
    ├── game.html          # Game nuôi thú
    ├── movies.html        # Trang danh sách phim
    ├── movie_detail.html  # Trang chi tiết phim
    └── watch.html         # Trang xem phim
```

## Tính năng game

- 🐾 Tạo thú cưng với tên riêng
- 📊 Theo dõi 3 chỉ số: Đói, Vui vẻ, Năng lượng
- 🎮 Các hành động: Cho ăn, Chơi cùng, Cho nghỉ
- ⭐ Hệ thống cấp độ và kinh nghiệm
- 💾 Tự động lưu dữ liệu trong trình duyệt
- 🎨 Giao diện đẹp với animations

## Cách chơi

1. Truy cập trang game
2. Nhập tên thú cưng và tạo
3. Chăm sóc thú cưng bằng các nút hành động
4. Giữ các chỉ số ở mức tốt để thú cưng khỏe mạnh
5. Click vào thú cưng để vuốt ve và tăng vui vẻ
