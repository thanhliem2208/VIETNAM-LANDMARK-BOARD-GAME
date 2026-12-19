# VIETNAM LANDMARK BOARD GAME

> **Project Plan — Web-first Edition**  
> Phiên bản: `0.1.0`  
> Trạng thái: `Planning`  
> Ngày lập: `19/12/2026`  
> Nền tảng phát hành đầu tiên: **Web Browser**  
> Định hướng mở rộng: **PC → Android**

---

## 1. Tóm tắt dự án

**Vietnam Landmark Board Game** là game cờ tỷ phú 3D lấy cảm hứng từ danh lam thắng cảnh, di sản, kiến trúc và văn hóa Việt Nam. Người chơi di chuyển trên một bàn cờ theo hành trình xuyên Việt, thu thập địa danh, phát triển dịch vụ du lịch, hoàn thành nhiệm vụ và cạnh tranh tài sản với những người chơi khác.

Điểm nhận diện của trò chơi là bàn cờ 3D dạng **miniature diorama**: mỗi địa danh được thể hiện như một mô hình thu nhỏ có môi trường, hoạt ảnh và hiệu ứng riêng. Game ưu tiên cảm giác khám phá, màu sắc tươi sáng, giao diện dễ tiếp cận và luật chơi có chiều sâu vừa đủ.

### 1.1. Định hướng sản phẩm

| Hạng mục | Quyết định ban đầu |
|---|---|
| Tên dự án | Vietnam Landmark Board Game |
| Tên hiển thị tạm thời | Hành Trình Di Sản Việt Nam |
| Thể loại | Board Game / Strategy / Casual |
| Nền tảng đầu tiên | Web Browser |
| Nền tảng mở rộng | PC, Android |
| Đồ họa | Stylized 3D Miniature Diorama |
| Góc nhìn | Isometric / 3D Board Camera |
| Người chơi mỗi ván | 2–4 |
| Engine 3D | Babylon.js |
| Ngôn ngữ frontend | TypeScript |
| Backend định hướng | Laravel API |
| Database định hướng | MySQL |
| Công cụ tạo asset | Blender |

### 1.2. Nguyên tắc phát triển

1. **Web-first:** bản đầu tiên phải chạy trực tiếp trên trình duyệt, không yêu cầu cài ứng dụng.
2. **Gameplay trước nội dung lớn:** chứng minh vòng lặp chơi bằng một prototype nhỏ trước khi sản xuất đủ 24 địa danh.
3. **Tách logic khỏi engine:** luật chơi và kinh tế không phụ thuộc Babylon.js, DOM hoặc trình duyệt.
4. **Data-driven:** địa danh, nhân vật, thẻ bài, nhiệm vụ và cấu hình kinh tế phải được quản lý bằng dữ liệu.
5. **Mở rộng có kiểm soát:** chỉ triển khai backend, tài khoản và multiplayer online sau khi gameplay cốt lõi đã ổn định.
6. **Tối ưu theo ngân sách:** ưu tiên chất lượng hình ảnh có kiểm soát, tải asset theo nhu cầu và tối ưu hiệu suất trình duyệt.

---

## 2. Tầm nhìn và mục tiêu

### 2.1. Tầm nhìn

Tạo ra một trò chơi cờ tỷ phú hiện đại, có bản sắc Việt Nam rõ ràng, trong đó người chơi không chỉ mua bán địa danh mà còn khám phá các vùng miền thông qua những mô hình 3D sống động.

### 2.2. Mục tiêu sản phẩm

- Người chơi hiểu cách chơi trong vài phút đầu.
- Một ván chơi có nhịp độ rõ ràng, có quyết định chiến thuật và sự kiện bất ngờ.
- Mỗi khu vực địa lý có ngôn ngữ hình ảnh riêng.
- Mỗi địa danh quan trọng có ít nhất một chi tiết môi trường hoặc hoạt ảnh nhận diện.
- Game chạy ổn định trên các trình duyệt desktop hiện đại.
- Kiến trúc cho phép bổ sung PC và Android mà không phải viết lại toàn bộ luật chơi.

### 2.3. Không nằm trong mục tiêu của bản đầu

- Không xây dựng thế giới mở hoặc game nhập vai tự do.
- Không làm mô phỏng du lịch có quy mô bản đồ Việt Nam thực tế.
- Không sản xuất hàng trăm nhân vật, địa danh hoặc vật phẩm ngay từ đầu.
- Không triển khai xếp hạng cạnh tranh, bang hội, chat công khai hoặc hệ thống mùa giải trong MVP.
- Không yêu cầu blockchain, NFT hoặc giao dịch vật phẩm bằng tiền thật.

---

## 3. Đối tượng người chơi và trải nghiệm

### 3.1. Đối tượng mục tiêu

- Người thích game cờ tỷ phú, board game và game chiến thuật nhẹ.
- Người chơi phổ thông muốn giải trí nhanh trên trình duyệt.
- Người yêu thích cảnh đẹp, văn hóa và địa danh Việt Nam.
- Nhóm bạn hoặc gia đình muốn chơi luân phiên trên cùng thiết bị.

### 3.2. Trải nghiệm cốt lõi

Người chơi cần cảm nhận được ba điều:

1. **Khám phá:** mỗi lượt đi là cơ hội nhìn thấy một địa danh hoặc sự kiện mới.
2. **Phát triển:** sở hữu và nâng cấp các tuyến du lịch để tạo doanh thu.
3. **Cạnh tranh:** cân nhắc dùng tiền, đầu tư, trao đổi và phản ứng trước nước đi của đối thủ.

### 3.3. Thời lượng mục tiêu

| Chế độ | Thời lượng mục tiêu |
|---|---:|
| Quick Match | 10–20 phút |
| Classic | 25–45 phút |
| Tutorial | 3–5 phút |

