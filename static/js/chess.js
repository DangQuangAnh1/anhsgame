// Game cờ tướng - Chinese Chess
let board = [];
let currentPlayer = 'red'; // 'red' hoặc 'black'
let selectedCell = null;
let moveHistory = [];
let gameOver = false;

// Định nghĩa các quân cờ
const PIECES = {
    red: {
        king: '帥',
        advisor: '仕',
        elephant: '相',
        horse: '馬',
        rook: '車',
        cannon: '砲',
        pawn: '兵'
    },
    black: {
        king: '將',
        advisor: '士',
        elephant: '象',
        horse: '馬',
        rook: '車',
        cannon: '砲',
        pawn: '卒'
    }
};

// Khởi tạo bàn cờ
function initBoard() {
    board = Array(10).fill(null).map(() => Array(9).fill(null));
    
    // Đặt quân Đỏ (hàng 0-2)
    board[0][0] = {type: 'rook', color: 'red'};
    board[0][1] = {type: 'horse', color: 'red'};
    board[0][2] = {type: 'elephant', color: 'red'};
    board[0][3] = {type: 'advisor', color: 'red'};
    board[0][4] = {type: 'king', color: 'red'};
    board[0][5] = {type: 'advisor', color: 'red'};
    board[0][6] = {type: 'elephant', color: 'red'};
    board[0][7] = {type: 'horse', color: 'red'};
    board[0][8] = {type: 'rook', color: 'red'};
    board[2][1] = {type: 'cannon', color: 'red'};
    board[2][7] = {type: 'cannon', color: 'red'};
    board[3][0] = {type: 'pawn', color: 'red'};
    board[3][2] = {type: 'pawn', color: 'red'};
    board[3][4] = {type: 'pawn', color: 'red'};
    board[3][6] = {type: 'pawn', color: 'red'};
    board[3][8] = {type: 'pawn', color: 'red'};
    
    // Đặt quân Đen (hàng 7-9)
    board[9][0] = {type: 'rook', color: 'black'};
    board[9][1] = {type: 'horse', color: 'black'};
    board[9][2] = {type: 'elephant', color: 'black'};
    board[9][3] = {type: 'advisor', color: 'black'};
    board[9][4] = {type: 'king', color: 'black'};
    board[9][5] = {type: 'advisor', color: 'black'};
    board[9][6] = {type: 'elephant', color: 'black'};
    board[9][7] = {type: 'horse', color: 'black'};
    board[9][8] = {type: 'rook', color: 'black'};
    board[7][1] = {type: 'cannon', color: 'black'};
    board[7][7] = {type: 'cannon', color: 'black'};
    board[6][0] = {type: 'pawn', color: 'black'};
    board[6][2] = {type: 'pawn', color: 'black'};
    board[6][4] = {type: 'pawn', color: 'black'};
    board[6][6] = {type: 'pawn', color: 'black'};
    board[6][8] = {type: 'pawn', color: 'black'};
}

// Vẽ bàn cờ
function drawBoard() {
    const boardElement = document.getElementById('chessBoard');
    boardElement.innerHTML = '';
    
    for (let row = 0; row < 10; row++) {
        for (let col = 0; col < 9; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            
            // Xác định màu cell
            if ((row + col) % 2 === 0) {
                cell.classList.add('light');
            } else {
                cell.classList.add('dark');
            }
            
            // Sông (hàng 4 và 5)
            if (row === 4 || row === 5) {
                cell.classList.add('river');
            }
            
            // Đặt quân cờ
            const piece = board[row][col];
            if (piece) {
                const pieceElement = document.createElement('div');
                pieceElement.className = `piece ${piece.color}`;
                pieceElement.textContent = PIECES[piece.color][piece.type];
                pieceElement.dataset.row = row;
                pieceElement.dataset.col = col;
                cell.appendChild(pieceElement);
            }
            
            cell.dataset.row = row;
            cell.dataset.col = col;
            cell.addEventListener('click', () => handleCellClick(row, col));
            
            boardElement.appendChild(cell);
        }
    }
    
    updateGameStatus();
}

