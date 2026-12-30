# Kiểm thử trước khi tách API lịch

Đọc `server/index.js` và bộ test ở `cea1445`. Bộ gốc có 20 ca API và 7 ca ngày giờ. Tôi chọn bốn ca để kiểm tra phản hồi ở các nhánh ít được kiểm tra, gồm cả đường lấy phòng mà biểu mẫu đặt lịch sử dụng.

| API | Đã kiểm tra | Trường hợp còn thiếu ở bản gốc |
|---|---|---|
| GET /api/health | Mã 200 sau JSON lỗi | **Nội dung ok: true** |
| GET /api/rooms | Khung đã đặt theo ngày | **Bỏ date**, thứ tự khung, loại lịch đã hủy |
| GET /api/bookings | Danh sách, truy vấn theo Nam, trạng thái sau hủy | Loại lịch người khác khi lọc owner, thứ tự ngày, giờ và ID |
| POST /api/bookings | Đặt đơn, dữ liệu sai, trùng giờ, giờ liền kề, phòng khác, lặp tuần, bỏ qua một phần xung đột | **Trùng toàn bộ chuỗi**, owner toàn khoảng trắng, weeks bằng 13 hoặc 2.5 |
| PATCH hoặc POST /api/bookings/:id/cancel | PATCH hủy đơn và chuỗi, bỏ qua buổi đã bắt đầu, ID thiếu, JSON lỗi | **POST không body và hủy lại**, chuỗi chỉ còn lịch quá khứ |
| PATCH /api/bookings/:id/reschedule | Thành công, trùng lịch, giờ sai, ID thiếu, lịch đã hủy hoặc đã bắt đầu | **JSON lỗi**, nội dung thành công và giờ mới khi đọc lại |
| Đường API lạ | Chưa có | 404 và thông báo “Không tìm thấy” |

## Bốn ca đã chọn

| Ca | Hành vi được khóa trong tests/booking-contract.api.test.js |
|---|---|
| Đặt lại chuỗi hai tuần với skipConflicts | HTTP 409, báo trùng tất cả các tuần, chỉ còn hai buổi ban đầu |
| POST hủy hai lần với body rỗng | Cả hai trả 200, lần đầu có ID trong cancelledIds, lần sau mảng rỗng |
| Đổi giờ với JSON sai cú pháp | HTTP 400, “Dữ liệu không hợp lệ”, health vẫn trả 200 và ok: true |
| Lấy phòng không ngày | HTTP 200, ba phòng theo ID, chỉ có id, name và capacity |

## Kết quả

| Mốc | Test đạt | Trượt | Bằng chứng |
|---|---:|---:|---|
| Bản gốc | 27 | 0 | [npm test](evidence/before-test.txt) |
| Thêm test, commit 76eb7c0 | 31 | 0 | [npm test](evidence/with-tests.txt) |
| Tách API, commit b03a741 | 31 | 0 | [npm test](evidence/after-test.txt) |

[Danh sách file](evidence/changes.txt) cho thấy commit refactor thêm `server/bookings.js` và sửa `server/index.js`. Tôi đọc cả hai file, kiểm tra đường gọi `handleBookings` và điều kiện `response.writableEnded` trước khi xử lý 404 hoặc trả giao diện.

Hai hành vi giữ nguyên trong refactor. Hủy lại vẫn trả 200 với danh sách ID trống. Khi hủy các buổi còn lại từ một buổi đã qua, trường status có thể là cancelled trong khi buổi đó vẫn booked. Giao diện dựa vào cancelledIds để cập nhật từng thẻ.

## Kiểm tra web

Chạy `npm run build`, mở Chrome bằng Playwright trên máy chủ cục bộ với SQLite riêng. [Nhật ký thao tác](evidence/web.txt) ghi phản hồi HTTP và nội dung thẻ sau khi tải lại.

| Thao tác | Kết quả |
|---|---|
| Đặt Họp đơn tại phòng Sen ngày 17/03/2027, 09:00–10:00. Chọn Hủy lịch rồi Xác nhận hủy. | Đặt 201, hủy 200. [Một thẻ Đã hủy](evidence/single.png) |
| Đặt Họp tuần cùng khung giờ, lặp bốn tuần. Chọn buổi đầu và Hủy các buổi còn lại. | Đặt 201, hủy 200. [Bốn thẻ Đã hủy](evidence/series.png) |