Đây là mục tiêu thiết kế ban đầu, cần được kiểm tra bằng playtest và điều chỉnh.

---

## 4. Vòng lặp gameplay

### 4.1. Core loop

```text
Bắt đầu lượt
    ↓
Tung xúc xắc
    ↓
Di chuyển quân cờ
    ↓
Kích hoạt ô bàn cờ
    ↓
Mua / trả phí / nhận thưởng / thực hiện sự kiện
    ↓
Quản lý tiền và nâng cấp địa danh
    ↓
Kiểm tra nhiệm vụ và điều kiện kết thúc
    ↓
Chuyển lượt tiếp theo
```

### 4.2. Trình tự một lượt

1. Hệ thống xác nhận người chơi đang có quyền hành động.
2. Người chơi tung xúc xắc.
3. Kết quả xúc xắc được xác định bởi logic gameplay; animation chỉ hiển thị kết quả đó.
4. Quân cờ di chuyển qua các ô theo đường đi của bàn cờ.
5. Khi đến ô cuối, hệ thống kích hoạt hiệu ứng và xử lý loại ô.
6. Nếu cần quyết định, UI mở lựa chọn như mua địa danh, nâng cấp hoặc bỏ qua.
7. Hệ thống cập nhật tiền, quyền sở hữu, điểm danh tiếng và nhiệm vụ.
8. Lượt được đánh dấu hoàn tất và chuyển sang người tiếp theo.

### 4.3. Nguyên tắc xử lý lượt

- Chỉ một người chơi được thao tác trong một thời điểm.
- Mọi giao dịch phải được kiểm tra bởi gameplay core, không chỉ kiểm tra ở UI.
- Không cho phép mua địa danh nếu người chơi không đủ tiền.
- Không cho phép nâng cấp địa danh không thuộc quyền sở hữu của người chơi.
- Kết quả logic phải xác định trước hoặc độc lập với animation, tránh animation làm thay đổi kết quả game.
- Phải có trạng thái rõ ràng để xử lý tải lại trang hoặc mất kết nối ở các giai đoạn có backend.

---

## 5. Thiết kế bàn cờ

### 5.1. Quy mô mục tiêu

Bản đầy đủ dự kiến có **36 ô**. Bàn cờ được trình bày như một tuyến hành trình xuyên Việt trên một sân khấu 3D dạng diorama. Tuyến đường có thể uốn theo hình chữ S để gợi liên tưởng đến bản đồ Việt Nam, nhưng khoảng cách và thứ tự ô được tối ưu cho gameplay chứ không mô phỏng tỷ lệ địa lý thật.

| Nhóm ô | Số lượng dự kiến | Vai trò |
|---|---:|---|
| Ô bắt đầu hành trình | 1 | Nhận vốn / thưởng khi đi qua |
| Ô danh thắng | 24 | Mua, thu phí và nâng cấp |
| Ô thẻ hành trình | 4 | Rút thẻ sự kiện |
| Ô trạm giao thông | 3 | Di chuyển hoặc nhận lợi ích đặc biệt |
| Ô phí bảo tồn | 2 | Nộp phí theo luật |
| Ô lễ hội | 1 | Sự kiện khu vực |
| Ô nghỉ chân | 1 | Hiệu ứng nghỉ hoặc phần thưởng |
| **Tổng** | **36** | |

### 5.2. Phạm vi MVP

MVP không cần làm đủ 36 ô ngay lập tức. Bản prototype sử dụng **12 ô**, trong đó có 4 địa danh đại diện các phong cảnh khác nhau. Mục đích là kiểm chứng di chuyển, mua bán, thu phí, nâng cấp và nhịp độ một ván chơi.

### 5.3. Quy tắc bố trí địa danh

- Chia địa danh theo bốn vùng: Miền Bắc, Bắc Trung Bộ & Trung Bộ, Nam Trung Bộ & Tây Nguyên, Miền Nam.
- Mỗi vùng có màu nhận diện riêng nhưng phải đảm bảo độ tương phản và khả năng đọc.
- Địa danh trong cùng nhóm tạo thành bộ sưu tập có bonus khi sở hữu đủ bộ.
- Đường đi phải dễ quan sát từ góc camera chính.
- Không đặt popup hoặc hiệu ứng lớn che khuất toàn bộ bàn cờ quá lâu.

---

## 6. Danh mục địa danh

### 6.1. Danh sách đề xuất 24 địa danh

Danh sách này là nội dung đề xuất ban đầu, chưa phải danh mục pháp lý hoặc phân loại UNESCO. Trước khi phát hành, cần kiểm tra tên gọi, địa giới, tình trạng bảo tồn, quyền sử dụng hình ảnh và nội dung giới thiệu.

