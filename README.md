# Hành Trình Di Sản Việt Nam

MVP web của Vietnam Landmark Board Game. Chơi solo với máy hoặc luân phiên 2–4 người trên cùng thiết bị.

## Chạy dự án

Yêu cầu Node.js 22.18+ hoặc Node.js 24.

~~~sh
npm ci
npm run dev
~~~

Vite in địa chỉ local khi khởi động. Từ trang chủ, chọn **Vào bàn chơi** để chơi khách hoặc đăng ký để sử dụng **Tủ trang bị**. Tài khoản và ví Xu Di Sản được lưu ở `.game-data/accounts.sqlite`. Ván chơi và cài đặt được lưu trong trình duyệt.

~~~sh
npm test
npm run build
npm run preview
~~~

Chạy `npm run preview` để thử bản build cùng API tài khoản. Máy chủ chỉ phục vụ tệp tĩnh trong `dist/` sẽ hỗ trợ chơi khách. Tài khoản mới nhận bốn nhân vật, một xúc xắc và 900 xu. Quà hằng ngày là 250 xu, tính theo ngày UTC.

## Luật MVP

- Mỗi người bắt đầu với 2.200 vàng ở ván mới. Mỗi lượt tung một xúc xắc sáu mặt. Qua Xuất phát được 200 vàng.
- Mua địa danh chưa có chủ để cắm cờ cấp 0. Mỗi lượt được nâng cấp một địa danh của mình lên quầy đón khách, nhà nghỉ, khu nghỉ dưỡng rồi khách sạn cấp 4. Điểm biển chỉ cắm cờ. Mua hoặc nâng cấp thành công được 1 danh tiếng.
- Trong Luật Tour, sau khi trả phí ghé thăm, người chơi có thể mua lại địa danh cấp 0–3 với giá gấp đôi tổng tiền mua và nâng cấp. Khách sạn cấp 4 được bảo vệ khỏi mua lại và phá hủy.
- Có 10 thẻ hành trình. Mỗi thẻ được rút tối đa một lần trong một bộ. Thẻ di chuyển kích hoạt ô đích và có thể nhận thưởng qua Xuất phát.
- Ghé 3 địa danh khác nhau được 3 danh tiếng một lần. Nhà thám hiểm nhận 60 vàng khi ghé địa danh đầu tiên. Hướng dẫn viên được giảm tối đa 45 vàng lần đầu trả phí cho đối thủ.
- Sở hữu Vịnh Hạ Long, Biển Mỹ Khê, Vịnh Nha Trang và Đảo Phú Quốc sẽ thắng ngay. Sở hữu trọn một dãy cùng màu sẽ nhân đôi phí ghé thăm ở mọi cấp của các địa danh trong dãy.
- Ván nhanh và Cổ điển kết thúc sau 12 hoặc 20 vòng. Thiếu vàng thì phát sinh nợ. Vàng nhận sau đó được dùng để trả nợ trước. Trong chế độ Loại trực tiếp, người không đủ vàng để trả phí sẽ bị loại. Nếu ván còn tiếp tục, địa danh cấp 0–3 của người đó trở về trạng thái chưa có chủ. Khách sạn vẫn đứng trên bàn và ngừng thu phí. Ván kết thúc sau 28 vòng hoặc khi chỉ còn một người.
- Mỗi vòng gồm một lượt cho mỗi người còn chơi. Điểm bằng vàng trừ nợ, cộng giá mua và chi phí nâng cấp của tài sản, cộng 75 điểm cho mỗi danh tiếng. Khi nhiều người còn chơi cùng đạt điểm cao nhất, ván hòa.

### Bàn cờ và kinh tế

Bàn có 32 ô quanh bốn cạnh. Mỗi cạnh có một dãy địa danh thường cùng màu. Bốn điểm biển có màu xanh nước biển và điều kiện thắng riêng. Các ván 12 ô đã lưu được chuyển sang bàn mới, giữ vị trí, vàng và tài sản hiện có.

| Địa danh | Giá mua | Phí cấp 0–4 | Giá nâng cấp 1–4 |
|---|---:|---|---|
| Vịnh Hạ Long | 300 | 65 | — |
| Cố đô Huế | 340 | 75 / 130 / 205 / 295 / 440 | 130 / 180 / 230 / 340 |
| Đà Lạt | 320 | 70 / 120 / 195 / 280 / 415 | 120 / 170 / 225 / 320 |
| Chợ nổi Cái Răng | 280 | 60 / 110 / 175 / 255 / 365 | 110 / 150 / 210 / 280 |

## Mã nguồn và đồ họa

- `src/data.ts` chứa dữ liệu bàn cờ, địa danh, thẻ và cấu hình chế độ. `src/game.ts` xử lý luật và kiểm tra dữ liệu lưu độc lập với trình duyệt.
- `src/main.ts` điều phối giao diện, âm thanh và lưu cục bộ. `src/scene.ts` nhận kết quả từ logic để hiển thị bằng Three.js. Chế độ 2D dùng cùng bộ luật và tự bật khi WebGL không khả dụng.
- Mô hình low-poly được dựng bằng Three.js và âm thanh được tổng hợp bằng Web Audio. Font Inter và Playfair Display dùng giấy phép OFL. Lucide dùng giấy phép ISC.
- `tests/game.test.ts` kiểm tra mua, thu phí, nâng cấp, thẻ di chuyển, nợ, loại trực tiếp và dữ liệu lưu trong 30 ván mô phỏng. Cân bằng kinh tế, thời lượng và mục tiêu 60 FPS cần đo qua playtest trên thiết bị đại diện.
