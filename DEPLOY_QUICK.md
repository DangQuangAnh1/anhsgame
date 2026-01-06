# 🚀 Hướng dẫn Deploy Nhanh

## Phương án đơn giản nhất: Render.com (Miễn phí)

### Bước 1: Chuẩn bị code
```bash
# Đảm bảo có các file:
# - requirements.txt (đã có gunicorn)
# - Procfile (đã tạo)
# - app.py (đã cấu hình)
```

### Bước 2: Push lên GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo-url>
git push -u origin main
```

### Bước 3: Deploy trên Render
1. Vào [render.com](https://render.com) → Đăng ký/Đăng nhập
2. Click **"New"** → **"Web Service"**
3. Connect GitHub → Chọn repository
4. Cấu hình:
   - **Name**: moviestream
   - **Environment**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
5. Click **"Create Web Service"**
6. Đợi deploy xong (5-10 phút)

### Bước 4: Truy cập
Website sẽ có URL dạng: `https://moviestream.onrender.com`

---

## Phương án 2: Railway.app (Còn đơn giản hơn)

### Bước 1: Push code lên GitHub (như trên)

### Bước 2: Deploy trên Railway
1. Vào [railway.app](https://railway.app) → Đăng ký
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Chọn repository
4. Railway tự động detect và deploy!

### Bước 3: Truy cập
Railway tự động tạo URL cho bạn

---

## Phương án 3: VPS riêng (Có domain)

### Yêu cầu:
- VPS với Ubuntu 20.04+
- Domain name (tùy chọn)

### Các lệnh:
```bash
# 1. Cài đặt dependencies
sudo apt update
sudo apt install python3 python3-pip python3-venv nginx git -y

# 2. Clone code
cd /var/www
sudo git clone <your-repo-url> moviestream
cd moviestream

# 3. Tạo venv và cài đặt
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# 4. Test chạy
gunicorn app:app --bind 0.0.0.0:5000

# 5. Tạo systemd service (xem DEPLOY.md)
# 6. Cấu hình Nginx (xem DEPLOY.md)
```

---

## ⚡ Deploy với Docker (Nhanh nhất)

```bash
# Build image
docker build -t moviestream .

# Chạy container
docker run -d -p 5000:5000 --name moviestream moviestream

# Hoặc với docker-compose
docker-compose up -d
```

---

## 📝 Checklist trước khi deploy

- [x] File `requirements.txt` có gunicorn
- [x] File `Procfile` đã tạo
- [x] File `wsgi.py` đã tạo (cho VPS)
- [x] `app.py` hỗ trợ PORT từ environment
- [ ] Code đã push lên GitHub/GitLab
- [ ] Test local với `gunicorn app:app`

---

## 🔍 Test local với Gunicorn

```bash
# Cài đặt
pip install gunicorn

# Chạy
gunicorn app:app --bind 0.0.0.0:5000

# Hoặc với workers
gunicorn app:app --bind 0.0.0.0:5000 --workers 3
```

---

## 💡 Lưu ý

1. **Render/Railway**: Tự động detect Python và deploy, rất dễ
2. **VPS**: Cần cấu hình thủ công nhưng có full control
3. **Docker**: Dễ deploy và scale, phù hợp production
4. **Domain**: Có thể thêm domain vào Render/Railway (có phí)

---

## 🆘 Troubleshooting

**Lỗi "Module not found"**
- Kiểm tra `requirements.txt` đầy đủ
- Chạy `pip install -r requirements.txt` lại

**Lỗi "Port already in use"**
- Thay đổi PORT trong environment variable
- Hoặc kill process cũ

**Static files không load**
- Kiểm tra đường dẫn trong HTML: `{{ url_for('static', ...) }}`
- Đảm bảo thư mục `static/` tồn tại