| Vùng | Địa danh | Đặc điểm hình ảnh gợi ý |
|---|---|---|
| Miền Bắc | Vịnh Hạ Long | Núi đá vôi, mặt biển, thuyền du lịch |
| Miền Bắc | Tràng An | Sông, núi đá vôi, thuyền nhỏ |
| Miền Bắc | Sa Pa – Fansipan | Ruộng bậc thang, mây, núi |
| Miền Bắc | Cao nguyên đá Đồng Văn | Cao nguyên đá, nhà trình tường |
| Miền Bắc | Thác Bản Giốc | Thác nước nhiều tầng, cây xanh |
| Miền Bắc | Hoàng thành Thăng Long | Cổng thành, kiến trúc cung đình |
| Trung Bộ | Phong Nha – Kẻ Bàng | Cửa hang, sông ngầm, núi karst |
| Trung Bộ | Thành nhà Hồ | Tường thành đá, cổng vòm |
| Trung Bộ | Cố đô Huế | Kinh thành, cổng, hồ và vườn |
| Trung Bộ | Đèo Hải Vân | Đường đèo, núi và biển |
| Trung Bộ | Phố cổ Hội An | Nhà vàng, đèn lồng, sông |
| Trung Bộ | Thánh địa Mỹ Sơn | Tháp Chăm, cây rừng |
| Nam Trung Bộ & Tây Nguyên | Bà Nà Hills – Cầu Vàng | Cầu, bàn tay đá, mây núi |
| Nam Trung Bộ & Tây Nguyên | Eo Gió | Vách đá và biển xanh |
| Nam Trung Bộ & Tây Nguyên | Gành Đá Đĩa | Khối đá bazan hình lăng trụ |
| Nam Trung Bộ & Tây Nguyên | Vịnh Nha Trang | Vịnh biển, đảo và thuyền |
| Nam Trung Bộ & Tây Nguyên | Đà Lạt | Hồ, rừng thông, hoa |
| Nam Trung Bộ & Tây Nguyên | Mũi Né | Đồi cát, biển và dừa |
| Miền Nam | Dinh Độc Lập | Công trình kiến trúc và sân vườn |
| Miền Nam | Bưu điện Trung tâm Sài Gòn | Mặt tiền vàng, đồng hồ, mái vòm |
| Miền Nam | Núi Bà Đen | Núi, tượng và mây |
| Miền Nam | Côn Đảo | Biển, đảo và rừng tự nhiên |
| Miền Nam | Chợ nổi Cái Răng | Ghe thuyền, sông và hàng hóa |
| Miền Nam | Mũi Cà Mau | Rừng ngập mặn, biển và cột mốc |

### 6.2. Quy chuẩn dữ liệu địa danh

Mỗi địa danh cần có các trường dữ liệu tối thiểu:

- `id`: định danh không đổi.
- `name`: tên hiển thị.
- `region`: vùng địa lý.
- `description`: mô tả ngắn.
- `assetKey`: khóa asset 3D.
- `purchasePrice`: giá mua.
- `baseToll`: phí cơ bản.
- `upgradeCosts`: chi phí từng cấp.
- `tollByLevel`: phí theo cấp.
- `collectionSet`: bộ sưu tập khu vực.
- `visualEffects`: các hiệu ứng riêng nếu có.

### 6.3. Quy chuẩn nội dung và hình ảnh

- Không gọi tất cả 24 địa danh là Di sản Thế giới UNESCO.
- Tên, mô tả và thông tin địa lý phải được biên tập và kiểm tra.
- Mô hình 3D là phiên bản nghệ thuật cách điệu, không thay thế mô tả khảo cứu chính xác.
- Không sao chép mô hình, ảnh, logo hoặc thiết kế thương mại khi chưa có quyền sử dụng.
- Với công trình, di tích hoặc khu bảo tồn, nâng cấp trong game nên đại diện cho dịch vụ hỗ trợ du lịch, không diễn tả việc xây dựng tùy tiện lên di tích.

---

## 7. Kinh tế và quyền sở hữu

### 7.1. Tài nguyên chính

- **Vàng:** đơn vị tiền tệ dùng để mua địa danh, trả phí và nâng cấp.
- **Danh tiếng:** điểm tiến trình thể hiện thành tích du lịch.
- **Huy hiệu vùng:** phần thưởng khi hoàn thành bộ sưu tập địa danh.

MVP có thể chỉ cần Vàng và Danh tiếng. Huy hiệu vùng có thể thêm khi hệ thống bộ sưu tập hoàn thiện.

### 7.2. Các cấp phát triển địa danh

| Cấp | Nâng cấp | Vai trò trong game |
|---:|---|---|
| 0 | Địa danh nguyên bản | Có phí cơ bản |
| 1 | Trung tâm thông tin | Tăng lượng khách / phí |
| 2 | Dịch vụ du lịch xanh | Tăng doanh thu |
| 3 | Trung tâm trải nghiệm văn hóa | Đạt mức doanh thu cao |

Tên cấp nâng cấp có thể thay đổi theo địa danh. Các nâng cấp mang tính trừu tượng về dịch vụ du lịch và không hàm ý can thiệp vào di tích được bảo vệ.

### 7.3. Bộ sưu tập vùng

Khi người chơi sở hữu đủ địa danh thuộc một nhóm vùng:

- Nhận bonus phí hoặc doanh thu.
- Nhận huy hiệu của vùng.
- Mở hiệu ứng trang trí bàn cờ.
- Mở nhiệm vụ du lịch tương ứng.

Công thức bonus và giá địa danh chưa khóa ở giai đoạn kế hoạch. Cần tạo bảng cân bằng riêng và kiểm tra bằng mô phỏng nhiều lượt chơi.

### 7.4. Điều kiện kết thúc

MVP nên có hai kiểu kết thúc:

1. **Classic:** kết thúc khi hết giới hạn lượt hoặc thời gian; người có tổng giá trị tài sản và điểm danh tiếng cao nhất chiến thắng.
2. **Elimination:** người chơi mất khả năng thanh toán và không thể xử lý nợ sẽ bị loại; trận kết thúc khi chỉ còn một người hoặc đạt giới hạn lượt.

Cần xác định rõ cách tính giá trị tài sản, nợ, tiền mặt và tài sản nâng cấp trước khi làm UI kết quả.

---

## 8. Nhân vật, thẻ và nhiệm vụ

### 8.1. Nhân vật MVP

MVP dùng 2 nhân vật để giảm khối lượng modeling và animation. Bản hoàn chỉnh dự kiến 4–6 nhân vật.

| Nhân vật | Vai trò kỹ năng dự kiến |
|---|---|
| Nhà thám hiểm | Có cơ hội nhận thưởng khi khám phá địa danh mới |
| Hướng dẫn viên | Có ưu đãi nhỏ về chi phí di chuyển hoặc phí dịch vụ |
| Nhà đầu tư | Có ưu đãi giới hạn khi nâng cấp |
| Đại sứ du lịch xanh | Nhận thưởng từ nhiệm vụ bảo tồn |

