# Quy ước đặt phòng

Đối chiếu bố cục với `docs/design/rooms.png` và `docs/design/my-bookings.png`.

1. Thanh trên cùng có tên **Đặt phòng họp** và ba mục **Đặt phòng**, **Phòng họp**, **Lịch của tôi**; giữ màn đặt phòng cũ.
2. Nút chính dùng nền `#b3121b`; mục điều hướng hiện tại dùng chữ và gạch chân cùng màu.
3. Hiển thị ngày `DD/MM/YYYY` (14/12/2026); dữ liệu gửi và nhận vẫn là `YYYY-MM-DD` (2026-12-14).
4. Hai danh sách dùng thẻ trắng viền mảnh, bo góc trên nền nhạt, tối đa ba cột trên máy tính và một cột ở điện thoại, không dùng bảng.
5. **Phòng họp** cho chọn ngày; mỗi thẻ có tên, sức chứa và mọi khoảng giờ đã đặt của ngày đó (kể cả người khác), hoặc “Còn trống cả ngày”.
6. **Đặt phòng này** mở form với đúng phòng và ngày vừa chọn.
7. **Lịch của tôi** chỉ hiện lịch của Nam, không đăng nhập; không nhận nội dung trống hoặc chỉ có khoảng trắng; thẻ có nội dung, phòng, ngày, giờ và nhãn “Đã đặt” xanh hoặc “Đã hủy” xám.
8. Hỏi xác nhận trước khi hủy; từ chối thì lịch không đổi.
9. Hủy chỉ đổi trạng thái, không xóa: sau tải lại vẫn thấy thẻ “Đã hủy”, không còn nút hủy và đặt lại được khung giờ đó.
10. Thông báo thành công, lỗi và câu hỏi xác nhận dùng tiếng Việt.
11. Không có thao tác thêm, sửa hay xóa phòng.
12. Lấy phòng và lịch từ API, không chép tên, ảnh hoặc dữ liệu minh họa từ thiết kế (ví dụ “Ôn tập sprint”).
