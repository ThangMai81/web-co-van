# Sunshine Center — front-end

Website của Sunshine Center (khóa học, chương trình trải nghiệm, coaching 1:1). Dữ liệu lấy từ back-end Express
(thư mục `../back-end`).

- Next.js 16.5 (App Router, Turbopack), React 19.2, Tailwind CSS v4, TypeScript.
- Bản chạy thật: https://web-co-van.onrender.com — Render tự deploy mỗi khi có commit mới trên nhánh `main`.

> Next 16 có nhiều thay đổi so với các bản cũ (vd. `next/image` dùng `preload` thay cho `priority`, error
> boundary dùng `retry` thay cho `unstable_retry`). Trước khi viết code, đọc tài liệu đi kèm đúng phiên bản trong
> `node_modules/next/dist/docs/` (xem `AGENTS.md`).

## Chạy trên máy

1. Chạy back-end (mặc định cổng 3001), xem `../back-end`.
2. Tạo `.env.local` (đã nằm trong `.gitignore`, không commit) với các biến ở bảng dưới.
3. Cài và chạy:

```bash
npm install
npm run dev        # http://localhost:3000
```

Kiểm tra trước khi đẩy code:

```bash
npx eslint src
npx tsc --noEmit
npm run build      # build production; xong thì `git checkout -- next-env.d.ts` (build tự sửa file này)
npm run start      # chạy bản build ở cổng 3000
```

Không chạy `next build` trong lúc `next dev`/`next start` đang dùng chung thư mục `.next`.

## Biến môi trường

| Biến | Bắt buộc | Dùng cho |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Có | Địa chỉ back-end, vd. `http://localhost:3001` khi chạy máy. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Có (trang đăng nhập) | Nút "Đăng nhập bằng Google". |
| `NEXT_PUBLIC_SITE_URL` | Không | Địa chỉ gốc cho canonical, sitemap, ảnh chia sẻ. Mặc định `https://web-co-van.onrender.com`. |
| `NEXT_PUBLIC_CONTACT_PHONE` | Không | Số điện thoại ở chân trang. Mặc định `0935 626 186`. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Không | Email ở chân trang; không đặt thì không hiện. |

Biến `NEXT_PUBLIC_*` được nhúng vào JS lúc build: đổi giá trị trên Render thì phải deploy lại.

## Cấu trúc chính

- `src/app/` — các trang: `/`, `/programs`, `/courses`, `/coaching`, `/mission`, `/stories`, đăng nhập/quên/đặt lại
  mật khẩu; `sitemap.ts`, `robots.ts`, `manifest.ts`, ảnh chia sẻ mặc định `opengraph-image.jpg`.
- `src/components/` — thành phần theo từng trang (`home-page`, `programs`, `courses`, `coaching`, `mission`…) và
  dùng chung (`ui`, `navigation`, `seo`).
- `src/lib/` — gọi API và bộ nhớ đệm (`apiCache.ts`, `detailRouteFetch.ts`), dữ liệu có cấu trúc (JSON-LD), ảnh
  thay thế cho chương trình (`programImageOverrides.ts`).
- `public/images`, `public/videos` — ảnh và video tĩnh (cache 7 ngày, cấu hình trong `next.config.ts`). Một số tệp
  có thể được dữ liệu trong cơ sở dữ liệu trỏ tới dù không xuất hiện trong code: kiểm tra trước khi xóa.

## Lưu ý vận hành

- **Back-end Render gói miễn phí ngủ khi không có người dùng** (~1 phút để thức dậy). Front-end đã xử lý:
  - dữ liệu công khai đi qua bộ nhớ đệm phía server (`swrCached`): còn bản cũ thì trả ngay, làm mới ở nền;
  - trang chi tiết thử lại tối đa ~55 giây, sau đó hiện màn "Đang tải nội dung…" và tự tải lại (6/12/20 giây);
  - các form báo "Máy chủ đang bận…" khi back-end trả lỗi/HTML thay vì JSON.
- Slug viết sai hoa/thường (`/courses/KHOA-…`) được chuyển 308 về URL chuẩn.
- Header bảo mật (HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, CSP tối thiểu
  `base-uri 'self'; frame-ancestors 'self'`) khai báo trong `next.config.ts`. Không thêm `object-src 'none'`: ảnh
  nền dự phòng của video trang chủ dùng thẻ `<object>`.
- Video YouTube dùng ảnh thumbnail + nút phát (`components/ui/YouTubeFacade.tsx`), chỉ tải trình phát
  youtube-nocookie khi người xem bấm.
