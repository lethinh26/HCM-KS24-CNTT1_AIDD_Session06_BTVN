# So sánh lượt A và lượt B

Hai agent độc lập nhận cùng câu giao việc trên hai bản sao của ứng dụng mẫu. A không có quy ước; B có [AGENTS.md](../../AGENTS.md) và [ảnh thiết kế](../design/). Ảnh chụp trước khi thêm lịch thử, cùng kích thước 1280 × 731.

> Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.

| Màn | Lượt A | Lượt B |
|---|---|---|
| Phòng họp | ![Phòng A](rooms-a.png) | ![Phòng B](rooms-b.png) |
| Lịch của tôi | ![Lịch A](my-bookings-a.png) | ![Lịch B](my-bookings-b.png) |

## Đối chiếu

Chỉ tính đạt nếu đáp ứng cả dòng. Cột B ghi kết quả trước khi sửa lỗi; mục 7 được làm rõ sau khi kiểm thử.

| # | Quyết định | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Tên ứng dụng, ba mục, giữ form cũ | Chuyển giữa các màn | Chưa đạt | Đạt | A gộp form vào Phòng họp, B có mục Đặt phòng riêng. |
| 2 | Nút chính và mục đang chọn đỏ #b3121b, có gạch chân | Xem màu nút và thanh điều hướng | Chưa đạt | Đạt | A xanh #07675d; B rgb(179, 18, 27). |
| 3 | Ngày hiển thị DD/MM/YYYY, dữ liệu YYYY-MM-DD | So ngày trên lịch với phản hồi API | Đạt | Đạt | Họp nhóm tuần: 14/12/2026, dữ liệu 2026-12-14. |
| 4 | Thẻ trắng bo góc, tối đa ba cột, điện thoại một cột | Xem hai danh sách và thu hẹp cửa sổ | Chưa đạt | Đạt | A cho phép hai thẻ phòng cạnh nhau ở 375px; B chuyển một cột dưới 700px. |
| 5 | Chọn ngày, xem sức chứa và giờ bận của mọi người | Xem ngày 14/12/2026 | Chưa đạt | Đạt | A chỉ có sức chứa. B hiện Trúc bận 13:30–14:30 và Mai trống cả ngày. |
| 6 | Đặt phòng này chuyển đúng phòng và ngày | Chọn 15/12 rồi bấm từng phòng | Chưa đạt | Đạt | A chỉ chọn phòng. B giữ 15/12 khi mở form Sen, Mai và Trúc. |
| 7 | Chỉ lịch Nam, đủ thông tin và nhãn trạng thái, nội dung không trống | Mở lịch, kiểm tra nhãn và thử nội dung ba dấu cách | Chưa đạt | Chưa đạt → Đạt | Cả hai ẩn lịch Hà. A thiếu nhãn. B có nhãn nhưng ban đầu tạo được thẻ không có tiêu đề. |
| 8 | Xác nhận trước khi hủy | Bấm Hủy lịch rồi từ chối | Đạt | Đạt | Lịch thử vẫn còn ở cả hai bản. |
| 9 | Giữ thẻ đã hủy, bỏ nút hủy, cho đặt lại | Xác nhận hủy, tải lại, xem lịch | Chưa đạt | Đạt | A lưu thời điểm hủy nhưng ẩn thẻ. B giữ thẻ xám, không còn nút hủy. Kiểm thử API xác nhận đặt lại được. |
| 10 | Thông báo bằng tiếng Việt | Đặt, đặt trùng, hủy | Đạt | Đạt | Cả hai báo “Phòng đã có người đặt trong giờ này”. |
| 11 | Không thêm, sửa, xóa phòng | Xem thao tác trên thẻ | Đạt | Đạt | Chỉ chọn hoặc đặt phòng. |
| 12 | Dữ liệu thật từ API, không chép mẫu | So với dữ liệu ban đầu rồi tạo lịch mới | Đạt | Đạt | Hai lịch của Nam, không có “Ôn tập sprint”; lịch mới xuất hiện sau khi đặt. |

## Ghi nhanh cả hai lượt

- Form cũ: A thay danh sách chọn phòng bằng thẻ, B giữ form riêng. Cả hai đặt được và chặn trùng giờ.
- Ngoài yêu cầu: A tự chọn màu xanh và gộp màn; B dùng địa chỉ `#book`, `#rooms`, `#mine` để tải lại đúng màn.
- Sửa B: nhập ba dấu cách từng tạo lịch không có tiêu đề. Bổ sung mục 7, chặn ở API và kiểm lại bằng [kiểm thử hồi quy](../../server/api.test.js) với kết quả HTTP 400, không chiếm giờ.

## Kết luận

- A đạt **6/12**; B đạt **11/12** trước sửa và **12/12** sau sửa.
- Câu giao việc không nói màu thương hiệu, cách hiển thị lịch đã hủy hay việc chuyển ngày từ thẻ phòng sang form.
- Điểm khác biệt rõ nhất là sau khi hủy: ở A người dùng không còn thấy lịch, còn ở B họ vẫn tra được lịch sử.
- Quy ước “thẻ có nội dung” chưa đủ rõ với trường hợp chỉ nhập khoảng trắng, nên nhóm bổ sung điều kiện kiểm tra cụ thể.
