# Hướng Dẫn Deploy Tet Li Xi

Hướng dẫn này sẽ giúp bạn deploy ứng dụng Tet Li Xi lên môi trường production sử dụng Docker và Docker Compose.

## 1. Yêu Cầu (Prerequisites)

Đảm bảo máy chủ của bạn đã cài đặt:
- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

## 2. Cấu Hình (Configuration)

### Backend Environment
Tạo file `.env` trong thư mục `server/` (nếu chưa có) và cập nhật thông tin database nếu cần.
Tuy nhiên, với setup Docker Compose hiện tại, `docker-compose.yml` đã tự động cấu hình `DATABASE_URL` để kết nối với container `db`.

**Lưu ý:**
- Mặc định MySQL password là `rootpassword`. Để bảo mật hơn, bạn nên thay đổi `MYSQL_ROOT_PASSWORD` trong `docker-compose.yml` và `DATABASE_URL` trong `docker-compose.yml` tương ứng.

## 3. Khởi Chạy (Deployment)

Tại thư mục gốc của dự án (nơi chứa file `docker-compose.yml`), chạy lệnh sau:

```bash
docker-compose up -d --build
```

Lệnh này sẽ:
1.  Build image cho Backend (`server/Dockerfile`).
2.  Build image cho Frontend (`client/Dockerfile`) - React sẽ được build và serve bằng Nginx.
3.  Kéo image MySQL.
4.  Khởi động tất cả các services.

### Kiểm Tra Trạng Thái

```bash
docker-compose ps
```

Bạn sẽ thấy 3 container đang chạy:
- `tetlixi-db-1`: Database MySQL (Port 3306)
- `tetlixi-server-1`: Backend API (Port 3000)
- `tetlixi-client-1`: Frontend Nginx (Port 80)

## 4. Truy Cập

- **Web App**: Truy cập vào IP hoặc domain của máy chủ (Port 80).
    - Ví dụ: `http://localhost` hoặc `http://your-server-ip`
- **Backend API**: `http://your-server-ip:3000`

## 5. Cập Nhật (Update)

Khi có code mới, bạn chỉ cần pull code về và chạy lại lệnh build:

```bash
git pull
docker-compose up -d --build
```

## 6. Sửa Lỗi Thường Gặp

### Database Connection Error
Nếu backend không kết nối được database ngay lập tức, hãy đợi vài giây vì MySQL cần thời gian khởi động. Docker Compose đã được cấu hình `restart: always` để tự động thử lại.

### Port Conflicts
Nếu port 80 hoặc 3000 đã bị chiếm dụng, hãy sửa file `docker-compose.yml`:
```yaml
ports:
  - "8080:80" # Map host port 8080 to container port 80
```
