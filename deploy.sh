#!/bin/bash

# Script deploy tự động cho VPS/Server

echo "=========================================="
echo "Deploy MovieStream Flask App"
echo "=========================================="

# Màu sắc
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Kiểm tra Python
if ! command -v python3 &> /dev/null; then
    echo -e "${YELLOW}Python3 chưa được cài đặt. Đang cài đặt...${NC}"
    sudo apt update
    sudo apt install python3 python3-pip python3-venv -y
fi

# Kiểm tra Git
if ! command -v git &> /dev/null; then
    echo -e "${YELLOW}Git chưa được cài đặt. Đang cài đặt...${NC}"
    sudo apt install git -y
fi

# Tạo thư mục project
PROJECT_DIR="/var/www/moviestream"
echo -e "${GREEN}Tạo thư mục project...${NC}"
sudo mkdir -p $PROJECT_DIR
sudo chown $USER:$USER $PROJECT_DIR

# Clone hoặc update code
if [ -d "$PROJECT_DIR/.git" ]; then
    echo -e "${GREEN}Đang cập nhật code...${NC}"
    cd $PROJECT_DIR
    git pull
else
    echo -e "${YELLOW}Vui lòng clone code vào $PROJECT_DIR trước${NC}"
    exit 1
fi

# Tạo virtual environment
if [ ! -d "$PROJECT_DIR/venv" ]; then
    echo -e "${GREEN}Tạo virtual environment...${NC}"
    python3 -m venv $PROJECT_DIR/venv
fi

# Activate venv và cài đặt dependencies
echo -e "${GREEN}Cài đặt dependencies...${NC}"
source $PROJECT_DIR/venv/bin/activate
pip install --upgrade pip
pip install -r $PROJECT_DIR/requirements.txt

# Tạo thư mục cần thiết
mkdir -p $PROJECT_DIR/static/css
mkdir -p $PROJECT_DIR/static/js

# Restart service
if systemctl is-active --quiet moviestream; then
    echo -e "${GREEN}Đang restart service...${NC}"
    sudo systemctl restart moviestream
else
    echo -e "${YELLOW}Service chưa được tạo. Vui lòng tạo systemd service trước.${NC}"
fi

echo -e "${GREEN}Deploy hoàn tất!${NC}"
echo "Kiểm tra status: sudo systemctl status moviestream"
echo "Xem logs: sudo journalctl -u moviestream -f"
