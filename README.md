# StackCut — Free 2026 Creator, Email & AI Stack Cost Calculators

Dự án Affiliate thế hệ mới tập trung vào **công cụ tính toán chi phí SaaS miễn phí (Utility-First)** kết hợp **Affiliate phần mềm hoa hồng định kỳ 30%–60% (USD)** — thay thế cho mô hình spam video ngắn đồ gia dụng Amazon 3%.

## 1. Tính năng cốt lõi
- **3 Công cụ tương tác không cần đăng nhập (dữ liệu giá xác minh 2026):**
  1. **Creator Stack Cost Saver (`/calculators/stack-saver` & `/`):** Tính chi phí cộng dồn ClickFunnels / Kajabi / Mailchimp / Kit / Teachable / Skool / Zapier so với gói gọn bằng Systeme.io + Make.com, tạo link chia sẻ kết quả 1-click.
  2. **Email Marketing Pricing Calculator (`/calculators/email-pricing`):** Kéo thanh trượt 500 → 50.000 subscriber so giá thật tháng/năm của Systeme.io, Brevo, GetResponse, Kit và Mailchimp.
  3. **AI Voice & Automation Estimator (`/calculators/ai-automation`):** So sánh Zapier vs Make.com từ 500 → 50.000 ops/tháng + tính gói ElevenLabs tối ưu theo số phút thu âm.
- **5 Trang so sánh trực diện có ý định mua cao (`/compare/[slug]`):**
  - `clickfunnels-vs-systeme`, `kajabi-vs-systeme`, `mailchimp-vs-systeme`, `zapier-vs-make`, `kit-vs-mailchimp` (gắn sẵn công cụ tính trực tiếp + mục "Ai KHÔNG nên chuyển" trung thực + FAQ Schema SEO).
- **Bảng Quản trị & Bộ Kéo Traffic Tiếng Việt (`/admin`, chỉ chạy ở local, tự ẩn 404 khi deploy):**
  - Dán link Affiliate cá nhân (`Systeme.io ?sa=...`, PartnerStack Kit/ElevenLabs/Brevo, Make.com) và mã Google Analytics 4.
  - Copy nhanh bài chia sẻ Reddit, 3 kịch bản quay màn hình YouTube dài 3–5 phút (link bấm được trực tiếp) và bộ Pin Pinterest.

## 2. Chạy trên máy tính

```bash
npm install
npm run dev
```

- Trang công khai: `http://localhost:3000`
- Trang quản trị & Launch Kit (Tiếng Việt): `http://localhost:3000/admin`

## 3. Quy trình 10 phút để bắt đầu nhận hoa hồng thật
1. Đăng ký miễn phí **Systeme.io Affiliate** (duyệt ngay lập tức, **60% hoa hồng định kỳ trọn đời**, rút PayPal/Wise từ \$30): `https://systeme.io/affiliate-program`.
2. Mở `http://localhost:3000/admin` → dán link `?sa=...` của bạn vào ô **Systeme.io**, dán mã **GA4 Measurement ID** (miễn phí trên analytics.google.com) và link Vercel sau khi deploy → bấm **Lưu cấu hình**.
3. Chạy `git add . && git commit -m "Configure affiliate links" && git push` để Vercel tự cập nhật sau 30 giây.
4. Vào tab **Bộ Kéo Traffic (Launch Kit)** trong `/admin` để triển khai bài chia sẻ công cụ lên Reddit (`r/SideProject`, `r/EmailMarketing`, `r/nocode`), quay 3 video màn hình YouTube dài (3–5 phút, link bấm được), và đăng Pin Pinterest.

## 4. Kiểm thử kỹ thuật

```bash
npm test
npm run typecheck
npm run build
```
