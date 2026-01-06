#!/bin/bash

# Script để khởi động website Flask với Gunicorn

echo "=========================================="
echo "Đang khởi động website với Gunicorn..."
echo "=========================================="

# Kiểm tra xem port 5000 đã được sử dụng chưa
if lsof -ti:5000 > /dev/null 2>&1; then
    echo "⚠️  Port 5000 đang được sử dụng!"
    echo "Đang dừng các process cũ..."
    kill -9 $(lsof -ti:5000) 2>/dev/null
    sleep 2
fi

# Kiểm tra Flask và Gunicorn đã được cài đặt chưa
if ! python3 -c "import flask" 2>/dev/null; then
    echo "⚠️  Flask chưa được cài đặt!"
    echo "Đang cài đặt Flask..."
    pip install flask
fi

if ! python3 -c "import gunicorn" 2>/dev/null; then
    echo "⚠️  Gunicorn chưa được cài đặt!"
    echo "Đang cài đặt Gunicorn..."
    pip install gunicorn
fi

# Tạo thư mục cần thiết
mkdir -p static/css static/js templates

# Lấy IP local để hiển thị
LOCAL_IP=$(hostname -I | awk '{print $1}')

# Số workers (có thể điều chỉnh)
WORKERS=${WORKERS:-3}

# Port (có thể điều chỉnh qua biến môi trường)
PORT=${PORT:-5000}

echo ""
echo "🚀 Đang khởi động Gunicorn server..."
echo "📊 Workers: $WORKERS"
echo "🔌 Port: $PORT"
echo ""
echo "📍 Truy cập tại:"
echo "   Local:    http://127.0.0.1:$PORT"
echo "   Network:  http://$LOCAL_IP:$PORT"
echo ""
echo "💡 Để dừng server, chạy: ./stop_gunicorn.sh"
echo "💡 Hoặc nhấn Ctrl+C"
echo "=========================================="
echo ""

# Khởi động Gunicorn
gunicorn app:app \
    --bind 0.0.0.0:$PORT \
    --workers $WORKERS \
    --timeout 120 \
    --access-logfile - \
    --error-logfile - \
    --log-level info \
    --daemon \
    --pid gunicorn.pid

# Kiểm tra xem đã start thành công chưa
sleep 2
if [ -f gunicorn.pid ]; then
    PID=$(cat gunicorn.pid)
    if ps -p $PID > /dev/null 2>&1; then
        echo "✅ Server đã khởi động thành công!"
        echo "📝 PID: $PID"
        echo "📄 Logs được hiển thị ở trên"
    else
        echo "❌ Không thể khởi động server. Kiểm tra logs ở trên."
        exit 1
    fi
else
    echo "❌ Không thể tạo PID file. Kiểm tra logs ở trên."
    exit 1
fi