Kỹ năng phải giới hạn số lần hoặc có điều kiện kích hoạt rõ ràng, tránh nhân vật tạo lợi thế mất cân bằng.

### 8.2. Bộ thẻ MVP

MVP bắt đầu với khoảng 10 thẻ để kiểm thử:

- Thẻ Cơ hội: nhận tiền hoặc ưu đãi.
- Thẻ Thử thách: phát sinh chi phí hoặc yêu cầu xử lý tình huống.
- Thẻ Lễ hội: tăng lợi ích trong một vùng.
- Thẻ Hành trình: di chuyển hoặc ghé một địa danh cụ thể.

Bản đầy đủ hướng đến 40–60 thẻ, nhưng số lượng cuối cùng phụ thuộc vào playtest.

### 8.3. Nhiệm vụ

Nhiệm vụ nên dễ hiểu và có tiến trình rõ ràng:

- Ghé thăm một số địa danh trong cùng vùng.
- Sở hữu địa danh ở nhiều vùng.
- Nâng cấp một địa danh đến cấp nhất định.
- Thu thập bộ sưu tập.
- Hoàn thành hành trình có điều kiện.

Không nên đưa quá nhiều nhiệm vụ đồng thời lên màn hình trong MVP.

---

## 9. Định hướng đồ họa và âm thanh

### 9.1. Art direction

**Phong cách chính:** Stylized 3D Miniature Diorama.

Đặc trưng:

- Tỷ lệ mô hình thu nhỏ, hình khối rõ ràng.
- Màu sắc tươi sáng, có kiểm soát, tránh quá bão hòa.
- Vật liệu có cảm giác mềm mại nhưng vẫn phân biệt được gỗ, đá, nước, cây và mái ngói.
- Ánh sáng đẹp, bóng đổ rõ và có chiều sâu.
- Địa danh phải có silhouette dễ nhận ra ở kích thước nhỏ.
- UI hiện đại, dễ đọc và không che khuất cảnh 3D.

### 9.2. Camera

- Camera mặc định: isometric, nhìn toàn cảnh bàn cờ.
- Camera có thể pan và zoom có giới hạn.
- Khi đến địa danh: camera nhấn nhẹ vào ô hoặc mô hình, không làm gián đoạn quá lâu.
- Khi tung xúc xắc: có thể chuyển focus sang xúc xắc rồi trở lại bàn cờ.
- Có tùy chọn giảm chuyển động camera cho người dễ bị chóng mặt.

### 9.3. Hiệu ứng cần có

| Tình huống | Hiệu ứng |
|---|---|
| Tung xúc xắc | Lăn, va chạm, dừng, highlight kết quả |
| Di chuyển quân | Tween theo đường ô, hiệu ứng đáp xuống |
| Đến địa danh | Viền sáng hoặc marker chọn ô |
| Mua địa danh | Coin, ánh sáng, trạng thái sở hữu |
| Thu phí | Coin chuyển về người sở hữu, cập nhật số tiền |
| Nâng cấp | Mô hình dịch vụ xuất hiện, hiệu ứng hoàn tất |
| Nhận thưởng | Particle, âm thanh và bảng thông báo |
| Lễ hội | Đèn, cờ, pháo giấy hoặc hoạt động môi trường |

### 9.4. Quy tắc tối ưu đồ họa web

- Dùng định dạng glTF/GLB cho mô hình 3D.
- Dùng texture atlas khi hợp lý để giảm draw call.
- Hạn chế số lượng vật liệu và vật thể trong cảnh.
- Ưu tiên baked lighting cho cảnh nền tĩnh; chỉ dùng realtime lighting ở nơi thực sự cần.
- Dùng LOD hoặc phiên bản model đơn giản cho vật thể ở xa nếu cần.
- Tải asset theo khu vực hoặc theo màn hình; không tải toàn bộ tài nguyên ngay khi mở trang.
- Nén texture phù hợp với GPU và trình duyệt mục tiêu.
- Có tùy chọn chất lượng đồ họa thấp/trung bình/cao.
- Có fallback nếu WebGPU không hỗ trợ; cấu hình nền phải chạy được bằng WebGL 2.

---

## 10. Nền tảng và công nghệ

### 10.1. Web client

| Công nghệ | Trách nhiệm |
|---|---|
| TypeScript | Ngôn ngữ chính của client |
| Vite | Dev server và build tool |
| Babylon.js | Scene 3D, camera, material, animation, particle |
| HTML/CSS | Khung ứng dụng và thành phần giao diện |
| Tailwind CSS | Styling UI |
| Web Audio / Audio API | Âm thanh cơ bản; có thể dùng middleware sau |
| glTF / GLB | Định dạng asset 3D |

### 10.2. Backend

Backend Laravel được đưa vào khi cần tài khoản, lưu tiến trình và online multiplayer.

| Thành phần | Trách nhiệm |
|---|---|
| Laravel API | Tài khoản, dữ liệu người chơi, cấu hình và kết quả trận |
| MySQL | Lưu tài khoản, hồ sơ, tiến trình và lịch sử |
| WebSocket layer | Đồng bộ trạng thái trận đấu online ở giai đoạn sau |
| Redis (tùy chọn) | Cache, queue hoặc trạng thái realtime khi quy mô cần thiết |

### 10.3. Phân chia giai đoạn backend

- Prototype: không cần tài khoản hoặc backend; có thể lưu cài đặt và ván chơi thử trên local storage/IndexedDB.
- MVP web: có thể thêm API lưu hồ sơ và tiến trình nếu cần phát hành có tài khoản.
- Online: server phải xác thực lượt, hành động, giao dịch và kết quả; client không được tự quyết định trạng thái có giá trị cạnh tranh.

