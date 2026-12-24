# Light Sleigh: hình ảnh

Thế giới là model 3D dựng hoàn toàn bằng code, vẽ bằng WebGL2 thuần. Chữ và bảng điểm nằm trên một canvas 2D phủ lên trên. Không ảnh, không file model, không thư viện, không font tải ngoài: cả game vẫn là một file HTML.

## Phong cách
Đồ chơi Giáng sinh ban đêm: khối tròn mập, len, gỗ, vàng, sơn bóng, tuyết dày. Nền lạnh và tối, chỉ những thứ quan trọng mới ấm và sáng: ngôi sao, quà, cửa sổ đã có quà. **Càng chơi giỏi, thị trấn càng sáng.**

## Bảng màu
| Dùng cho | Mã màu |
|---|---|
| Trời trên / dưới | `#141236` / `#5a4a94` |
| Đồi xa / gần | `#38317a` / `#2a2560` |
| Tuyết | `#eef0ff`, bóng `#b9bdec` |
| Nhà tối | `#3a3470` và 3 màu gần đó, cửa sổ `#1d1a45` |
| Nhà sáng | cửa sổ `#ffcf6b`, quầng `#ff9d4d` |
| Xe | `#e8504f`, viền `#ffe2b8` |
| Lumi | `#ffe27a` |
| Khăn của Pip | `#35c2b0` |
| Quà | `#ff7a59` `#35c2b0` `#ffcf6b` `#b48cff` |

Nhà trong bản 3D dùng tông sáng hơn bảng trên (`WALL3`, `ROOF3`) vì còn bị ánh đêm làm tối đi.

Mỗi đêm đổi màu trời: đêm 1 tím trong, đêm 2 xanh lục có cực quang, đêm 3 chàm sẫm có chớp.

## Nhân vật
- **Xe:** thân sơn đỏ hình thuyền, viền và càng cong bằng vàng, phù hiệu phong thư, chuông nhỏ, đèn đuôi. Đống quà sau xe chính là đồng hồ trọng lượng, nhìn là biết còn bao nhiêu.
- **Pip:** đầu tròn, mũ len có quả bông, áo khoác xanh, túi thư, khăn len dài bay theo gió.
- **Lumi:** sao năm cánh bo tròn, có mặt, kéo xe bằng dây ruy băng. Xe nặng thì đổ mồ hôi, xe nhẹ thì cười và kéo thẳng lên. Mỗi đêm sáng yếu hơn một chút, về trời thì sáng lại.
- **Moss:** tuần lộc già trùm chăn, mắt lim dim, ngậm nhiệt kế. Mũi nâu bình thường. Từ đêm 3, khi đã nhận là nói dối, thì hết ngậm nhiệt kế.
- **Ngỗng:** thân tròn, cánh ba lớp lông vỗ thật, mỏ cam mở được, mặt cau có.

## Cảnh nền
Sao và trăng có mây mỏng trôi qua, dãy núi và hai lớp đồi thông trôi chậm hơn nhà, sương nằm dưới thung lũng. Trên đồi có 19 căn nhà nhỏ, cứ thắp được hai nhà thì thêm một căn ở xa sáng đèn. Tuyết là từng bông có chỗ đứng thật trong không gian: bông gần lướt nhanh và nhoè, bay nhanh thì kéo vệt. Trước nhà có hàng rào, hòm thư, bụi cây (chỉ trang trí, không va chạm). Màn dọc thấy thêm trời ở trên và đường phố có đèn, người tuyết, cây thông treo đèn ở dưới; vùng chơi giữ nguyên.

## Hoạt ảnh và phản hồi
| Lúc | Hình |
|---|---|
| Đang bay | Lumi kéo đuôi sao, càng xe để lại vệt sương, khăn và dây cương bay theo gió, đèn đuôi đung đưa |
| Thả quà | Xe co giãn, ngóc đầu lên, Pip vung tay, đống quà lắc lư, quà rơi có đuôi sáng |
| Nhặt quà | Hộp nảy vào đống quà, dù rỗng xẹp dần rồi bay đi |
| Trúng ống khói | Sóng xung kích bẻ cong hình, tia sáng, sao và pháo giấy, nhà nhún, tuyết rơi khỏi mái thành rèm, cửa sổ nhấp nháy rồi sáng, em bé bật lên vẫy tay, khói ống khói, Pip giơ tay, Lumi xoay một vòng |
| Trúng liên tiếp | Đuôi sao đổi màu dần, tới x5 thì thành cầu vồng và cực quang hiện ra |
| Thả trượt | Hộp bẹp trên mái, tuyết bắn |
| Đâm | Quà văng, nảy theo độ dốc của mái rồi nằm phẳng, xe trượt xuống mái, Pip cắm đầu xuống tuyết, sao quay vòng |
| Bay mất | Xe thu nhỏ dần, lóe thành một chấm sao |
| Đâm ngỗng | Lông bay lả tả, ngỗng bay tiếp, đội luôn mũ của Pip |
| Dính bão | Sét rẽ nhánh quanh xe, Pip và xe cháy đen bốc khói |
| Xe lướt gần cây | Cây uốn rồi bật lại, rũ tuyết |
| Qua mốc, qua đêm, kết | Pháo giấy, pháo hoa, ngôi sao trên cổng xoay |
| Mốc giữa đêm | Một món đồ hiện ra: lát bánh của Ada, bức vẽ cũ, lá thư của Moss |
| Hồi tưởng | Ba khung hình 2D không lời, phủ kín màn hình |
| Lựa chọn | Xe trên tầng mây, Pip tuột dần về đuôi xe |
| Kết 1, ở lại | Pip ôm túi rơi dù trúng Moss, xe rơi, Lumi nhìn xuống phố rồi bay lên |
| Kết 2, đi lên | Túi, giày và đá rơi xuống, xe tan thành sao, Pip hoá thành ngôi sao quấn khăn. Một mùa đông sau có lá thư sáng gửi Moss |