// Xử lý click vào ô
function handleCellClick(row, col) {
    if (gameOver) return;
    
    const piece = board[row][col];
    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    
    // Nếu đã chọn một quân và click vào ô trống hoặc quân đối phương
    if (selectedCell && (!piece || piece.color !== currentPlayer)) {
        const [selectedRow, selectedCol] = selectedCell;
        if (isValidMove(selectedRow, selectedCol, row, col)) {
            makeMove(selectedRow, selectedCol, row, col);
            clearSelection();
            switchPlayer();
        } else {
            clearSelection();
            if (piece && piece.color === currentPlayer) {
                selectCell(row, col);
            }
        }
    }
    // Nếu click vào quân của mình
    else if (piece && piece.color === currentPlayer) {
        selectCell(row, col);
    }
    // Nếu click vào ô trống hoặc quân đối phương mà chưa chọn quân
    else if (!selectedCell) {
        // Không làm gì
    }
}

// Chọn một ô
function selectCell(row, col) {
    clearSelection();
    selectedCell = [row, col];
    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    cell.classList.add('selected');
    
    // Hiển thị các nước đi có thể
    showPossibleMoves(row, col);
}

// Xóa selection
function clearSelection() {
    if (selectedCell) {
        const [row, col] = selectedCell;
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (cell) cell.classList.remove('selected');
    }
    
    // Xóa các possible moves
    document.querySelectorAll('.possible-move').forEach(cell => {
        cell.classList.remove('possible-move');
    });
    
    selectedCell = null;
}

// Hiển thị các nước đi có thể
function showPossibleMoves(row, col) {
    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
            if (isValidMove(row, col, r, c)) {
                const cell = document.querySelector(`[data-row="${r}"][data-col="${c}"]`);
                cell.classList.add('possible-move');
            }
        }
    }
}

// Kiểm tra nước đi hợp lệ
function isValidMove(fromRow, fromCol, toRow, toCol) {
    const piece = board[fromRow][fromCol];
    if (!piece) return false;
    
    // Không thể ăn quân cùng màu
    const targetPiece = board[toRow][toCol];
    if (targetPiece && targetPiece.color === piece.color) {
        return false;
    }
    
    // Kiểm tra theo từng loại quân
    switch (piece.type) {
        case 'king':
            return isValidKingMove(fromRow, fromCol, toRow, toCol, piece.color);
        case 'advisor':
            return isValidAdvisorMove(fromRow, fromCol, toRow, toCol, piece.color);
        case 'elephant':
            return isValidElephantMove(fromRow, fromCol, toRow, toCol, piece.color);
        case 'horse':
            return isValidHorseMove(fromRow, fromCol, toRow, toCol);
        case 'rook':
            return isValidRookMove(fromRow, fromCol, toRow, toCol);
        case 'cannon':
            return isValidCannonMove(fromRow, fromCol, toRow, toCol);
        case 'pawn':
            return isValidPawnMove(fromRow, fromCol, toRow, toCol, piece.color);
        default:
            return false;
    }
}

// Logic di chuyển Tướng
function isValidKingMove(fromRow, fromCol, toRow, toCol, color) {
    // Tướng chỉ ở trong cung (3x3)
    const palaceRows = color === 'red' ? [0, 1, 2] : [7, 8, 9];
    const palaceCols = [3, 4, 5];
    
    if (!palaceRows.includes(toRow) || !palaceCols.includes(toCol)) {
        return false;
    }
    
    // Chỉ di chuyển 1 ô theo chiều ngang hoặc dọc
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
}

// Logic di chuyển Sĩ
function isValidAdvisorMove(fromRow, fromCol, toRow, toCol, color) {
    const palaceRows = color === 'red' ? [0, 1, 2] : [7, 8, 9];
    const palaceCols = [3, 4, 5];
    
    if (!palaceRows.includes(toRow) || !palaceCols.includes(toCol)) {
        return false;
    }
    
    // Chỉ di chuyển chéo 1 ô
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    return rowDiff === 1 && colDiff === 1;
}

