#!/bin/bash

# Script để dừng website Flask chạy với Gunicorn

echo "=========================================="
echo "Đang dừng website Gunicorn..."
echo "=========================================="

# Tìm và kill process từ PID file
if [ -f gunicorn.pid ]; then
    PID=$(cat gunicorn.pid)
    if ps -p $PID > /dev/null 2>&1; then
        echo "📋 Tìm thấy process Gunicorn với PID: $PID"
        echo "🛑 Đang dừng process..."
        kill -TERM $PID 2>/dev/null
        
        # Đợi process dừng gracefully
        sleep 3
        
        # Nếu vẫn còn chạy, force kill
        if ps -p $PID > /dev/null 2>&1; then
            echo "⚠️  Process chưa dừng, đang force kill..."
            kill -9 $PID 2>/dev/null
            sleep 1
        fi
        
        # Xóa PID file
        rm -f gunicorn.pid
        
        if ! ps -p $PID > /dev/null 2>&1; then
            echo "✅ Đã dừng thành công process $PID"
        else
            echo "❌ Không thể dừng process $PID"
        fi
    else
        echo "⚠️  PID file tồn tại nhưng process không chạy"
        rm -f gunicorn.pid
    fi
else
    echo "⚠️  Không tìm thấy PID file (gunicorn.pid)"
fi

# Tìm và kill các process Gunicorn khác trên port 5000
PIDS=$(lsof -ti:5000 2>/dev/null)

if [ -z "$PIDS" ]; then
    echo "✅ Không có process nào đang chạy trên port 5000"
else
    echo "📋 Tìm thấy các process trên port 5000: $PIDS"
    echo "🛑 Đang dừng các process..."
    
    for PID in $PIDS; do
        # Kiểm tra xem có phải Gunicorn không
        if ps -p $PID > /dev/null 2>&1; then
            CMD=$(ps -p $PID -o cmd= | grep -i gunicorn)
            if [ ! -z "$CMD" ]; then
                echo "   Đang dừng Gunicorn process: $PID"
                kill -TERM $PID 2>/dev/null
            fi
        fi
    done
    
    sleep 2
    
    # Force kill nếu vẫn còn
    REMAINING=$(lsof -ti:5000 2>/dev/null)
    if [ ! -z "$REMAINING" ]; then
        echo "⚠️  Vẫn còn process, đang force kill..."
        kill -9 $REMAINING 2>/dev/null
        sleep 1
    fi
    
    if ! lsof -ti:5000 > /dev/null 2>&1; then
        echo "✅ Đã dừng thành công tất cả process trên port 5000"
    else
        echo "❌ Vẫn còn một số process không thể dừng"
    fi
fi

# Tìm và kill các process Python app.py nếu có
PYTHON_PIDS=$(ps aux | grep "python3.*app.py" | grep -v grep | awk '{print $2}')
if [ ! -z "$PYTHON_PIDS" ]; then
    echo "🛑 Đang dừng các process Python app.py..."
    kill -9 $PYTHON_PIDS 2>/dev/null
    echo "✅ Đã dừng các process Python app.py"
fi

echo ""
echo "Hoàn thành!"
echo "=========================================="