### 10.4. Đường mở rộng nền tảng

- **PC:** cân nhắc đóng gói web client bằng Tauri hoặc Electron sau khi bản web ổn định. Cần kiểm tra quyền truy cập file, cập nhật và hiệu suất.
- **Android:** cân nhắc PWA trước hoặc đóng gói bằng Capacitor. Cần tối ưu touch UI, bộ nhớ, kích thước asset, vòng đời ứng dụng và hiệu suất WebView.
- Không cam kết mọi tính năng web tự động tương thích native; mỗi nền tảng vẫn cần kiểm thử và adapter riêng.

---

## 11. Kiến trúc phần mềm

### 11.1. Nguyên tắc phân lớp

```text
Presentation Layer
    ├── UI / HUD / Popup
    └── Babylon.js Scene / Camera / VFX
              │
              ▼
Application Layer
    ├── Game Flow
    ├── Turn Controller
    └── Use Cases / Commands
              │
              ▼
Domain / Core Layer
    ├── Rules
    ├── Board State
    ├── Player State
    ├── Economy
    ├── Landmark Ownership
    └── Game Result
              │
              ▼
Infrastructure Layer
    ├── Local Save
    ├── API Client
    ├── Network Adapter
    └── Asset Loading
```

### 11.2. Quy tắc phụ thuộc

- `core` không import Babylon.js.
- `core` không thao tác trực tiếp với DOM.
- UI không tự sửa tiền hoặc quyền sở hữu; UI gửi command tới application/core.
- Babylon.js hiển thị animation dựa trên event hoặc state được core phát ra.
- API/network adapter không được chứa luật chơi trùng lặp không kiểm soát.
- Những thao tác quan trọng như mua, nâng cấp và trả phí phải có validation ở core; khi chơi online, server kiểm tra lại.

### 11.3. Modules chính

| Module | Trách nhiệm |
|---|---|
| `GameSession` | Trạng thái tổng thể ván chơi |
| `TurnSystem` | Luân phiên người chơi và trạng thái lượt |
| `BoardSystem` | Danh sách ô và đường đi |
| `DiceSystem` | Kết quả tung xúc xắc |
| `MovementSystem` | Tính toán vị trí đến |
| `PlayerSystem` | Tiền, vị trí, kỹ năng và trạng thái người chơi |
| `LandmarkSystem` | Sở hữu, giá và cấp nâng cấp |
| `EconomySystem` | Giao dịch, phí và phần thưởng |
| `CardSystem` | Rút và xử lý thẻ |
| `MissionSystem` | Điều kiện và tiến trình nhiệm vụ |
| `AISystem` | Quyết định của bot |
| `SaveSystem` | Lưu và tải ván chơi |
| `NetworkSystem` | Đồng bộ online ở giai đoạn sau |

### 11.4. Gợi ý cấu trúc thư mục

```text
VIETNAM_LANDMARK_GAME/
│
├── client/
│   ├── public/
│   │   └── assets/
│   │       ├── models/
│   │       ├── textures/
│   │       ├── audio/
│   │       ├── fonts/
│   │       └── icons/
│   │
│   ├── src/
│   │   ├── app/
│   │   ├── core/
│   │   │   ├── entities/
│   │   │   ├── rules/
│   │   │   ├── state/
│   │   │   ├── systems/
│   │   │   └── events/
│   │   ├── application/
│   │   ├── engine/
│   │   │   ├── scene/
│   │   │   ├── camera/
│   │   │   ├── animation/
│   │   │   ├── materials/
│   │   │   ├── effects/
│   │   │   └── loaders/
│   │   ├── gameplay/
│   │   ├── ui/
│   │   ├── data/
│   │   ├── platform/
│   │   ├── services/
│   │   └── styles/
│   │
│   └── tests/
│
├── server/
│   └── Laravel project (bổ sung ở giai đoạn backend)
│
├── assets-source/
│   ├── blender/
│   ├── references/
│   └── exports/
│
├── design/
│   ├── GDD/
│   ├── ART/
│   └── UI_UX/
│
├── docs/
│   ├── PROJECT_PLAN.md
│   ├── GAMEPLAY_RULES.md
│   ├── BOARD_DESIGN.md
│   ├── ECONOMY_BALANCE.md
│   ├── LANDMARK_CATALOG.md
│   ├── ART_GUIDELINES.md
│   ├── TECHNICAL_DESIGN.md
│   ├── DATA_SCHEMA.md
│   ├── ROADMAP.md
│   └── QA_PLAN.md
│
└── README.md
```

---

## 12. UI/UX và màn hình

### 12.1. Các màn hình chính

1. **Main Menu:** logo, chơi game, cài đặt, thông tin.
2. **Mode Select:** Solo, Local Multiplayer, Online (ẩn hoặc khóa nếu chưa triển khai).
3. **Lobby:** chọn nhân vật, số người chơi và cấu hình ván.
4. **Game Board:** bàn cờ 3D, avatar, tiền, lượt, xúc xắc và nhiệm vụ.
5. **Landmark Detail:** thông tin địa danh, giá, phí và nâng cấp.
6. **Card Result:** nội dung thẻ vừa rút và hành động tiếp theo.
7. **Pause / Settings:** âm lượng, chất lượng đồ họa, điều khiển và thoát ván.
8. **Game Result:** người thắng, tài sản, danh tiếng và thống kê.

### 12.2. Nguyên tắc UI

- Ưu tiên đọc rõ tên địa danh, tiền và trạng thái lượt.
- Không đặt quá nhiều nút ở cùng một khu vực.
- Popup hành động phải có nút xác nhận và hủy rõ ràng.
- Có hướng dẫn khi người chơi lần đầu gặp một loại ô.
- Tương thích chuột và bàn phím ở bản desktop web.
- Thiết kế responsive từ đầu; touch control và mobile browser được hoàn thiện ở một giai đoạn riêng.