// Logic di chuyển Tượng
function isValidElephantMove(fromRow, fromCol, toRow, toCol, color) {
    // Tượng không được qua sông
    const allowedRows = color === 'red' ? [0, 1, 2, 3, 4] : [5, 6, 7, 8, 9];
    if (!allowedRows.includes(toRow)) {
        return false;
    }
    
    // Di chuyển chéo 2 ô, không bị chặn
    const rowDiff = toRow - fromRow;
    const colDiff = toCol - fromCol;
    
    if (Math.abs(rowDiff) !== 2 || Math.abs(colDiff) !== 2) {
        return false;
    }
    
    // Kiểm tra có bị chặn không
    const midRow = fromRow + rowDiff / 2;
    const midCol = fromCol + colDiff / 2;
    return !board[midRow][midCol];
}

// Logic di chuyển Mã
function isValidHorseMove(fromRow, fromCol, toRow, toCol) {
    const rowDiff = toRow - fromRow;
    const colDiff = toCol - fromCol;
    
    // Mã di chuyển theo hình chữ L
    const absRowDiff = Math.abs(rowDiff);
    const absColDiff = Math.abs(colDiff);
    
    if (!((absRowDiff === 2 && absColDiff === 1) || (absRowDiff === 1 && absColDiff === 2))) {
        return false;
    }
    
    // Kiểm tra có bị chặn chân không
    let blockRow, blockCol;
    if (absRowDiff === 2) {
        blockRow = fromRow + rowDiff / 2;
        blockCol = fromCol;
    } else {
        blockRow = fromRow;
        blockCol = fromCol + colDiff / 2;
    }
    
    return !board[blockRow][blockCol];
}

// Logic di chuyển Xe
function isValidRookMove(fromRow, fromCol, toRow, toCol) {
    // Xe di chuyển thẳng
    if (fromRow !== toRow && fromCol !== toCol) {
        return false;
    }
    
    // Kiểm tra có quân chặn đường không
    if (fromRow === toRow) {
        const start = Math.min(fromCol, toCol);
        const end = Math.max(fromCol, toCol);
        for (let c = start + 1; c < end; c++) {
            if (board[fromRow][c]) return false;
        }
    } else {
        const start = Math.min(fromRow, toRow);
        const end = Math.max(fromRow, toRow);
        for (let r = start + 1; r < end; r++) {
            if (board[r][fromCol]) return false;
        }
    }
    
    return true;
}

// Logic di chuyển Pháo
function isValidCannonMove(fromRow, fromCol, toRow, toCol) {
    // Pháo di chuyển thẳng
    if (fromRow !== toRow && fromCol !== toCol) {
        return false;
    }
    
    let pieceCount = 0;
    
    // Đếm số quân trên đường đi
    if (fromRow === toRow) {
        const start = Math.min(fromCol, toCol);
        const end = Math.max(fromCol, toCol);
        for (let c = start + 1; c < end; c++) {
            if (board[fromRow][c]) pieceCount++;
        }
    } else {
        const start = Math.min(fromRow, toRow);
        const end = Math.max(fromRow, toRow);
        for (let r = start + 1; r < end; r++) {
            if (board[r][fromCol]) pieceCount++;
        }
    }
    
    const targetPiece = board[toRow][toCol];
    
    // Nếu đích trống: không được có quân chặn
    if (!targetPiece) {
        return pieceCount === 0;
    }
    // Nếu đích có quân: phải có đúng 1 quân làm bàn đạp
    else {
        return pieceCount === 1;
    }
}

