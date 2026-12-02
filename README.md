# Triển khai Văn Mạch Web lên Render.com (miễn phí 24/7)

Thư mục này chỉ chứa mã nguồn sạch để đẩy lên GitHub và Render.com (gồm `02_WEB_APP/dist` React HTML/DOM thuần 60-120 FPS, `08_BACKEND` và `works.json`; không chứa `.env`, `.data`, SQLite, khóa mã hóa hoặc API key).

## Các bước đưa web lên mạng

1. **Tạo dịch vụ trên Render (Blueprint Docker miễn phí):**
   - Kết nối repo GitHub `vanmach-web` và bấm **Apply** / **Manual Deploy**.
   - Render đọc `render.yaml` (`plan: free`, Docker).
   - Nhập **`GEMINI_API_KEY`** trực tiếp trong Dashboard Render (không lưu trong Git).

2. **Bật đăng nhập Google trên Firebase:**
   - Mở Firebase Console dự án `vanmach-8b20f` -> **Authentication** -> **Settings** -> **Authorized domains**.
   - Đảm bảo đã thêm tên miền Render (ví dụ `vanmach-web.onrender.com`).

3. **Tăng tốc với Cloudflare CDN (Khuyên dùng):**
   - Trỏ tên miền qua Cloudflare (**Proxied**), bật cache rule cho `/assets/*`, `/images/*`, `/fonts/*`, `/data/*` với **Respect origin Cache-Control headers** để edge cache `immutable` 1 năm cho các tệp JS/CSS có hash và `no-cache` cho `index.html`.