# Light Sleigh: luật chơi

## Luật chính
Xe tự bay về phía trước. Người chơi chỉ có một hành động: **thả quà**.

1. Mỗi mức trọng lượng có một độ cao cân bằng. Xe luôn nhún về độ cao đó như treo trên lò xo.
2. Thả quà: nhẹ đi, giật lên một cú rồi ổn định ở mức cao hơn.
3. Nhặt quà (hộp treo dù): nặng thêm, chìm xuống. Có lúc gặp quà đôi, chìm rất mạnh.
4. Hết quà: xe tăng tốc bay lên và mất hút. Kịp vớ được một hộp quà trên đường thì thoát.

## Điều khiển
| Máy | Thả quà | Khác |
|---|---|---|
| PC | Space hoặc bấm chuột | M: tắt/bật tiếng |
| Điện thoại | Chạm bất kỳ đâu | Nút loa ở góc trên |

Thua thì chạm hoặc bấm Space để chơi lại ngay (sau 0,5 giây). Ẩn tab thì game tự dừng. Đêm đã mở được chọn lại ở menu.

## Trọng lượng và độ cao
Độ cao cân bằng = `LIFT_TOP - tổng trọng lượng x WEIGHT_STEP`. Bắt đầu với trọng lượng 6.

| Trọng lượng | Tình trạng |
|---|---|
| 1-2 | Sát mây, có cảnh báo, Moss thả dù tiếp tế |
| 3-7 | Vùng an toàn |
| 8-9 | Sát mái nhà, có cảnh báo |
| 10 trở lên | Quệt ống khói |

## Loại quà
Hộp nhặt sau cùng được thả trước.

| Quà | Nặng | Điểm | Từ đêm |
|---|---|---|---|
| Hộp nhỏ | 1 | 100 | 1 |
| Hộp to | 2 | 200 | 2 |
| Bánh trái cây của bà (Fruitcake) | 3 | 300 | 3 |

## Thả trúng ống khói
- Quà giữ đà bay của xe nên phải thả **trước** khi tới ống khói. Bay càng cao càng phải thả sớm.
- Vòng tròn trên mái cho biết quà sẽ rơi vào đâu, và sáng vàng khi trúng ống khói. Đêm 3 vòng này mờ hơn.
- Điểm = điểm quà x hệ số liên tiếp (x1 đến x5). Thả trượt thì về x1. Bỏ qua một nhà không mất hệ số.
- Mỗi nhà chỉ nhận một món. Thả thêm vào nhà đã sáng thì hộp quà bị bật ra ("FULL!"), mất quà nhưng không mất hệ số.

## Chướng ngại
| Ở dưới | Ở trên |
|---|---|
| Mái nhà, ống khói (đêm 1) | Ngỗng trời (đêm 2) |
| Cây thông, ăng-ten (đêm 2) | Mây bão có sét (đêm 3) |

Chạm là hỏng. Vùng va chạm nhỏ hơn hình vẽ một chút. Ngỗng và mây ở ngoài màn hình được báo trước bằng dấu chấm than ở mép phải, để màn dọc cũng kịp phản ứng.

- **Ngỗng** bay ngang tầm xe: thả quà để nhảy qua, hoặc nhặt quà để chui xuống.
- **Mây bão** hạ thấp trần bay: phải giữ xe đủ nặng. Chạm đáy mây thì xe tê điện, ở lại quá 0,4 giây mới cháy.

## Độ khó
| Đêm | Dài | Tốc độ | Nội dung |
|---|---|---|---|
| 1 First Flight | 60 giây | 230 | Nhà thấp, ống khói rộng. Dạy từng luật bằng cảnh chơi: thả, bay lên, nhặt, chìm xuống |
| 2 Goose Weather | 75 giây | 255 | Nhà cao, cây thông, ăng-ten, ngỗng, hộp to |
| 3 The Storm | 85 giây | 280 | Mây bão, bánh trái cây, thả món cuối cùng để kết thúc |

- Giữa mỗi đêm có một mốc. Thua sau mốc thì chơi lại từ mốc, giữ điểm lúc qua mốc.
- Qua mốc có vài câu thoại. Lúc đó thời gian gần như đứng lại, chạm chỉ để đọc tiếp và không thể thua. Mỗi lượt chơi chỉ kể một lần, và đợi lúc không có ngỗng ngay trước mặt mới kể.
- Cuối đêm 3 không còn quà để nhặt và không thể thua: thả hết, rồi tự tay thả món cuối cùng (+1000 điểm).
- Sau đó là lựa chọn cuối: chạm để thả túi thư (kết 2), hoặc không làm gì trong 8 giây để giữ túi (kết 1). Điểm không đổi theo kết.
- Quà tiếp tế tự điều chỉnh: gần hết quà, hoặc sắp gặp bão mà xe còn nhẹ, thì Moss thả dù ngay trước mặt. Quá nặng thì ngừng.
- Bản đồ từng đêm và mọi thông số nằm ở đầu phần script của `index.html`.
