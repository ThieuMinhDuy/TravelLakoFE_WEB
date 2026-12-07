# TripMate Web Frontend (SPA)

Dự án Web Frontend của **TripMate** được xây dựng theo **Kiến trúc B: SPA + Express REST API**, sử dụng **React + Vite + TypeScript**.

## 🚀 Công nghệ sử dụng

- **Core Framework**: React 19 + TypeScript (Strict Mode)
- **Build Tool**: Vite
- **Routing**: React Router 7 (lazy load mọi trang, Route Guard, trang 403 / 404)
- **State Management**: Redux Toolkit (lịch trình chuyến đi) + Zustand (phiên đăng nhập, UI) + TanStack Query (dữ liệu server) + React Context (locale, toast)
- **Styling**: Tailwind CSS v4
- **API Client**: Axios (Cấu hình Interceptors tập trung)
- **Form**: React Hook Form + Zod
- **Testing**: Vitest + React Testing Library

## 📁 Cấu trúc thư mục (Feature-based Architecture)

Các feature trong `src/features/`: `AIchat`, `admin`, `auth`, `diary`, `explore`, `profile`, `tripschedule`. Cây thư mục đầy đủ, chức năng từng feature và giải thích lựa chọn kỹ thuật ở [README gốc](../README.md) (mục 1–3).

## 🛠 Hướng dẫn chạy dự án

```bash
# Cài đặt thư viện (đúng version trong package-lock.json)
npm ci

# Chạy môi trường phát triển (Dev)
npm run dev

# Kiểm tra kiểu và Build production
npm run build

# Chạy test / test kèm độ phủ
npm run test
npm run test:coverage
```

## Kiểm tra sau khi ghép nhánh

Chạy tại thư mục `web`:

```powershell
npm ci
npm test
npm run build
```

`npm test` chạy toàn bộ test: thư mục `tests/` và test đặt cạnh feature trong `src/**/__tests__/` (Explore), dùng chung một config và file setup.

Nghiệp vụ riêng đặt trong `features/<tên>/`; API tài nguyên, hook generic và quy ước cache dùng chung đặt trong `services/`, `hooks/`, `lib/`. Giữ import công khai ổn định khi tích hợp, không sao chép service/store để tránh conflict.

## Quy ước giao diện

Màu thương hiệu và kích thước chung nằm ở `src/index.css`: cam `--color-brand`, màu chữ nhấn `--color-brand-text`, nền dịu `--color-brand-soft`, khung nội dung `--layout-content-width`, lề `--layout-gutter`, chiều cao/bo góc control và card. Trang công khai, Profile và Auth dùng các biến này; tránh thêm bảng màu thương hiệu riêng trong feature. Riêng khu Admin giữ màu xanh `#0369a1` và hiệu ứng Liquid Glass: các token trên được đặt lại dưới `:root[data-surface="admin"]` trong `layouts/css/AdminSkin.css`.

Tên màu Tailwind cũ `oceanBlue`/`sunsetOrange` được giữ làm alias tương thích cho các nhánh đang phát triển; code mới dùng `brand`. Màu báo lỗi, thành công và biểu đồ nhiều nhóm dữ liệu vẫn theo ý nghĩa riêng. Admin giữ sidebar/bảng và mật độ thông tin phù hợp; khung nội dung, màu nhấn và form dùng cùng chuẩn với trang người dùng. Các nút biểu tượng, badge và CTA điều hướng có thể dùng dạng tròn theo chức năng.
