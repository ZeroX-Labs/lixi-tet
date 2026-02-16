# Tet Li Xi (Lì Xì Tết) 🧧

Ứng dụng web lì xì online vui nhộn, cho phép tạo các đợt lì xì, chia sẻ qua link/QR code và nhận lì xì với các mệnh giá ngẫu nhiên.

## 🌟 Tính năng
1. **Tạo đợt Lì Xì (Batch)**:
   - Đặt tên, lời chúc, và hạn sử dụng.
   - Thiết lập nhiều mệnh giá khác nhau (Ví dụ: 10 bao 20k, 5 bao 50k, 1 bao 500k).
   - Hệ thống tự động xáo trộn và tạo token ngẫu nhiên.

2. **Chia sẻ**:
   - Tự động tạo Link và QR Code cho từng bao lì xì.
   - Admin Dashboard để quản lý: xem bao nào đã nhận, bao nào còn.

3. **Nhận Lì Xì (Redeem)**:
   - Giao diện mobile-first đẹp mắt.
   - Hiệu ứng mở bao lì xì.
   - Cơ chế bảo vệ: Mỗi bao chỉ nhận 1 lần, chống spam, atomic database transaction.

## 🛠 Công nghệ sử dụng
- **Minifrontend**: React (Vite), Ant Design, QR Code Generator.
- **Backend**: Node.js, Express.
- **Database**: MySQL, Prisma ORM.
- **Infrastructure**: Docker, Docker Compose.

## 🚀 Cài đặt và Chạy ứng dụng

### Cách 1: Sử dụng Docker (Khuyên dùng)
Yêu cầu: Đã cài đặt Docker và Docker Compose.

1. Clone repo hoặc tải code về.
2. Tại thư mục gốc, chạy lệnh:
   ```bash
   docker-compose up --build
   ```
3. Truy cập:
   - Web App: `http://localhost`
   - Database và Server sẽ tự động khởi tạo.

_Lưu ý: Dữ liệu database được lưu trong Docker volume `db_data`. Để reset, chạy `docker-compose down -v`._

### Cách 2: Chạy môi trường Dev (Local)

**Yêu cầu**: Node.js 18+, MySQL chạy local (hoặc qua Docker).

1. **Cấu hình Database**:
   - Tạo file `.env` trong thư mục `server`:
     ```env
     DATABASE_URL="mysql://user:password@localhost:3306/tetlixi"
     PORT=3000
     ```
   - Chạy migration:
     ```bash
     cd server
     npx prisma db push
     ```

2. **Chạy Backend**:
   ```bash
   cd server
   npm install
   npm run dev
   ```

3. **Chạy Frontend**:
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Truy cập `http://localhost:5173`. _Lưu ý cấu hình proxy trong vite.config.js nếu cần thiết để trỏ về backend port 3000._

## 📂 Cấu trúc dự án
```
.
├── client/                 # React Frontend
├── server/                 # Node.js Express Backend
│   ├── prisma/             # Schema & Database migrations
│   └── index.js            # Entry point
├── docker-compose.yml      # Orchestration
└── README.md
```

## 🔐 API Endpoints chính
- `POST /api/batches`: Tạo đợt lì xì.
- `GET /api/batches/:id`: Lấy thông tin & thống kê đợt lì xì.
- `GET /api/envelopes/:token`: Kiểm tra trạng thái phong bao.
- `POST /api/envelopes/:token/redeem`: Mở phong bao.
