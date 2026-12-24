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
- **Lumi:** sao năm cánh bo tròn, có mặt, kéo xe bằng dây ruy băng. Xe nặng thì đổ mồ hôi, xe nhẹ thì cười và kéo thẳng lên.
- **Moss:** tuần lộc già trùm chăn, mắt lim dim, ngậm nhiệt kế. Mũi nâu bình thường.
- **Ngỗng:** thân tròn, cánh ba lớp lông vỗ thật, mỏ cam mở được, mặt cau có.

## Cảnh nền
Sao và trăng, dãy núi và hai lớp đồi thông trôi chậm hơn nhà, tuyết rơi nhiều lớp xa gần. Trước nhà có hàng rào, hòm thư, bụi cây (chỉ trang trí, không va chạm). Màn dọc thấy thêm trời ở trên và đường phố có đèn, người tuyết, cây thông treo đèn ở dưới; vùng chơi giữ nguyên.

## Hoạt ảnh và phản hồi
| Lúc | Hình |
|---|---|
| Thả quà | Xe co giãn, ngóc đầu lên, đống quà rung |
| Trúng ống khói | Ống khói phình ra nuốt quà, pháo giấy, cửa sổ và dây đèn bật sáng, có em bé vẫy tay, số điểm nảy lên |
| Thả trượt | Hộp bẹp trên mái, tuyết bắn |
| Đâm | Quà văng tung tóe, Pip cắm đầu xuống tuyết, hai chân ngọ nguậy |
| Bay mất | Xe thu nhỏ dần, lóe thành một chấm sao |
| Đâm ngỗng | Ngỗng bay tiếp, đội luôn mũ của Pip |
| Dính bão | Pip và xe cháy đen, tóc dựng |
| Đoạn kết | Máy quay bay lên xuyên mây, Lumi về chỗ giữa các vì sao, Pip rơi dù trúng Moss |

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
- Máy yếu: tự hạ độ nét 3D, yếu nữa thì bỏ bóng đổ. Không có WebGL2 thì dùng bản vẽ Canvas 2D cũ (xem thử bằng `?2d` ở cuối địa chỉ).

Máy bật chế độ giảm chuyển động thì tắt rung màn hình.
