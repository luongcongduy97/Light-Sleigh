# Light Sleigh: âm thanh

Tất cả tạo bằng code lúc chạy, không có file âm thanh. Tiếng chỉ bắt đầu sau lần chạm đầu tiên, tắt khi ẩn tab, có nút loa.

## Không khí
Hộp nhạc trong đêm tuyết, nghe sát tai như ASMR: **ấm, mềm, gần, hơi tinh nghịch, và có bầu trời sao ở phía sau.**

| Chất | Làm bằng gì |
|---|---|
| ASMR | Tuyết lạo xạo, giấy gói sột soạt, gỗ cọc cạch, lửa tí tách, giọng thì thầm. Mỗi hạt nhỏ có chỗ riêng quanh hai tai |
| Giáng sinh | Hộp nhạc, chuông xe trượt tuyết, chuông nhà thờ, đàn hạc, dàn đồng ca |
| Vui nhộn | Lò xo, còi trượt của xiếc, kèn "wah wah", ngỗng cười, đồ chơi chút chít |
| Vũ trụ | Ly thuỷ tinh, theremin, vang trời sao dài hơn 4 giây, tiếng vọng nảy qua lại hai tai |

Nhạc **nghe được trọng lượng**:
- Xe nặng: kèn tuba to lên, chuông nhỏ đi, âm sắc tối.
- Xe nhẹ: chuông, ly thuỷ tinh và đồng ca sáng lên, tuba gần như biến mất.

Trúng liên tiếp thì dàn nhạc dày thêm.