---

## 13. MVP và tiêu chí nghiệm thu

### 13.1. Phạm vi MVP

| Thành phần | MVP |
|---|---|
| Nền tảng | Web desktop browser |
| Bàn cờ | 12 ô |
| Địa danh | 4 mô hình 3D mẫu |
| Người chơi | 2 người, trong đó có thể là 1 người + 1 AI |
| Nhân vật | 2 |
| Xúc xắc | 1 hệ thống xúc xắc 3D |
| Gameplay | Tung xúc xắc, di chuyển, mua, thu phí, nâng cấp |
| Sự kiện | Khoảng 10 thẻ đơn giản |
| Chế độ | Solo vs AI và/hoặc local pass-and-play |
| Lưu game | Lưu cục bộ ở mức prototype nếu cần |
| Online | Chưa triển khai trong MVP |

### 13.2. Tiêu chí nghiệm thu MVP

MVP được xem là đạt khi:

- Game mở được trên trình duyệt desktop mục tiêu mà không cần cài plugin.
- Scene 3D tải thành công và có trạng thái loading/lỗi rõ ràng.
- Người chơi có thể bắt đầu, hoàn thành và chơi lại một ván.
- Kết quả xúc xắc và di chuyển luôn nhất quán.
- Mua địa danh, thu phí và nâng cấp không tạo ra số dư sai.
- Không thể thực hiện hành động trái luật bằng cách bấm nhanh hoặc mở nhiều popup.
- Ván chơi có điều kiện kết thúc và màn hình kết quả.
- Có thể chơi ít nhất 10 ván thử liên tiếp mà không gặp lỗi chặn tiến trình.
- Không có lỗi console nghiêm trọng trong luồng chơi chính.
- Hiệu suất đạt mục tiêu đã thống nhất trên máy kiểm thử đại diện.

### 13.3. Mục tiêu hiệu năng ban đầu

Đây là mục tiêu kiểm thử, không phải cam kết cho mọi thiết bị:

| Mục tiêu | Chỉ tiêu ban đầu |
|---|---|
| Desktop | 60 FPS mục tiêu |
| Máy cấu hình thấp hơn | Có tùy chọn giảm chất lượng để giữ trải nghiệm ổn định |
| Mobile browser tương lai | 30–60 FPS tùy thiết bị |
| Tải màn chơi | Có loading progress và tải asset theo nhu cầu |
| Bộ nhớ | Tránh tải asset không cần thiết; giải phóng scene đúng cách |

---

## 14. Lộ trình phát triển

Lộ trình dưới đây là ước lượng theo đầu ra và có thể điều chỉnh tùy số người tham gia, thời gian làm việc và mức độ tự sản xuất asset 3D. Không nên xem đây là cam kết lịch phát hành cố định.

| Giai đoạn | Công việc chính | Đầu ra / Gate |
|---|---|---|
| 0. Pre-production | Chốt luật, scope, art direction, công nghệ, cấu trúc repo | Bộ tài liệu thiết kế và technical plan được duyệt |
| 1. Web foundation | Khởi tạo Vite, TypeScript, Babylon.js, scene, loading, camera | Web chạy được scene 3D mẫu |
| 2. Gameplay prototype | Core loop, board 12 ô, xúc xắc logic, di chuyển và lượt | Chơi được một vòng bằng placeholder |
| 3. Economy prototype | Mua, phí, nâng cấp, điều kiện kết thúc | Một ván cơ bản có thể hoàn thành |
| 4. Vertical slice | 4 địa danh có art 3D, UI, animation và âm thanh | Bản demo có chất lượng gần sản phẩm |
| 5. Content production | Mở rộng 36 ô, 24 địa danh, thẻ và nhiệm vụ | Nội dung bản đầy đủ |
| 6. AI & local play | Bot, local pass-and-play, cân bằng | Chế độ chơi offline ổn định |
| 7. Backend foundation | Tài khoản, save cloud, API, bảo mật cơ bản | Người chơi có hồ sơ và tiến trình server |
| 8. Online multiplayer | Room, đồng bộ lượt, reconnect, xác thực hành động | Chơi online ổn định |
| 9. Polish & release | QA, tối ưu, accessibility, analytics, triển khai web | Web release candidate |
| 10. Platform expansion | Đánh giá PWA/PC wrapper/Android wrapper | Kế hoạch build nền tảng tiếp theo |

### 14.1. Cổng kiểm soát quan trọng

- Không bắt đầu sản xuất 24 địa danh trước khi vertical slice được chấp thuận.
- Không bắt đầu multiplayer online trước khi luật chơi và state machine ổn định.
- Không tối ưu asset theo cảm tính; dùng profiling và thiết bị kiểm thử.
- Không mở rộng tính năng mới khi còn lỗi chặn luồng chơi chính.

---

## 15. Kiểm thử và đảm bảo chất lượng

### 15.1. Kiểm thử gameplay

- Tung xúc xắc ở mọi trạng thái lượt hợp lệ.
- Kiểm tra di chuyển qua ô bắt đầu và các ô đặc biệt.
- Kiểm tra mua địa danh đủ tiền/thiếu tiền.
- Kiểm tra thu phí với chủ sở hữu hợp lệ.
- Kiểm tra nâng cấp ở từng cấp và giới hạn cấp tối đa.
- Kiểm tra thẻ làm thay đổi tiền hoặc vị trí.
- Kiểm tra điều kiện thắng, thua và hòa nếu có.
- Kiểm tra lưu/tải ván không làm mất quyền sở hữu hoặc tiền.

### 15.2. Kiểm thử kỹ thuật