Bảng điểm cũng có lò xo: số chạy dần, ô trọng lượng nảy vào và rơi ra, chữ to rơi từng con. Chuyển cảnh khép lại thành hình ngôi sao.

## Hiệu ứng và vật lý phụ
Học từ game bể cá 3D. Tất cả nằm trong phần `FXE` của khối `D3` và **chỉ để nhìn**: không quyết định thắng thua, không dùng `rnd()` của bản đồ. Luật chơi chỉ gọi `show('tên', ...)`, hàm cùng tên trong `fx` lo phần hình.

| Phần | Việc |
|---|---|
| `emit()` | Pool 2048 hạt, 12 loại. CPU chỉ ghi một ô lúc sinh, GPU tự tính đường bay: lực cản, trọng lực, gió, chạm sàn |
| `ropeStep()` | Dây verlet cho khăn và hai dây cương |
| `sp()` | Lò xo giảm chấn cho đầu, tay, quả bông mũ, đèn, quà, nhà, cây, dù, máy quay |
| `strip()` | Dải sáng: đuôi sao, vệt quà, sét |
| `wind` | Một trường gió dùng chung cho tuyết, dù, cây, tuyết bay khỏi mái |
| `strike()` | Sét chân trời, chớp 2 đến 4 nhịp |
| `cam` | Mắt lệch nhẹ để thấy chiều sâu, mặt phẳng chơi z = 0 đứng yên nên không ảnh hưởng va chạm |
| Bước cuối | Quầng sáng, tia trăng, sóng xung kích, lệch màu khi va chạm, chỉnh màu theo đêm |

## Cách dựng model
Học từ game bể cá 3D: nặn khối, nướng bóng vào đỉnh, phủ tuyết bằng lớp riêng. Mã nằm trong khối `D3` của `index.html`.

| Phần | Việc |
|---|---|
| Bộ dựng hình (`forge`) | `lathe` tiện tròn, `tube` ống theo đường cong, `block` hộp vát cạnh, `net` nặn bằng hàm khoảng cách (SDF) cho đầu, thân thú, mây, tuyết |
| `BUILD.<tên>` | Mỗi hàm dựng một model. Muốn sửa hình thì sửa ở đây |
| Màu đỉnh | Mang sẵn màu, bóng khuất, chất liệu, độ sáng, kênh đổi màu (quà, tường, mái) |
| Chất liệu | Len, gỗ, gạch, vàng, sơn, giấy gói, lông, da, tuyết lấp lánh: hoa văn tính trong shader, không dùng ảnh |
| `scene()` | Đọc trạng thái của game rồi đặt model vào chỗ |
| Ánh sáng | Ánh trăng có bóng đổ, ánh trời xanh, đèn điểm từ Lumi, đèn đường và nhà đã sáng, quầng sáng quanh vật phát sáng |

- Mặt phẳng z = 0 trùng khít toạ độ luật chơi, nên vùng va chạm không phụ thuộc hình vẽ.
- Model được dựng ở luồng phụ, màn hình đầu chỉ chờ những món cần dùng ngay.
- Máy yếu: tự hạ độ nét 3D, yếu nữa thì bỏ bóng đổ, bỏ tia trăng và giảm nửa số hạt. Điện thoại dùng ít bông tuyết hơn. Không có WebGL2 thì dùng bản vẽ Canvas 2D cũ (xem thử bằng `?2d` ở cuối địa chỉ).

Máy bật chế độ giảm chuyển động thì tắt rung, phóng, sóng xung kích, chớp và chữ nảy; chuyển cảnh chỉ mờ dần.
