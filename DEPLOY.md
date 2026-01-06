# Hướng dẫn Deploy Website Flask

Hướng dẫn chi tiết để deploy website Flask lên các nền tảng khác nhau.

## 📋 Chuẩn bị trước khi deploy

### 1. Cài đặt dependencies
```bash
pip freeze > requirements.txt
```

### 2. Tạo file `.env` cho biến môi trường (nếu cần)
```bash
FLASK_ENV=production
FLASK_DEBUG=False
SECRET_KEY=your-secret-key-here
```

### 3. Cập nhật `app.py` cho production
```python
if __name__ == '__main__':
    # Chỉ chạy debug mode trong development
    app.run(debug=False, host='0.0.0.0', port=5000)
```

---

## 🚀 Phương án 1: Deploy lên VPS/Server riêng

### Yêu cầu:
- VPS/Server với Ubuntu/Debian
- Python 3.8+
- Domain name (tùy chọn)

### Các bước:

#### 1. Cài đặt trên server
```bash
# Cập nhật hệ thống
sudo apt update && sudo apt upgrade -y

# Cài đặt Python và pip
sudo apt install python3 python3-pip python3-venv nginx -y

# Cài đặt Git
sudo apt install git -y
```

#### 2. Clone code lên server
```bash
cd /var/www
sudo git clone <your-repo-url> moviestream
cd moviestream
```

#### 3. Tạo virtual environment
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

#### 4. Cài đặt Gunicorn
```bash
pip install gunicorn
```

#### 5. Tạo systemd service
Tạo file `/etc/systemd/system/moviestream.service`:
```ini
[Unit]
Description=MovieStream Flask App
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/moviestream
Environment="PATH=/var/www/moviestream/venv/bin"
ExecStart=/var/www/moviestream/venv/bin/gunicorn --workers 3 --bind 127.0.0.1:5000 app:app

[Install]
WantedBy=multi-user.target
```

#### 6. Khởi động service
```bash
sudo systemctl daemon-reload
sudo systemctl start moviestream
sudo systemctl enable moviestream
```

#### 7. Cấu hình Nginx
Tạo file `/etc/nginx/sites-available/moviestream`:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /static {
        alias /var/www/moviestream/static;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

#### 8. Kích hoạt site và khởi động lại Nginx
```bash
sudo ln -s /etc/nginx/sites-available/moviestream /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 9. Cài đặt SSL với Let's Encrypt (tùy chọn)
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

---

## ☁️ Phương án 2: Deploy lên Render.com (Miễn phí)

### Các bước:

1. **Đăng ký tài khoản** tại [render.com](https://render.com)

2. **Tạo file `render.yaml`** trong project:
```yaml
services:
  - type: web
    name: moviestream
    env: python
    buildCommand: pip install -r requirements.txt
    startCommand: gunicorn app:app
    envVars:
      - key: PYTHON_VERSION
        value: 3.8.0
```

3. **Tạo file `Procfile`**:
```
web: gunicorn app:app
```

4. **Cập nhật `requirements.txt`** thêm:
```
gunicorn>=20.1.0
```

5. **Push code lên GitHub**

6. **Trên Render Dashboard:**
   - New → Web Service
   - Connect GitHub repo
   - Chọn repo
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn app:app`
   - Deploy

---

## 🚂 Phương án 3: Deploy lên Railway.app (Miễn phí)

### Các bước:

1. **Đăng ký** tại [railway.app](https://railway.app)

2. **Tạo file `Procfile`**:
```
web: gunicorn app:app --bind 0.0.0.0:$PORT
```

3. **Cập nhật `app.py`** để nhận PORT từ environment:
```python
import os

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)
```

4. **Push code lên GitHub**

5. **Trên Railway:**
   - New Project → Deploy from GitHub
   - Chọn repo
   - Railway tự động detect và deploy

---

## 🐳 Phương án 4: Deploy với Docker

### Tạo `Dockerfile`:
```dockerfile
FROM python:3.8-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "3", "app:app"]
```

### Tạo `.dockerignore`:
```
__pycache__
*.pyc
*.pyo
*.pyd
.Python
venv/
env/
.git
.gitignore
```

### Build và run:
```bash
docker build -t moviestream .
docker run -d -p 5000:5000 moviestream
```

### Deploy lên Docker Hub:
```bash
docker tag moviestream yourusername/moviestream
docker push yourusername/moviestream
```

---

## 🔧 Cấu hình cần thiết

### 1. Cập nhật `app.py` cho production:
```python
from flask import Flask, render_template, jsonify, request
import os
import socket
import json

app = Flask(__name__)

# Tắt debug mode trong production
app.config['DEBUG'] = os.environ.get('FLASK_DEBUG', 'False') == 'True'

# ... các routes ...

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'False') == 'True'
    app.run(debug=debug, host='0.0.0.0', port=port)
```

### 2. Tạo `wsgi.py` (cho Gunicorn):
```python
from app import app

if __name__ == "__main__":
    app.run()
```

### 3. Cập nhật `requirements.txt`:
```
flask>=2.3.0
gunicorn>=20.1.0
```

---

## 📝 Checklist trước khi deploy

- [ ] Kiểm tra `requirements.txt` đầy đủ
- [ ] Tắt debug mode (`debug=False`)
- [ ] Kiểm tra các biến môi trường
- [ ] Test local với Gunicorn
- [ ] Kiểm tra static files được serve đúng
- [ ] Backup database (nếu có)
- [ ] Cấu hình domain và SSL
- [ ] Setup monitoring và logging

---

## 🔍 Kiểm tra sau khi deploy

```bash
# Kiểm tra service đang chạy
sudo systemctl status moviestream

# Xem logs
sudo journalctl -u moviestream -f

# Test website
curl http://your-domain.com
```

---

## 💡 Tips

1. **Sử dụng environment variables** cho các config nhạy cảm
2. **Setup logging** để debug dễ dàng
3. **Sử dụng reverse proxy** (Nginx) cho production
4. **Enable HTTPS** với Let's Encrypt
5. **Setup backup** tự động
6. **Monitor** với tools như Sentry, New Relic

---

## 🆘 Troubleshooting

### Lỗi 502 Bad Gateway
- Kiểm tra Gunicorn đang chạy: `sudo systemctl status moviestream`
- Kiểm tra logs: `sudo journalctl -u moviestream -n 50`

### Static files không load
- Kiểm tra Nginx config đúng path
- Kiểm tra permissions: `sudo chown -R www-data:www-data /var/www/moviestream/static`

### Port đã được sử dụng
- Thay đổi port trong service file
- Hoặc kill process cũ: `sudo lsof -ti:5000 | xargs kill -9`

---

## 📚 Tài liệu tham khảo

- [Flask Deployment](https://flask.palletsprojects.com/en/latest/deploying/)
- [Gunicorn Documentation](https://docs.gunicorn.org/)
- [Nginx Configuration](https://nginx.org/en/docs/)
- [Render Documentation](https://render.com/docs)
- [Railway Documentation](https://docs.railway.app/)