## Dựa trên nghiên cứu nào
| Điều học được | Dùng ở đâu |
|---|---|
| Dải quanh 5 kHz càng nhỏ thì càng râm ran dễ chịu, 40 đến 80 Hz đầy hơn thì càng tốt ([Terashima và cộng sự, 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11444235/)) | Khâu cuối trong `wire()`: bớt 5 dB ở 5 kHz, thêm 2,5 dB dưới 80 Hz |
| Chuông xe trượt tuyết là nhiều quả nhỏ va loạn, vang ở 2500, 5300, 6500, 8300, 9800 Hz ([mô hình của Perry Cook trong STK](https://github.com/thestk/stk/blob/master/src/Shakers.cpp)) | `jingle()` |
| Răng hộp nhạc và thanh chuông có hoạ âm lệch riêng (6,27 lần và 2,76 lần) | `INST.box`, `INST.glock` |
| Tiếng lặp y hệt nhau thì nhanh chán | Mỗi tiếng có vài bản, không phát trùng hai lần liền, cao độ lệch nhẹ |

## Giai điệu
Nhịp 3/4. A, B, C tự viết. D và S là hai giai điệu Giáng sinh cổ đã hết bản quyền. Dấu phẩy: hai nốt trong một phách.

```
A  B4 D5 F#5 | E5 -- D5  | G5 F#5 B4 | D5 -- -- | C5 E5 G5 | F#5 -- E5 | D5 A4 B4   | G4 -- --
   G           C           Em          D          C          D           D            G
B  E5 G5 B5  | A5 -- F#5 | G5 E5 C5  | D5 -- -- | E5 D5 C5 | B4 D5 G5  | A5 F#5 D5  | G5 -- --
   C           D           C           G          Am         G           D            G
C  E5 G5 B5  | A5 -- G5  | F#5 A5 D5 | E5 -- -- | C5 E5 A5 | G5 -- E5  | F#5 D#5 B4 | E5 -- --
   Em          Am          D           C          Am         Em          B            Em
D  "We Wish You a Merry Christmas", dân ca Anh, Sol trưởng, lấy đà bằng nốt D5
S  "Shchedryk" của Leontovych (1916), nét chuông bốn nốt lặp, Mi thứ
```

| Lúc | Bài | Tốc độ | Dàn nhạc |
|---|---|---|---|
| Menu | D A B | 96 | Hộp nhạc, đàn hạc rải, đồng ca, chuông xe |
| Đêm 1 | A B D | 112 | Thêm tuba, dây gảy, sáo đất hát bè |
| Đêm 2 | B A D | 124 | Thêm chổi quét, dây gảy dày hơn |
| Đêm 3 | C S | 138 | Mi thứ, trống đồ chơi, theremin, gió bão, tiếng điện rì rì khi tới gần mây |
| Hồi tưởng và kết | A B | 80 | Hộp nhạc, đàn hạc, đồng ca, nhiều sao lấp lánh |

Chơi lặp thì có thay đổi: thêm nốt láy, bè cao, vuốt đàn hạc khi sang đoạn. Đang có lời thoại thì nhạc lùi lại; thoại giữa lúc bay thì nhạc mờ như trong mơ.

## Hiệu ứng
Tiếng chuông của hiệu ứng luôn lấy nốt trong **hợp âm đang vang**, và rơi đúng **nhịp** của bản nhạc, nên chơi giỏi nghe như đang hoà tấu. Tiếng ở đâu trên màn hình thì vang ở phía tai đó.

| Khi nào | Âm thanh |
|---|---|
| Thả quà | Giấy sột soạt, gió vút, một nốt trượt lên quãng tám; quà càng nặng càng trầm và dài |
| Nhặt quà | "Bịch" êm trên tuyết, lò xo, chuông xe; quà to có tiếng gỗ kẽo kẹt |
| Trúng ống khói | "Ực" như nuốt, rồi chuông rải; trúng liên tiếp thì chuông cao dần, từ x5 có đồng ca và mưa sao. Nhà sáng có lửa lò sưởi tí tách |
| Nhà đã có quà | Lò xo nhỏ và tiếng chút chít |
| Thả trượt | Xì hơi và chút chít tụt giọng |
| Còn ít quà | Hai tiếng "tinh" nhỏ và nhịp tim khẽ, lặp thưa |
| Đâm | Tuyết, gỗ, chuông văng tung toé rồi kèn "wah wah". Cây: lá kim quét. Ăng-ten: bật tưng tưng và nhiễu sóng. Ngỗng: kêu, vỗ cánh, bay đi còn cười. Bão: phóng điện và sấm |
| Pip cắm đầu xuống tuyết | "Bịch" và chim hót quanh đầu |
| Bay mất | Còi trượt lên rất cao, im một nhịp, rồi "ting" |
| Ngỗng | Kêu nhỏ từ xa để báo trước, vỗ cánh khi lướt qua |
| Lời thoại | Âm tiết theo nguyên âm của chữ: Moss trầm ấm, Pip trong, tuần lộc rè qua bộ đàm. Lumi nói bằng thuỷ tinh: "Up?" đi lên, "Up." đi xuống, "Home." về hợp âm Sol |
| Achoo! | Cái hắt hơi thật, vì đó là manh mối quan trọng nhất của truyện |
| Mốc giữa đêm | Vuốt đàn hạc và chuông nhà thờ. Món đồ hiện ra: giấy mở. Đêm 3: gió xé rách lót túi |
| Qua đêm, hết truyện | Câu đầu của bài D chơi vội, rồi chuông nhà thờ |
| Hồi tưởng | Sao rơi từ phải sang trái; ôm em bé có đồng ca và nhịp tim; đá bỏ vào giày "cộc" |
| Lựa chọn | Nhịp tim và dây da kẽo kẹt, to dần khi Pip tuột tay |
| Kết 1 | Dù bung, đàn hạc đi xuống, "hự" khi đáp trúng Moss |
| Kết 2 | Giày bật ra, xe tan thành chuông đi lên, đồng ca khi ngôi sao ra đời, lá thư mang lại câu nhạc đầu của bài A |
| Thua | Nhạc nghẹt lại như nghe dưới tuyết, chơi lại thì mở ra |
| Sét, pháo hoa | Sấm lăn xa. Pháo hoa "bụp" êm rồi rào rào |
| Nút bấm | Gỗ gõ nhẹ và một chuông nhỏ |

## Nằm ở đâu trong `index.html`
| Muốn | Sửa ở |
|---|---|
| Chỉnh to nhỏ từng tiếng | `MIX`, bàn trộn: 1 là giữ nguyên |
| Đổi cách ghép một hiệu ứng | Hàm cùng tên trong `snd` |
| Nặn lại chất liệu một tiếng | `INST` (nhạc cụ) và `FOLEY` (hiệu ứng) trong `studio` |
| Đổi bài, tốc độ, dàn nhạc | `PART`, `SONG` |
| Độ vang | `ECHO` |

- `studio` tính sẵn hơn 150 mẫu ở luồng phụ, sau khi model 3D của màn hình đầu xong. Khoảng 38 MB bộ nhớ. Không có luồng phụ thì dựng dần giữa các khung hình.
- Nhạc nền khoảng -20 LUFS, hiệu ứng chính khoảng -17 đến -20, đỉnh dưới -2 dB. Thêm tiếng mới thì giữ quanh mức này.
- Quá nhiều tiếng cùng lúc thì nhạc nhường trước, hiệu ứng luôn còn chỗ. Mỗi hiệu ứng có thời gian nghỉ để không chồng tiếng.
