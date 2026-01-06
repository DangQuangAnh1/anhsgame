#!/bin/bash

# Script để khởi động website Flask

echo "=========================================="
echo "Đang khởi động website Flask..."
echo "=========================================="

# Kiểm tra xem port 5000 đã được sử dụng chưa
if lsof -ti:5000 > /dev/null 2>&1; then
    echo "⚠️  Port 5000 đang được sử dụng!"
    echo "Đang dừng các process cũ..."
    kill -9 $(lsof -ti:5000) 2>/dev/null
    sleep 2
fi

# Kiểm tra Flask đã được cài đặt chưa
if ! python3 -c "import flask" 2>/dev/null; then
    echo "⚠️  Flask chưa được cài đặt!"
    echo "Đang cài đặt Flask..."
    pip install flask
fi

# Khởi động Flask app
echo "🚀 Đang khởi động server..."
echo ""
python3 app.py