// Logic di chuyển Tốt
function isValidPawnMove(fromRow, fromCol, toRow, toCol, color) {
    const rowDiff = toRow - fromRow;
    const colDiff = Math.abs(toCol - fromCol);
    
    // Tốt Đỏ đi xuống, Tốt Đen đi lên
    if (color === 'red') {
        // Chưa qua sông: chỉ đi thẳng
        if (fromRow < 5) {
            return rowDiff === 1 && colDiff === 0;
        }
        // Đã qua sông: có thể đi thẳng hoặc ngang
        else {
            return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
        }
    } else {
        // Chưa qua sông: chỉ đi thẳng
        if (fromRow > 4) {
            return rowDiff === -1 && colDiff === 0;
        }
        // Đã qua sông: có thể đi thẳng hoặc ngang
        else {
            return (rowDiff === -1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
        }
    }
}

// Thực hiện nước đi
function makeMove(fromRow, fromCol, toRow, toCol) {
    const piece = board[fromRow][fromCol];
    const captured = board[toRow][toCol];
    
    // Lưu vào lịch sử
    moveHistory.push({
        from: [fromRow, fromCol],
        to: [toRow, toCol],
        piece: {...piece},
        captured: captured ? {...captured} : null,
        player: currentPlayer
    });
    
    // Di chuyển quân
    board[toRow][toCol] = piece;
    board[fromRow][fromCol] = null;
    
    // Kiểm tra chiếu bí
    if (isCheckmate(currentPlayer === 'red' ? 'black' : 'red')) {
        gameOver = true;
        alert(`${currentPlayer === 'red' ? 'Đỏ' : 'Đen'} thắng!`);
    }
    
    updateMoveHistory();
    drawBoard();
}

// Đổi lượt chơi
function switchPlayer() {
    currentPlayer = currentPlayer === 'red' ? 'black' : 'red';
    updateGameStatus();
}

// Cập nhật trạng thái game
function updateGameStatus() {
    document.getElementById('currentPlayer').textContent = currentPlayer === 'red' ? 'Đỏ' : 'Đen';
    document.getElementById('currentPlayer').style.color = currentPlayer === 'red' ? '#c9302c' : '#2c3e50';
    
    // Cập nhật trạng thái người chơi
    const redPlayer = document.getElementById('redPlayer');
    const blackPlayer = document.getElementById('blackPlayer');
    const redStatus = document.getElementById('redStatus');
    const blackStatus = document.getElementById('blackStatus');
    
    if (currentPlayer === 'red') {
        redPlayer.classList.add('active');
        blackPlayer.classList.remove('active');
        redStatus.textContent = 'Đang chơi';
        blackStatus.textContent = 'Chờ lượt';
    } else {
        blackPlayer.classList.add('active');
        redPlayer.classList.remove('active');
        blackStatus.textContent = 'Đang chơi';
        redStatus.textContent = 'Chờ lượt';
    }
}

// Cập nhật lịch sử nước đi
function updateMoveHistory() {
    const historyElement = document.getElementById('moveHistory');
    historyElement.innerHTML = '';
    
    moveHistory.forEach((move, index) => {
        const moveItem = document.createElement('div');
        moveItem.className = `move-item ${move.player}`;
        const fromPos = `${String.fromCharCode(97 + move.from[1])}${10 - move.from[0]}`;
        const toPos = `${String.fromCharCode(97 + move.to[1])}${10 - move.to[0]}`;
        moveItem.textContent = `${index + 1}. ${move.player === 'red' ? 'Đỏ' : 'Đen'}: ${fromPos} → ${toPos}`;
        if (move.captured) {
            moveItem.textContent += ` (Ăn ${PIECES[move.captured.color][move.captured.type]})`;
        }
        historyElement.appendChild(moveItem);
    });
    
    // Scroll xuống cuối
    historyElement.scrollTop = historyElement.scrollHeight;
}

// Kiểm tra chiếu bí (đơn giản)
function isCheckmate(color) {
    // Tìm vua
    let kingPos = null;
    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
            const piece = board[r][c];
            if (piece && piece.type === 'king' && piece.color === color) {
                kingPos = [r, c];
                break;
            }
        }
        if (kingPos) break;
    }
    
    if (!kingPos) return true;
    
    // Kiểm tra có bị chiếu không (đơn giản - chỉ kiểm tra vua có bị ăn không)
    // Logic đầy đủ sẽ phức tạp hơn
    return false;
}

// Chơi lại
function resetGame() {
    if (confirm('Bạn có chắc muốn chơi lại?')) {
        initBoard();
        currentPlayer = 'red';
        selectedCell = null;
        moveHistory = [];
        gameOver = false;
        drawBoard();
        updateMoveHistory();
    }
}

// Đi lại
function undoMove() {
    if (moveHistory.length === 0) {
        alert('Không có nước đi nào để đi lại!');
        return;
    }
    
    const lastMove = moveHistory.pop();
    const [fromRow, fromCol] = lastMove.from;
    const [toRow, toCol] = lastMove.to;
    
    // Khôi phục quân
    board[fromRow][fromCol] = lastMove.piece;
    board[toRow][toCol] = lastMove.captured;
    
    // Đổi lượt lại
    switchPlayer();
    
    drawBoard();
    updateMoveHistory();
}

// Khởi tạo game
initBoard();
drawBoard();
updateMoveHistory();
