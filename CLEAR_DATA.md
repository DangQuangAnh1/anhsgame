# Hướng dẫn xóa dữ liệu game

Có nhiều cách để xóa dữ liệu game:

## Cách 1: Xóa từ trong game (Khuyến nghị)

1. Vào game: http://127.0.0.1:5000/game
2. Nhấn nút **"🔄 Tạo lại"**
3. Xác nhận xóa

## Cách 2: Sử dụng trang xóa dữ liệu

1. Truy cập: http://127.0.0.1:5000/clear
2. Xem thông tin dữ liệu hiện tại
3. Nhấn nút **"🗑️ Xóa tất cả dữ liệu"**
4. Xác nhận

## Cách 3: Xóa từ Console trình duyệt

1. Mở game trong trình duyệt
2. Nhấn `F12` để mở Developer Tools
3. Vào tab **Console**
4. Gõ lệnh:
```javascript
localStorage.removeItem('pet');
```
5. Nhấn Enter
6. Refresh trang (F5)

## Cách 4: Xóa từ Application/Storage (Chrome/Firefox)

### Chrome/Edge:
1. Nhấn `F12` → Tab **Application**
2. Bên trái, chọn **Local Storage** → `http://127.0.0.1:5000`
3. Click chuột phải vào key `pet` → **Delete**
4. Hoặc click **Clear All**

### Firefox:
1. Nhấn `F12` → Tab **Storage**
2. Chọn **Local Storage** → `http://127.0.0.1:5000`
3. Click chuột phải vào key `pet` → **Delete**
4. Hoặc click **Clear All**

## Cách 5: Xóa toàn bộ dữ liệu trình duyệt

⚠️ **Cảnh báo**: Sẽ xóa TẤT CẢ dữ liệu của website trong trình duyệt!

### Chrome/Edge:
1. Settings → Privacy and security → Clear browsing data
2. Chọn "Cookies and other site data"
3. Chọn thời gian
4. Click "Clear data"

### Firefox:
1. Settings → Privacy & Security
2. Cookies and Site Data → Clear Data
3. Chọn "Cookies and Site Data"
4. Click "Clear"

## Lưu ý

- Dữ liệu được lưu trong **localStorage** của trình duyệt
- Mỗi trình duyệt có dữ liệu riêng biệt
- Xóa dữ liệu sẽ **mất vĩnh viễn** và không thể khôi phục
- Nếu muốn backup, có thể copy dữ liệu từ Console:
```javascript
// Backup
const backup = localStorage.getItem('pet');
console.log(backup);

// Restore (sau khi xóa)
localStorage.setItem('pet', backup);
```
