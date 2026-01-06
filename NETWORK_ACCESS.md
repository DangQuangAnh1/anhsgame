# 🌐 Truy cập Website từ Máy Khác

## URL để truy cập:

### Từ máy khác trong cùng mạng LAN:
```
http://192.168.63.74:5000
```

### Từ chính máy này:
```
http://127.0.0.1:5000
hoặc
http://localhost:5000
```

---

## ✅ Kiểm tra kết nối:

### 1. Đảm bảo website đang chạy:
```bash
./start.sh
# hoặc
python3 app.py
```

### 2. Kiểm tra từ máy khác:
- Mở trình duyệt trên máy khác
- Truy cập: `http://192.168.63.74:5000`
- Nếu không vào được, xem phần Troubleshooting bên dưới

---

## 🔥 Cấu hình Firewall (nếu cần):

### Ubuntu/Debian với UFW:
```bash
# Cho phép port 5000
sudo ufw allow 5000/tcp

# Kiểm tra status
sudo ufw status
```

### CentOS/RHEL với firewalld:
```bash
sudo firewall-cmd --permanent --add-port=5000/tcp
sudo firewall-cmd --reload
```

### Tắt firewall tạm thời (chỉ để test):
```bash
# Ubuntu/Debian
sudo ufw disable

# CentOS/RHEL
sudo systemctl stop firewalld
```

---

## 🌍 Truy cập từ Internet (ngoài mạng LAN):

### Yêu cầu:
1. **Public IP** hoặc **Domain name**
2. **Port forwarding** trên router
3. **Firewall** cho phép port 5000

### Các bước:

#### 1. Tìm Public IP:
```bash
curl ifconfig.me
# hoặc
curl ipinfo.io/ip
```

#### 2. Cấu hình Port Forwarding trên Router:
- Vào cấu hình router (thường là `192.168.1.1` hoặc `192.168.0.1`)
- Tìm mục "Port Forwarding" hoặc "Virtual Server"
- Thêm rule:
  - **External Port**: 5000
  - **Internal IP**: 192.168.63.74
  - **Internal Port**: 5000
  - **Protocol**: TCP

#### 3. URL để truy cập từ Internet:
```
http://<PUBLIC_IP>:5000
```

#### 4. Lưu ý bảo mật:
- ⚠️ **Không nên** expose trực tiếp ra Internet
- Nên dùng **reverse proxy** (Nginx) với SSL
- Hoặc deploy lên **cloud platform** (Render, Railway)

---

## 🔍 Troubleshooting:

### Không truy cập được từ máy khác:

1. **Kiểm tra website có đang chạy không:**
```bash
curl http://127.0.0.1:5000
```

2. **Kiểm tra app.py có bind đúng không:**
```python
app.run(debug=debug, host='0.0.0.0', port=port)  # Phải là 0.0.0.0
```

3. **Kiểm tra firewall:**
```bash
sudo ufw status
sudo netstat -tulpn | grep 5000
```

4. **Kiểm tra IP có đúng không:**
```bash
hostname -I
ip addr show
```

5. **Test từ máy khác:**
```bash
# Trên máy khác, test kết nối
ping 192.168.63.74
curl http://192.168.63.74:5000
```

---

## 💡 Tips:

1. **Cùng mạng WiFi/LAN**: Dùng IP local `192.168.x.x`
2. **Khác mạng**: Cần Public IP + Port Forwarding
3. **Production**: Nên deploy lên cloud thay vì expose local
4. **Bảo mật**: Luôn dùng HTTPS trong production

---

## 🚀 Giải pháp tốt hơn:

Thay vì expose máy local, nên deploy lên:
- **Render.com** (miễn phí)
- **Railway.app** (miễn phí)
- **VPS** với domain + SSL

Xem file `DEPLOY.md` để biết cách deploy!
