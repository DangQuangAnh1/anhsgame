# 🔧 Sửa lỗi Room không tồn tại

## Vấn đề:
Khi join room, bị lỗi "Room không tồn tại!"

## Nguyên nhân:
1. Room bị xóa khi server restart
2. Room bị xóa khi player disconnect
3. Vào trực tiếp URL `/game/chess/play/ROOM_ID` mà không qua trang room

## Giải pháp đã áp dụng:

### 1. Tự động tạo room nếu chưa tồn tại
- Khi join room mà room chưa tồn tại, tự động tạo room mới
- Player đầu tiên sẽ là Đỏ (đi trước)

### 2. Giữ room khi disconnect
- Room không bị xóa ngay khi player disconnect
- Giữ lại để cho phép reconnect

### 3. Lưu thông tin vào localStorage
- Lưu room_id và player_name vào localStorage
- Dùng lại khi reconnect

## Cách sử dụng:

### Người chơi 1:
1. Vào `/game/chess/room`
2. Nhập tên → Tạo Room
3. Chia sẻ mã room cho người chơi 2

### Người chơi 2:
1. Vào `/game/chess/room`
2. Nhập mã room và tên → Tham Gia
3. Tự động vào game

### Hoặc vào trực tiếp URL:
- Có thể vào trực tiếp `/game/chess/play/ROOM_ID`
- Nếu room chưa tồn tại, sẽ tự động tạo
- Player đầu tiên vào sẽ là Đỏ

## Debug:
- Mở Console (F12) để xem logs
- Server sẽ log: "Auto-creating room ..."
- Kiểm tra server logs để xem room nào đang tồn tại
