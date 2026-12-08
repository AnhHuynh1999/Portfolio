# Hướng dẫn SEO: Google Search Console và Bing

Trang web tự tạo sẵn HTML cho 32 trang (tiếng Việt và tiếng Anh), kèm `sitemap.xml` và `robots.txt`, mỗi lần build. Phần còn lại cần làm bằng tay một lần: chứng minh bạn là chủ trang với Google và Bing, rồi gửi sitemap.

Địa chỉ dùng bên dưới là `SITE_URL`, hiện là `https://www.baoanhit.io.vn`. `baoanhit.io.vn` (không www) và địa chỉ cũ `portfolio-two-azure-14.vercel.app` đều chuyển hướng 301 về đó.

## 1. Google Search Console

1. Cách gọn nhất là property **Domain** (gồm cả www, không www, http và https): vào https://search.google.com/search-console → **Add property** → **Domain** → nhập `baoanhit.io.vn`. Google đưa một bản ghi TXT: vào Cloudflare → **DNS** → **Add record**, Type `TXT`, Name `@`, dán nội dung → **Save**, rồi quay lại bấm **Verify** (có thể phải chờ vài phút), sau đó làm tiếp bước 6.
   - Nếu không muốn sửa DNS, chọn **URL prefix**, dán `SITE_URL` (có `https://`) và làm bước 2 đến 6.
2. Ở bước xác minh, chọn **HTML tag**. Google đưa một dòng như:
   `<meta name="google-site-verification" content="AbC123..." />`
   Chỉ copy phần trong `content`, ví dụ `AbC123...`.
3. Vào Vercel → project → **Settings** → **Environment Variables**:
   - Name: `GOOGLE_SITE_VERIFICATION`
   - Value: chuỗi vừa copy
   - Environment: **Production**
4. **Redeploy** (Deployments → bản mới nhất → ⋯ → Redeploy). Biến môi trường chỉ có tác dụng với bản build mới.
5. Mở `SITE_URL` → xem mã nguồn (Ctrl+U) → tìm `google-site-verification` để chắc thẻ đã có, rồi quay lại Search Console bấm **Verify**.
6. Trong Search Console → **Sitemaps**, nhập `sitemap.xml` → **Submit**.

## 2. Bing Webmaster Tools

Cách nhanh nhất: vào https://www.bing.com/webmasters → **Import from Google Search Console**. Bing lấy luôn trang đã xác minh và sitemap.

Nếu muốn xác minh riêng:

1. Chọn cách **HTML Meta Tag**, copy phần `content` của thẻ `msvalidate.01`.
2. Thêm biến `BING_SITE_VERIFICATION` trên Vercel (Production), redeploy, rồi bấm **Verify**.
3. Gửi `SITE_URL/sitemap.xml` trong mục **Sitemaps**.

## 3. Về sau

- **Nếu đổi tên miền lần nữa**: sửa `SITE_URL` (mặc định trong `scripts/prerender.mjs`, hoặc biến trên Vercel) và địa chỉ đích trong `vercel.json`, redeploy, rồi thêm property mới trong Search Console và gửi lại sitemap. Mọi canonical, hreflang, sitemap và dữ liệu có cấu trúc đều đi theo `SITE_URL`.
- **Sau vài ngày**: xem báo cáo **Pages** (Indexing) trong Search Console. Trang nào bị "Excluded" thì bấm vào để xem lý do.
- **Kiểm tra một trang**: dán địa chỉ vào ô **URL inspection** ở trên cùng, bấm **Test live URL** để xem Google thấy gì.
- **Dữ liệu có cấu trúc**: https://search.google.com/test/rich-results với địa chỉ trang chủ, About hoặc một trang dự án.

## Ghi chú

- Mã xác minh chỉ nằm trên trang chủ tiếng Việt, đúng nơi Google và Bing tìm.
- Không có biến nào ở trên thì build vẫn chạy bình thường, chỉ không có thẻ xác minh.
- Các trang riêng (`/love`, `/crush`, `/to-tinh`) và trang 404 có `noindex`, không nằm trong sitemap.
- Tìm việc remote: xem `docs/remote-job-guide.md` để đồng bộ LinkedIn, GitHub và theo dõi kết quả.
