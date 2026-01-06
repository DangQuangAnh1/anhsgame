#!/bin/bash

# Script để khởi động website Flask với SocketIO

echo "=========================================="
echo "Đang khởi động website với SocketIO..."
echo "=========================================="

# Kiểm tra xem port 5000 đã được sử dụng chưa
if lsof -ti:5000 > /dev/null 2>&1; then
    echo "⚠️  Port 5000 đang được sử dụng!"
    echo "Đang dừng các process cũ..."
    kill -9 $(lsof -ti:5000) 2>/dev/null
    sleep 2
fi

# Kiểm tra Flask và SocketIO đã được cài đặt chưa
if ! python3 -c "import flask" 2>/dev/null; then
    echo "⚠️  Flask chưa được cài đặt!"
    echo "Đang cài đặt Flask..."
    pip install flask flask-socketio eventlet
fi

if ! python3 -c "import flask_socketio" 2>/dev/null; then
    echo "⚠️  Flask-SocketIO chưa được cài đặt!"
    echo "Đang cài đặt Flask-SocketIO..."
    pip install flask-socketio eventlet
fi

# Tạo thư mục cần thiết
mkdir -p static/css static/js templates

# Lấy IP local để hiển thị
LOCAL_IP=$(hostname -I | awk '{print $1}')

# Port (có thể điều chỉnh qua biến môi trường)
PORT=${PORT:-5000}

echo ""
echo "🚀 Đang khởi động Flask-SocketIO server..."
echo "🔌 Port: $PORT"
echo ""
echo "📍 Truy cập tại:"
echo "   Local:    http://127.0.0.1:$PORT"
echo "   Network:  http://$LOCAL_IP:$PORT"
echo ""
echo "💡 Để dừng server, nhấn Ctrl+C"
echo "=========================================="
echo ""

# Khởi động Flask với SocketIO
python3 app.py
