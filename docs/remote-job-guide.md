# Hướng dẫn tìm việc remote: LinkedIn, GitHub và Search Console

Trang web đã nói rõ bạn tìm việc Fullstack remote (UTC+7). Hướng dẫn này giúp LinkedIn và GitHub nói đúng điều đó và cùng trỏ về site, rồi chỉ cách xem kết quả. Nhà tuyển dụng remote tìm ứng viên trên LinkedIn nhiều nhất, nên làm phần 1 trước.

Mọi câu chữ trên site nằm trong nhóm `job` của `src/locales/{vi,en}/translation.json`; copy từ đó để các nơi nói giống nhau.

## 1. LinkedIn

1. **Headline** (tối đa 220 ký tự). Dùng tiếng Anh, vì công ty Việt Nam lẫn nước ngoài đều đọc được:
   `Fullstack Developer · React, Next.js, Node.js, NestJS · Open to remote (UTC+7)`
   Nếu muốn có hồ sơ tiếng Việt: **Add profile in another language** → Tiếng Việt, headline:
   `Fullstack Developer · React, Next.js, Node.js, NestJS · Tìm việc remote (UTC+7)`
2. **About**: mở đầu bằng câu `job.seoAbout` (bản tiếng Anh), thêm 2–3 câu về dự án nổi bật, kết thúc bằng link `https://www.baoanhit.io.vn/en`.
3. **Open to work**: dưới ảnh đại diện bấm **Open to** → **Finding a new job**:
   - Job titles: `Fullstack Developer`, `Frontend Developer` (React), `Backend Developer` (Node.js);
   - Location types: chỉ chọn **Remote**;
   - Employment types: **Full-time** và **Contract**;
   - Ai thấy được:
     - **Recruiters only**: chỉ nhà tuyển dụng thấy, công ty hiện tại khó biết;
     - **All LinkedIn members**: thêm khung xanh #OpenToWork quanh ảnh, nhiều người thấy hơn.
     Chọn theo hoàn cảnh của bạn.
4. **Contact info** → **Website**: `https://www.baoanhit.io.vn/en`, loại **Portfolio**.
5. **Featured**: thêm link trang web, và CV tiếng Anh khi đã có file trong `public/cv/`.
6. **Skills**: đưa React, Next.js, TypeScript, Node.js, NestJS lên đầu (giống `knowsAbout` trên site).

## 2. GitHub

1. **Settings** → **Public profile**:
   - Bio: `Fullstack Developer (React, Next.js, Node.js, NestJS) · Open to remote · UTC+7`;
   - URL: `https://www.baoanhit.io.vn`;
   - Location: `Vietnam (UTC+7)`.
2. **Profile README**: tạo repository công khai tên `AnhHuynh1999` (trùng tên tài khoản), thêm `README.md` gồm dòng bio ở trên, 3–4 dự án nổi bật và link tới site. GitHub hiện nó ngay trên trang hồ sơ.
3. **Pin** (tối đa 6, mục **Customize your pins**): chọn các repo có trên site, ví dụ `chia-tien`, `binh-chon`, `link-gon`, `taskflow`, `playwright-html-fetcher`, `SSO_Demo`. Danh sách đầy đủ là các `githubLink` trong `src/helpers/data.ts`.

## 3. Search Console: xem có ai tìm thấy không

Cần làm xong `docs/seo-guide.md` (xác minh site, gửi sitemap) trước.

1. Search Console → **Performance** → **Search results**.
2. Bấm **+ Add filter** → **Query** → **Queries containing**, lần lượt nhập:
   - `remote`: các lượt tìm có chữ remote;
   - `fullstack`: các lượt tìm theo vị trí;
   - `huynh`: các lượt tìm theo tên.
3. **Date** → **Compare** → 28 ngày gần nhất so với 28 ngày trước đó.
4. Mốc cần đạt sau 60 ngày:
   - ít nhất 10 lượt tìm khác nhau có "remote" hoặc vị trí kèm công nghệ;
   - tìm `Huynh Bao Anh developer` thấy site trong top 3.

   Google cần vài ngày đến vài tuần để cập nhật tiêu đề mới, nên đừng xem quá sớm.

## 4. Checklist

| | Vị trí (Fullstack) | Remote | React, Next.js, Node.js, NestJS | Link tới site |
|---|---|---|---|---|
| LinkedIn | ☐ | ☐ | ☐ | ☐ |
| GitHub | ☐ | ☐ | ☐ | ☐ |

**Còn thiếu trên site** (khi có thì thêm, build sẽ kiểm tra):

- CV: đặt `public/cv/Huynh-Bao-Anh-CV-vi.pdf` và `public/cv/Huynh-Bao-Anh-CV-en.pdf`, rồi điền đường dẫn vào `JOB.CV` trong `src/helpers/data.ts`. Thiếu một bản thì site đưa bản còn lại. Có CV rồi thì thêm lại "tải CV" / "get the CV" vào `job.seoHome` (đã bỏ ra vì chưa có file).
- Giờ làm trùng với team và trình độ tiếng Anh: điền `job.hours` và `job.langs` trong hai file `translation.json`. Để trống thì dòng đó không hiện.

**Khi đã có việc**:

1. Đặt `JOB.OPEN = false` trong `src/helpers/data.ts` rồi deploy. Mọi thông điệp tìm việc trên site biến mất cùng lúc; CV vẫn tải được.
2. Tắt **Open to work** trên LinkedIn và bỏ "Open to remote" khỏi headline và bio GitHub.