- Chrome và Edge trên desktop là nhóm ưu tiên ban đầu.
- Kiểm tra WebGL 2 và nhánh WebGPU tùy chọn.
- Kiểm tra resize cửa sổ, mất focus và quay lại tab.
- Kiểm tra tải asset lỗi hoặc mạng chậm.
- Kiểm tra giải phóng tài nguyên khi rời scene hoặc chơi lại.
- Theo dõi FPS, thời gian tải, bộ nhớ và lỗi console.

### 15.3. Playtest

Mỗi vòng playtest nên ghi nhận:

- Thời lượng ván.
- Số lượt trung bình.
- Tần suất người chơi hết tiền.
- Địa danh nào quá mạnh hoặc ít được mua.
- Số lần người chơi không hiểu phải làm gì.
- Cảm nhận về tốc độ animation và thời gian chờ.
- Mức độ dễ đọc của UI.

---

## 16. Rủi ro và phương án giảm thiểu

| Rủi ro | Tác động | Cách giảm thiểu |
|---|---|---|
| Phạm vi đồ họa quá lớn | Chậm tiến độ | Vertical slice 4 địa danh trước; dùng asset placeholder |
| Web 3D nặng | FPS thấp, tải lâu | GLB tối ưu, texture nén, asset streaming, quality settings |
| Logic game dính engine | Khó mở rộng nền tảng | Tách core domain khỏi Babylon.js ngay từ đầu |
| Luật kinh tế mất cân bằng | Ván chơi không vui | Data-driven balance và mô phỏng/playtest |
| Multiplayer quá phức tạp | Tăng thời gian và lỗi | Hoãn online đến sau MVP; server-authoritative khi triển khai |
| Asset không đồng nhất | Chất lượng hình ảnh thiếu nhất quán | Art bible, quy chuẩn scale, palette, polygon và texture |
| Nội dung địa danh thiếu chính xác | Giảm độ tin cậy | Kiểm tra nguồn, biên tập và ghi chú nội dung |
| Quyền sử dụng hình ảnh | Rủi ro pháp lý | Dùng model/texture tự tạo hoặc asset có giấy phép rõ ràng |
| Mở rộng PC/Android sớm | Phân tán nguồn lực | Chỉ đánh giá wrapper sau khi web release ổn định |

---

## 17. Quản lý dự án và quy trình làm việc

### 17.1. Quy tắc phát triển

- Mỗi tính năng phải có mục tiêu, phạm vi và tiêu chí hoàn thành.
- Không viết gameplay logic trực tiếp bên trong UI component.
- Không hard-code dữ liệu danh thắng trong nhiều nơi.
- Không để component 3D chịu trách nhiệm tính tiền hoặc xác định người thắng.
- Ưu tiên class/module có một trách nhiệm rõ ràng.
- Giữ code gọn, tên class và function thể hiện đúng vai trò.
- Mọi thay đổi luật chơi phải cập nhật tài liệu gameplay và test liên quan.
- Mọi asset đưa vào game phải có nguồn, giấy phép và trạng thái tối ưu rõ ràng.

### 17.2. Quy trình một tính năng

```text
Yêu cầu
  ↓
Mô tả hành vi và tiêu chí nghiệm thu
  ↓
Thiết kế dữ liệu / API / state nếu cần
  ↓
Triển khai core logic
  ↓
Viết test logic
  ↓
Kết nối UI và 3D presentation
  ↓
Kiểm thử trong game
  ↓
Cập nhật tài liệu
  ↓
Merge
```

### 17.3. Ưu tiên backlog

- **P0:** không thể thiếu để chơi được.
- **P1:** làm trải nghiệm tốt hơn và cần trước MVP release.
- **P2:** bổ sung sau MVP.
- **P3:** ý tưởng dài hạn, chưa cam kết triển khai.

---

## 18. Backlog khởi đầu

### P0 — Bắt buộc

- [ ] Chốt tên dự án và tên game tạm thời.
- [ ] Chốt luật chơi MVP.
- [ ] Chốt 12 ô bàn cờ prototype.
- [ ] Chọn 4 địa danh làm vertical slice.
- [ ] Khởi tạo repository và cấu trúc dự án.
- [ ] Tạo scene Babylon.js và camera isometric.
- [ ] Tạo board placeholder.
- [ ] Tạo core game state và turn system.
- [ ] Tạo dice logic và dice animation.
- [ ] Tạo movement system.
- [ ] Tạo mua địa danh, thu phí và nâng cấp.
- [ ] Tạo UI HUD và popup địa danh.
- [ ] Tạo điều kiện kết thúc ván.
- [ ] Viết test cho các luật cốt lõi.

### P1 — Trước MVP release

- [ ] Hoàn thiện 4 mô hình địa danh.
- [ ] Hoàn thiện 2 nhân vật.
- [ ] Thêm 10 thẻ sự kiện.
- [ ] Thêm AI cơ bản.
- [ ] Thêm local pass-and-play nếu phù hợp.
- [ ] Thêm âm thanh và VFX cơ bản.
- [ ] Thêm lưu/tải cục bộ.
- [ ] Thêm menu, cài đặt và màn hình kết quả.
- [ ] Kiểm thử hiệu năng và trình duyệt.

### P2 — Sau MVP

- [ ] Mở rộng bàn cờ lên 36 ô.
- [ ] Sản xuất đủ 24 địa danh.
- [ ] Hoàn thiện hệ thống nhiệm vụ và bộ sưu tập.
- [ ] Bổ sung tài khoản và lưu cloud.
- [ ] Bổ sung online multiplayer.
- [ ] Bổ sung hệ thống thống kê và bảng xếp hạng.
- [ ] Hoàn thiện responsive/touch cho mobile browser.

### P3 — Tương lai

