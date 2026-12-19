# Hành Trình Di Sản Việt Nam

MVP web của Vietnam Landmark Board Game. Chơi solo với máy hoặc luân phiên hai người trên cùng thiết bị.

## Chạy dự án

Yêu cầu Node.js 22.18+ hoặc Node.js 24.

~~~sh
npm ci
npm run dev
~~~

Vite in địa chỉ local khi khởi động. Dùng **Ván mới** để đổi đối thủ, luật kết thúc hoặc nhân vật. Ván và cài đặt được lưu trong trình duyệt.

~~~sh
npm test
npm run build
npm run preview
~~~

Thư mục `dist/` là bản build để phục vụ qua máy chủ HTTP tĩnh.

## Luật MVP

- Mỗi người bắt đầu với 1.500 vàng. Mỗi lượt tung một xúc xắc sáu mặt. Qua Xuất phát được 200 vàng.
- Người chơi có thể mua địa danh khi dừng tại ô chưa có chủ. Ghé ô của đối thủ thì trả phí theo cấp. Mỗi lượt được nâng cấp một địa danh do mình sở hữu, tối đa cấp 3. Mua hoặc nâng cấp thành công được 1 danh tiếng.
- Có 10 thẻ hành trình. Mỗi thẻ được rút tối đa một lần trong một bộ. Thẻ di chuyển kích hoạt ô đích và có thể nhận thưởng qua Xuất phát.
- Ghé 3 địa danh khác nhau được 3 danh tiếng một lần. Nhà thám hiểm nhận 60 vàng khi ghé địa danh đầu tiên. Hướng dẫn viên được giảm tối đa 45 vàng lần đầu trả phí cho đối thủ.
- Ván nhanh và Cổ điển kết thúc sau 8 hoặc 12 vòng. Thiếu vàng thì phát sinh nợ. Vàng nhận sau đó được dùng để trả nợ trước. Loại trực tiếp kết thúc sau 16 vòng hoặc ngay khi có người không đủ thanh toán.
- Mỗi vòng gồm một lượt cho mỗi người. Điểm bằng vàng trừ nợ, cộng giá mua và chi phí nâng cấp của tài sản, cộng 75 điểm cho mỗi danh tiếng. Bằng điểm thì hòa.

### Bàn cờ và kinh tế

Thứ tự 12 ô là Xuất phát → Vịnh Hạ Long → Thẻ hành trình → Ga đường sắt → Cố đô Huế → Phí bảo tồn → Thẻ hành trình → Đà Lạt → Lễ hội vùng → Bến sông → Chợ nổi Cái Răng → Trạm nghỉ. Ga và bến thưởng 80 vàng, lễ hội thưởng 120 vàng và 1 danh tiếng, trạm nghỉ thưởng 60 vàng. Phí bảo tồn là 100 vàng.

| Địa danh | Giá mua | Phí cấp 0–3 | Giá nâng cấp 1–3 |
|---|---:|---|---|
| Vịnh Hạ Long | 300 | 65 / 115 / 185 / 270 | 120 / 160 / 220 |
| Cố đô Huế | 340 | 75 / 130 / 205 / 295 | 130 / 180 / 230 |
| Đà Lạt | 320 | 70 / 120 / 195 / 280 | 120 / 170 / 225 |
| Chợ nổi Cái Răng | 280 | 60 / 110 / 175 / 255 | 110 / 150 / 210 |

## Mã nguồn và đồ họa

- `src/data.ts` chứa dữ liệu bàn cờ, địa danh, thẻ và cấu hình chế độ. `src/game.ts` xử lý luật và kiểm tra dữ liệu lưu độc lập với trình duyệt.
- `src/main.ts` điều phối giao diện, âm thanh và lưu cục bộ. `src/scene.ts` nhận kết quả từ logic để hiển thị bằng Three.js. Chế độ 2D dùng cùng bộ luật và tự bật khi WebGL không khả dụng.
- Mô hình low-poly được dựng bằng hình khối trong mã nguồn và âm thanh được tổng hợp bằng Web Audio. Bản này dùng Three.js và mô hình dựng từ mã. Tệp Blender/GLB, 36 ô và multiplayer online thuộc các giai đoạn sau. Font Inter và Playfair Display dùng giấy phép OFL. Lucide dùng giấy phép ISC.
- `tests/game.test.ts` kiểm tra mua, thu phí, nâng cấp, thẻ di chuyển, nợ, loại trực tiếp và dữ liệu lưu trong 30 ván mô phỏng. Cân bằng kinh tế, thời lượng và mục tiêu 60 FPS cần đo qua playtest trên thiết bị đại diện.
