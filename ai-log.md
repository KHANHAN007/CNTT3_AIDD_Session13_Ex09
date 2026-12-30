# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Đọc ex09/app/server/index.js và tests. Liệt kê các đường API, các ca đã có test và các ca còn thiếu. Đề xuất ít nhất ba ca có thể khóa hành vi hiện tại, ghi rõ đầu vào và phản hồi. Chỉ đọc, chưa viết test hay sửa mã. | Liệt kê các đường API và đề xuất bốn ca bổ sung. | Đối chiếu mã và test gốc, ghi bảng vào [answers.md](answers.md). |
| 2 | Trong ex09/app, viết test giữ hành vi hiện tại cho bốn ca bạn đề xuất (trùng toàn bộ chuỗi, POST hủy hai lần, đổi giờ JSON lỗi, GET rooms không ngày). Dùng tests/server-helper.js, chỉ thêm một file test mới, chạy npm test và lưu kết quả vào evidence/with-tests.txt. Không sửa mã ứng dụng hay commit. Báo kết quả. | Thêm tests/booking-contract.api.test.js với bốn ca. | Đọc assertion, xem 31 test đạt, commit riêng 76eb7c0. |
| 3 | Trong ex09/app, tách các đường GET/POST bookings, hủy và đổi giờ sang server/bookings.js. Giữ nguyên API, xử lý lỗi, thứ tự định tuyến và dữ liệu. Giữ giao diện, health và rooms trong index.js. Chỉ sửa hai file server, không sửa test hay hành vi lạ. Chạy npm test, báo kết quả, không commit. | Tách handleBookings và giữ đường dự phòng trong index.js. | Chạy lại 31 test, xem danh sách file, build và thao tác trên Chrome. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không thấy chỗ lệch trong các ca đã kiểm tra.
- Phát hiện bằng cách nào: Kiểm tra thứ tự commit và file đổi. Bốn ca mới chạy trước khi tách mã, commit refactor chỉ đổi hai file server.
- Đã xử lý và kiểm lại ra sao: Đối chiếu 31 test trước và sau refactor. Sau khi tải lại web, một lịch đơn và bốn buổi lặp đều hiện Đã hủy.

Không thấy chỗ lệch thì ghi rõ đã kiểm những gì và thấy gì.
