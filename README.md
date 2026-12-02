# Lumora Frontend

Ứng dụng Next.js của [Lumora](https://lumora.kdigital.vn/) — giao diện công khai, khách hàng, nhiếp ảnh gia và quản trị viên. Repository này là Git submodule của [lumora-workspace](https://github.com/lumoraaaa/lumora-workspace); API nằm tại [lumora-be](https://github.com/lumoraaaa/lumora-be).

## Chức năng hiện có

- Website công khai: trang chủ render từ Website Builder, gói chụp, portfolio, bài viết và trợ lý AI.
- Khách hàng: đăng ký/đăng nhập, đặt lịch, thanh toán, lịch sử, album ảnh, thông báo và hỗ trợ.
- Nhiếp ảnh gia: lịch làm việc, công việc được giao, media, portfolio và hồ sơ.
- Quản trị viên: studio, dịch vụ, lịch đặt, thanh toán, khách hàng, nhân sự, nội dung website, media và AI.

Frontend dùng Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, React Hook Form, Zod và TanStack Table. Các route nằm trong `app/`; component dùng chung ở `components/`; client API, kiểu dữ liệu và tiện ích ở `lib/`; cấu hình môi trường ở `config/`; tài sản tĩnh ở `public/`.

## Chạy local

Yêu cầu Node.js 24 và pnpm 11.17.0. Clone workspace kèm submodule vì lockfile và Docker Compose ở repo cha:

```bash
git clone --recurse-submodules https://github.com/lumoraaaa/lumora-workspace.git
cd lumora-workspace
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
pnpm install
pnpm infra:up
pnpm db:migrate
pnpm db:seed
pnpm db:seed:website
pnpm dev
```

Website local: `http://localhost:3100`. API và Swagger lần lượt tại `http://localhost:3101/api/v1` và `http://localhost:3101/api/docs`.

## Môi trường

[Mẫu cấu hình](.env.example) dùng `NEXT_PUBLIC_API_URL` cho request từ trình duyệt và `API_INTERNAL_URL` cho Next.js server khi đọc nội dung website. `NEXT_PUBLIC_API_URL` được đóng vào bundle lúc build; đổi URL trên Docker cần build lại image. Trong container, `API_INTERNAL_URL` phải dùng hostname backend nội bộ, không dùng `localhost`. Không đặt secret của backend trong biến `NEXT_PUBLIC_*`.

## Kiểm tra và production

```bash
pnpm --filter frontend lint
pnpm --filter frontend exec next typegen
pnpm --filter frontend exec tsc --noEmit
pnpm --filter frontend build
pnpm --filter frontend start
```

Triển khai cùng backend theo [hướng dẫn Dokploy](https://github.com/lumoraaaa/lumora-workspace/blob/main/docs/deploy-dokploy.md). Nội dung trang chủ public chỉ dùng bản đã xuất bản; chỉnh sửa tại `/admin/website-builder/home`.

## Tài liệu

[Chỉ mục tài liệu](https://github.com/lumoraaaa/lumora-workspace/blob/main/docs/README.md) · [Website Builder](https://github.com/lumoraaaa/lumora-workspace/blob/main/docs/website-builder.md) · [Portfolio](https://github.com/lumoraaaa/lumora-workspace/blob/main/docs/portfolio-module.md) · [Trợ lý AI](https://github.com/lumoraaaa/lumora-workspace/blob/main/docs/ai-assistant-module.md)