- [ ] PWA hoặc bản cài desktop.
- [ ] PC wrapper.
- [ ] Android wrapper.
- [ ] Sự kiện theo mùa và nội dung mở rộng.
- [ ] Nhiều bàn cờ hoặc tuyến hành trình khác.

---

## 19. Các quyết định cần khóa trước khi bắt đầu code

Những điểm sau được xem là quyết định mặc định của plan. Có thể thay đổi trong pre-production nhưng phải ghi lại lý do:

| Quyết định | Mặc định |
|---|---|
| Nền tảng đầu tiên | Web desktop browser |
| Engine 3D | Babylon.js |
| Ngôn ngữ client | TypeScript |
| Build tool | Vite |
| Backend | Laravel, chỉ đưa vào khi cần persistence/account/online |
| Database | MySQL |
| Model 3D | Blender, export GLB |
| MVP board | 12 ô |
| Bản đầy đủ | 36 ô, 24 địa danh |
| MVP player | 2 người, hỗ trợ AI hoặc local play |
| Online multiplayer | Sau MVP |
| Art direction | Stylized 3D Miniature Diorama |
| Camera | Isometric |

### 19.1. Những câu hỏi thiết kế cần giải quyết trong GDD tiếp theo

1. Người chơi có thể giao dịch địa danh trực tiếp với nhau hay không?
2. Có đấu giá địa danh khi người chơi từ chối mua hay không?
3. Có cơ chế nợ, thế chấp hoặc phá sản không?
4. Một bộ sưu tập vùng cần sở hữu toàn bộ hay chỉ một số địa danh?
5. Quick Match kết thúc theo số lượt, thời gian hay mục tiêu điểm?
6. Người chơi bị loại có phải chờ đến khi ván kết thúc không?
7. AI có các cấp độ khó khác nhau hay chỉ một mức trong MVP?
8. Local Multiplayer có cần thiết ngay ở MVP hay chỉ làm Solo vs AI trước?

Các câu hỏi này cần được giải quyết bằng tài liệu gameplay và playtest, không nên để logic tùy ý trong lúc code.

---

## 20. Định nghĩa hoàn thành dự án giai đoạn Web

Bản Web Release Candidate được xem là đạt khi:

- Có Main Menu, Lobby, Game Board và Game Result hoàn chỉnh.
- Có đủ luật chơi đã công bố trong GDD.
- Có nội dung địa danh theo phạm vi phát hành đã chọn.
- Có AI hoặc chế độ chơi được công bố rõ ràng.
- Có xử lý lưu tiến trình phù hợp với phạm vi tài khoản.
- Có hướng dẫn chơi và trang thông tin quyền riêng tư nếu thu thập dữ liệu người dùng.
- Có kiểm thử trên các trình duyệt mục tiêu.
- Có kiểm thử bảo mật API nếu backend đã được triển khai.
- Có theo dõi lỗi và quy trình cập nhật bản web.
- Có tài liệu build, deploy, backup và khôi phục.
- Có danh sách asset cùng nguồn và giấy phép sử dụng.

---

## 21. Bước thực hiện ngay sau plan

Thứ tự công việc đề xuất:

1. Hoàn thiện `GAMEPLAY_RULES.md`: luật lượt, xúc xắc, mua bán, phí, nâng cấp, thẻ và kết thúc trận.
2. Hoàn thiện `BOARD_DESIGN.md`: sơ đồ 12 ô MVP và phương án mở rộng lên 36 ô.
3. Hoàn thiện `ECONOMY_BALANCE.md`: giá mua, phí, nâng cấp, vốn ban đầu và mô phỏng kinh tế.
4. Hoàn thiện `LANDMARK_CATALOG.md`: chọn 4 địa danh vertical slice và quy chuẩn dữ liệu cho 24 địa danh.
5. Hoàn thiện `ART_GUIDELINES.md`: phong cách, tỷ lệ, màu, polygon budget, texture và animation.
6. Hoàn thiện `TECHNICAL_DESIGN.md`: module, state flow, event, save và API boundary.
7. Sau khi các tài liệu được duyệt, mới bắt đầu dựng prototype Babylon.js.

**Nguyên tắc chốt:** Không sản xuất toàn bộ nội dung 3D và không triển khai multiplayer online trước khi một ván prototype hoàn chỉnh đã chạy ổn định trên web.

---

## Phụ lục A — Định nghĩa thuật ngữ

| Thuật ngữ | Ý nghĩa |
|---|---|
| MVP | Minimum Viable Product — phiên bản tối thiểu có thể chơi và đánh giá |
| Vertical Slice | Một lát cắt nhỏ nhưng thể hiện chất lượng và quy trình gần với sản phẩm cuối |
| Diorama | Mô hình cảnh vật thu nhỏ có bố cục như một sân khấu |
| Data-driven | Hành vi hoặc nội dung được điều khiển bởi dữ liệu cấu hình |
| Core gameplay | Vòng lặp và luật chơi quan trọng nhất |
| Server-authoritative | Server xác thực và quyết định trạng thái chính thức trong trận online |
| Asset | Mô hình, texture, âm thanh, animation hoặc tài nguyên game khác |
| GLB | Định dạng đóng gói tài nguyên glTF phổ biến cho 3D thời gian thực |

## Phụ lục B — Trạng thái tài liệu

| Tài liệu | Trạng thái |
|---|---|
| Project Plan | Draft 0.1.0 |
| Gameplay Rules | Chưa viết |
| Board Design | Chưa viết |
| Economy Balance | Chưa viết |
| Landmark Catalog | Danh sách sơ bộ |
| Art Guidelines | Định hướng sơ bộ |
| Technical Design | Định hướng sơ bộ |
| QA Plan | Khung ban đầu |

---

**Kết thúc tài liệu — Vietnam Landmark Board Game / Project Plan 0.1.0**
