#!/bin/bash

# Script để dừng website Flask

echo "=========================================="
echo "Đang dừng website Flask..."
echo "=========================================="

# Tìm và kill các process đang chạy trên port 5000
PIDS=$(lsof -ti:5000 2>/dev/null)

if [ -z "$PIDS" ]; then
    echo "✅ Không có process nào đang chạy trên port 5000"
else
    echo "📋 Tìm thấy các process: $PIDS"
    echo "🛑 Đang dừng các process..."
    kill -9 $PIDS 2>/dev/null
    
    # Đợi một chút để process dừng
    sleep 1
    
    # Kiểm tra lại
    if lsof -ti:5000 > /dev/null 2>&1; then
        echo "⚠️  Vẫn còn process đang chạy, đang force kill..."
        kill -9 $(lsof -ti:5000) 2>/dev/null
        sleep 1
    fi
    
    if ! lsof -ti:5000 > /dev/null 2>&1; then
        echo "✅ Đã dừng thành công website trên port 5000"
    else
        echo "❌ Không thể dừng một số process"
    fi
fi

# Cũng kill các process Python app.py nếu có
PYTHON_PIDS=$(ps aux | grep "python3 app.py" | grep -v grep | awk '{print $2}')
if [ ! -z "$PYTHON_PIDS" ]; then
    echo "🛑 Đang dừng các process Python app.py..."
    kill -9 $PYTHON_PIDS 2>/dev/null
    echo "✅ Đã dừng các process Python"
fi

echo ""
echo "Hoàn thành!"
