# 🔧 Troubleshooting - Sửa lỗi

## Lỗi khi truy cập website

### 1. Lỗi "Connection refused" hoặc không truy cập được

**Nguyên nhân:** Server chưa chạy hoặc đang chạy sai cách

**Giải pháp:**
```bash
# Dừng tất cả process cũ
./stop_gunicorn.sh
pkill -f "python3.*app.py"

# Khởi động lại với SocketIO
./start_socketio.sh
```

### 2. Lỗi SocketIO không hoạt động

**Nguyên nhân:** Gunicorn không hỗ trợ SocketIO tốt

**Giải pháp:**
- **KHÔNG dùng** `start_gunicorn.sh` cho game cờ tướng online
- **Dùng** `start_socketio.sh` hoặc `start.sh` (chạy trực tiếp với SocketIO)

### 3. Lỗi "ModuleNotFoundError: No module named 'eventlet'"

**Giải pháp:**
```bash
pip install eventlet
# hoặc
pip install -r requirements.txt
```

### 4. Lỗi khi 2 người chơi không kết nối được

**Kiểm tra:**
1. Cả 2 đều cùng WiFi/LAN
2. Server đang chạy với SocketIO (không phải Gunicorn)
3. Firewall không chặn port 5000
4. Truy cập đúng IP: `http://192.168.63.74:5000`

### 5. Lỗi khi chạy với Gunicorn

**Vấn đề:** Gunicorn không hỗ trợ WebSocket tốt

**Giải pháp:**
- Dùng `start_socketio.sh` thay vì `start_gunicorn.sh`
- Hoặc cấu hình Gunicorn với eventlet worker:
```bash
gunicorn --worker-class eventlet -w 1 --bind 0.0.0.0:5000 app:app
```

## Cách chạy đúng:

### Development (có SocketIO):
```bash
./start_socketio.sh
# hoặc
python3 app.py
```

### Production với SocketIO:
```bash
gunicorn --worker-class eventlet -w 1 --bind 0.0.0.0:5000 app:socketio_app
```

## Kiểm tra server đang chạy:

```bash
# Xem process
ps aux | grep -E "python3.*app.py|gunicorn"

# Test kết nối
curl http://127.0.0.1:5000

# Xem port
netstat -tuln | grep 5000
```

## Logs để debug:

```bash
# Xem logs real-time
tail -f nohup.out

# Hoặc chạy không background để xem logs
python3 app.py
```
