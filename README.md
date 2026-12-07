# TripMate - Web Frontend (SPA)

Repository Frontend của dự án **TripMate** (Bài tập lớn môn Lập trình Web nâng cao): nền tảng web khám phá địa điểm du lịch Việt Nam, lập lịch trình chuyến đi, viết nhật ký sau chuyến đi và nhờ Trợ lý AI gợi ý / tối ưu lịch trình.

Backend là repo riêng (`TravelLakoBE`, Express + MongoDB). Frontend gọi REST API qua biến `VITE_API_URL`.

---

## 📌 1. Kiến Trúc Ứng Dụng Frontend

Dự án theo **Kiến trúc B: SPA + REST API** (backend dùng Express thay cho NestJS):

* **Framework:** React 19 + TypeScript (`strict: true`, không dùng `any`).
* **Build & dev server:** Vite.
* **Định tuyến:** React Router 7, mọi trang nghiệp vụ được lazy load, có route guard, trang 403 và 404.
* **Styling:** Tailwind CSS v4 cùng CSS riêng của từng component (thư mục `css/` cạnh component).
* **Gọi API:** Axios với interceptor tập trung (`services/apiClient.ts`): gắn token, chuẩn hóa lỗi thành `ApiError`, xử lý 401 / 403.
* **State:** Redux Toolkit, Zustand, TanStack Query và React Context (chi tiết ở mục 2.3).
* **Form:** React Hook Form + Zod (validate phía client).
* **Thư viện khác:** `@hello-pangea/dnd` (kéo thả lịch trình), `react-leaflet` (bản đồ), `framer-motion` (hiệu ứng popup xác thực), `sonner` (toast), `@react-oauth/google` (đăng nhập Google).

### Chức năng đã làm

| Feature | Nội dung |
|---|---|
| `explore` | Trang chủ, danh sách thành phố / địa điểm (tìm kiếm có debounce, bộ lọc lưu trên URL, phân trang), chi tiết thành phố, chi tiết địa điểm (ảnh, bản đồ, đánh giá), danh sách yêu thích |
| `auth` | Đăng ký, xác thực OTP qua email, đăng nhập (mật khẩu / Google), quên và đặt lại mật khẩu. Tất cả hiển thị dạng popup đè lên trang đang xem |
| `tripschedule` | Danh sách chuyến đi, tạo / sửa chuyến đi, lịch trình theo ngày với kéo thả địa điểm (optimistic update + hoàn tác khi API lỗi), thêm địa điểm, check-in, tính ngân sách (tiền khách sạn theo số đêm) |
| `diary` | Danh sách chuyến đã đi, viết / sửa / xóa nhật ký cho từng chuyến |
| `AIchat` | Nút Trợ lý AI nổi trên mọi trang: chat, lưu lịch trình AI gợi ý thành chuyến đi, tối ưu một chuyến đi có sẵn |
| `profile` | Hồ sơ cá nhân, ảnh đại diện, đổi mật khẩu, các tab Chuyến đi / Yêu thích / Đánh giá / Kỷ niệm / Cài đặt |
| `admin` | Dashboard thống kê, quản lý người dùng (khóa, cấp quyền, xóa), thành phố, địa điểm, đánh giá, import địa điểm từ OpenStreetMap |

Chưa làm: trang **Cẩm nang du lịch** (`/blog`) hiện chỉ là trang giữ chỗ.

---

## 🎯 2. Đáp Ứng Yêu Cầu Kỹ Thuật

| Hạng mục | Cách làm trong dự án |
|---|---|
| TypeScript | `strict: true`; generic tự viết (`usePagination<T>`, `DataTable<T>`, `useUrlFilters<T>`...); utility type `Partial`, `Pick`, `Omit`, `Record`...; type guard (`isApiError`, `isPlaceKind`, `isProfileTab`...); kiểu dữ liệu API khai báo một lần trong `src/types` và dùng chung cho service, store, component |
| Thư mục theo feature | `src/features/<tên>` (xem mục 3) |
| Custom hook generic | `useDebounce<T>`, `usePagination<T>`, `useUrlFilters<T>`, `useTripUIContext<T>(selector)`, `useAIChatContext<T>(selector)` |
| Pattern React | Compound Component (`Tabs`, `TripSchedule`), HOC (`withSkeleton`), Render Props (`DataTable` nhận `column.render`) |
| State | Redux Toolkit cho lịch trình chuyến đi; Zustand cho phiên đăng nhập và UI; TanStack Query cho dữ liệu server; Context cho locale, toast |
| Hiệu năng | Lazy load mọi trang và popup xác thực; `memo` / `useMemo` / `useCallback` ở lịch trình kéo thả và Trợ lý AI; `createSelector` cho selector tính ngân sách; danh sách dài dùng phân trang |
| Kiểm thử | Vitest + React Testing Library: **158 test / 24 file**, coverage thư mục logic **73% dòng, 82% nhánh, 67% hàm** (ngưỡng 50% kiểm tra tự động) |
| RBAC | 3 vai trò Khách / Thành viên / Admin, `ProtectedRoute` + trang 403, backend kiểm tra lại (mục 5) |
| Render (kiến trúc B) | Lazy route, `ErrorBoundary` cấp app và layout (tự tải lại khi lỗi tải chunk), trang 404 / 403, tiêu đề tab riêng cho từng trang |
| Responsive | Menu dạng drawer trên điện thoại cho cả trang chính và khu Admin |

### 2.1. Tổ chức thư mục theo feature

Mỗi feature trong `src/features/` tự chứa `pages/`, `components/`, `hooks/`, `services/`, `utils/` của riêng nó. Thứ dùng chung nhiều feature (component UI, hook generic, API tài nguyên, store, kiểu dữ liệu) đặt ở các thư mục cấp `src/`.

### 2.2. Pattern React

* **Compound Component:**
  * `Tabs` (`Tabs.List` / `Tabs.Tab` / `Tabs.Panel`), dùng ở trang Hồ sơ, Chuyến đi, Nhật ký.
  * `TripSchedule` (`TripSchedule.Header` / `.Budget` / `.DayTabs` / `.Day` / `.Place`) cho màn lịch trình.
  
  Lý do chọn: các phần con cần chung một state (tab đang chọn, ngày đang xem, xử lý kéo thả) nhưng trang dùng lại phải tự sắp xếp bố cục. Compound Component chia state qua Context, không phải truyền props qua nhiều tầng.
* **HOC:** `withSkeleton` (`features/explore/components/PlaceGrid.tsx`) bọc lưới địa điểm, tự hiện skeleton khi đang tải.
* **Render Props:** `DataTable<T>` nhận `columns[].render(item)` để mỗi trang Admin tự quyết cách hiển thị ô dữ liệu, còn tìm kiếm và phân trang dùng chung.

### 2.3. Quản lý state

| Loại state | Giải pháp | Vị trí | Lý do |
|---|---|---|---|
| Lịch trình đang chỉnh sửa | **Redux Toolkit** (`createSlice`, `createAsyncThunk`, `createSelector`) | `store/tripSlice.ts`, `store/tripSelectors.ts` | Kéo thả cần cập nhật giao diện ngay, lưu snapshot và hoàn tác khi API lỗi (`saveDndSnapshot` / `rollbackDnd`); reducer thuần dễ test; DevTools xem lại từng bước |
| Phiên đăng nhập | **Zustand** + `persist` | `store/useAuthStore.ts` | State nhỏ, đọc ở nhiều nơi, cần lưu qua lần tải lại (chọn localStorage hoặc sessionStorage theo "Ghi nhớ đăng nhập") |
| UI toàn cục | **Zustand** | `store/useUIStore.ts` (sidebar Admin), `store/tripUIStore.ts`, `store/aiChatStore.ts` | Ít boilerplate, component chỉ re-render khi phần state nó chọn thay đổi |
| Dữ liệu từ server | **TanStack Query** | `lib/queryClient.ts`, `lib/queryKeys.ts`, hook trong từng feature | Cache, tự làm mới, trạng thái loading / error cho danh sách thành phố, địa điểm, đánh giá, Admin |
| Ít thay đổi | **React Context** | `contexts/locale` (định dạng số / tiền / ngày), `contexts/toast` | Đổi rất hiếm, không cần thư viện store |

Dự án không làm dark mode nên không có `ThemeContext`.

### 2.4. Phân quyền phía client

* Ba vai trò: **Khách** (xem, tìm kiếm), **Thành viên** (yêu thích, chuyến đi, nhật ký, đánh giá, Trợ lý AI), **Admin** (thêm khu `/admin`).
* `ProtectedRoute` chặn route: chưa đăng nhập thì mở popup đăng nhập kèm `?redirect=` để quay lại; không phải Admin thì hiện trang 403 và giữ nguyên URL.
* Ma trận đầy đủ và các lớp bảo vệ ở mục 5.

### 2.5. Hiệu năng

* **Code-splitting:** mọi trang dùng `React.lazy` + `Suspense` (`routes/AppRoutes.tsx`, `features/explore/ExplorePage.tsx`). Popup xác thực là chunk riêng, được tải sẵn khi trình duyệt rảnh. Bản đồ Leaflet ở trang chi tiết địa điểm cũng lazy load.
* **Giảm re-render:** các phần của `TripSchedule` bọc `memo`; `TripSchedule.Place` có hàm so sánh riêng nên kéo một thẻ không vẽ lại các thẻ khác. Context value của lịch trình bọc `useMemo`. `selectBudgetSummary` dùng `createSelector`.
* **Danh sách dài:** dùng phân trang. Backend trả toàn bộ danh sách nên FE tự chia trang bằng `usePagination<T>` (Admin) và `paginate<T>` (Explore). Dự án không dùng virtualization.

### 2.6. Kiểm thử

* Vitest + React Testing Library + `@testing-library/user-event`, môi trường `jsdom`.
* Test nằm ở `web/tests/` (theo feature) và `web/src/features/explore/__tests__/`.
* Gồm:
  * unit test hàm, reducer, selector (`tripSlice`, `tripSelectors`, `validators`, `diaryHelpers`, logic Admin / Profile);
  * test component có tương tác (form đăng nhập / đăng ký, OTP, lịch trình, Trợ lý AI);
  * test bất đồng bộ mock API (`apiClient`, `useTripDiary`, trang Admin import);
  * test `ProtectedRoute`.

---

## 📁 3. Cấu Trúc Thư Mục Frontend (`web/`)

```
web/
├── public/                 # Favicon
├── scripts/coverage.mjs    # Chạy test coverage
├── src/
│   ├── assets/             # Ảnh, logo
│   ├── components/         # Component dùng chung
│   │   ├── cards/          # CityCard, PlaceCard, TripCard, skeleton
│   │   ├── common/         # Button, Input, Modal, Drawer, Pagination, ErrorBoundary...
│   │   ├── compound/       # Tabs, DataTable, ConfirmDialog, ImageUploader...
│   │   ├── glass/          # Hiệu ứng Liquid Glass của khu Admin
│   │   ├── layout/         # MainHeader, MainFooter, AdminHeader, AdminSidebar
│   │   └── map/            # MapPicker (chọn tọa độ)
│   ├── config/             # Biến môi trường, hằng số upload, tùy chọn hồ sơ
│   ├── contexts/           # LocaleContext, ToastContext
│   ├── features/
│   │   ├── AIchat/         # Trợ lý AI
│   │   ├── admin/          # Phân hệ quản trị
│   │   ├── auth/           # Đăng ký, đăng nhập, OTP, quên mật khẩu
│   │   ├── diary/          # Nhật ký chuyến đi
│   │   ├── explore/        # Trang chủ, thành phố, địa điểm, đánh giá, yêu thích
│   │   ├── profile/        # Hồ sơ cá nhân
│   │   └── tripschedule/   # Chuyến đi và lịch trình kéo thả
│   ├── hooks/              # useDebounce, usePagination, useDocumentTitle, useMediaQuery...
│   ├── layouts/            # MainLayout, AdminLayout
│   ├── lib/                # QueryClient, query keys, quy tắc làm mới cache
│   ├── pages/              # NotFoundPage (404), ForbiddenPage (403)
│   ├── routes/             # AppRoutes, ProtectedRoute, GuestRedirect
│   ├── services/           # apiClient (Axios), ApiError, service theo tài nguyên
│   ├── store/              # Redux (tripSlice) và Zustand store
│   ├── types/              # Kiểu dữ liệu / DTO dùng chung
│   ├── utils/              # Formatters, validators, type guards
│   ├── App.tsx             # Gắn các Provider
│   ├── index.css           # Tailwind v4 và biến màu
│   └── main.tsx            # Entry point
├── tests/                  # Test Vitest + RTL
├── .env.example            # Mẫu biến môi trường
├── index.html
├── package.json
├── tsconfig.json           # strict: true
├── vite.config.ts
└── vitest.config.ts        # Cấu hình test và ngưỡng coverage
```

---

## 🛠 4. Hướng Dẫn Cài Đặt & Chạy Dự Án

### Yêu cầu môi trường:
* **Node.js**: Phiên bản `18.x` hoặc `20.x` trở lên ([Tải tại đây](https://nodejs.org/)).
* **Package Manager**: `npm` (đi kèm Node.js). Dự án commit `package-lock.json`, không dùng `pnpm` / `yarn` để tránh lệch version.

### Các bước cài đặt:

1. **Di chuyển vào thư mục ứng dụng web:**
   ```bash
   cd web
   ```

2. **Cấu hình biến môi trường kết nối API:**
   Tạo file `.env` từ file mẫu `.env.example`:
   ```bash
   # Trên Windows PowerShell:
   Copy-Item .env.example .env

   # Trên Linux / macOS:
   cp .env.example .env
   ```

3. **Cài đặt các gói thư viện (Dependencies):**
   ```bash
   # Cài đúng version đã khóa trong package-lock.json
   npm ci
   ```
   Chỉ dùng `npm install <gói>` khi cần thêm / nâng cấp thư viện, rồi commit cả `package.json` lẫn `package-lock.json`.

4. **Khởi chạy môi trường phát triển (Development Server):**
   ```bash
   npm run dev
   ```
   Ứng dụng sẽ chạy tại địa chỉ: `http://localhost:5173`.

5. **Kiểm tra kiểu dữ liệu (Type check) và Build sản phẩm (Production):**
   ```bash
   npm run build
   ```
   Kết quả đóng gói tối ưu sẽ nằm trong thư mục `web/dist/`.

6. **Chạy kiểm thử tự động (Testing):**
   ```bash
   # Chạy toàn bộ test (web/tests/ và src/**/__tests__/):
   npm run test

   # Chạy test và xuất báo cáo độ phủ (Coverage):
   npm run test:coverage
   ```
   Coverage đo trên thư mục logic (`services`, `store`, `utils`, `hooks`, `lib`, `contexts` và `hooks` / `utils` / `services` / `schemas` của từng feature), báo lỗi nếu dưới 50%. Báo cáo HTML nằm ở `web/coverage/index.html`.

---

## 👥 5. Phân Quyền (Ma Trận RBAC)

### 5.1. Tài khoản demo

Tạo bằng script seed của backend (`npm run seed:vietnam` trong repo backend, **xóa toàn bộ dữ liệu cũ** nên chỉ chạy trên database local / database thử):

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@travel.com` | `admin123` |
| Thành viên | `customer@travel.com` | `user123` |
| Khách | Không cần đăng nhập | |

Bản triển khai trên Render dùng mật khẩu riêng, nhóm gửi kèm khi nộp bài.

### 5.2. Ma trận quyền

| Chức năng | Khách | Thành viên | Admin |
|---|:---:|:---:|:---:|
| Trang chủ, xem thành phố / địa điểm / đánh giá | ✅ | ✅ | ✅ |
| Đăng ký, đăng nhập, quên mật khẩu | ✅ | | |
| Hồ sơ cá nhân, đổi mật khẩu, ảnh đại diện | | ✅ | ✅ |
| Yêu thích, chuyến đi, nhật ký, viết / xóa đánh giá **của mình** | | ✅ | ✅ |
| Trợ lý AI (chat, lưu lịch trình gợi ý, tối ưu chuyến đi) | | ✅ | ✅ |
| Trang quản trị `/admin` (thống kê, người dùng, thành phố, địa điểm, đánh giá, import) | | | ✅ |
| Khóa / cấp quyền / xóa tài khoản người khác | | | ✅ (không áp dụng cho chính mình) |

### 5.3. Các lớp bảo vệ

| Lớp | Cách làm | Vị trí |
|---|---|---|
| Giao diện | Ẩn menu Quản trị với người không phải Admin; nút khóa / xóa chính mình bị vô hiệu | `MainHeader`, `AdminUsersPage` |
| Route (FE) | `ProtectedRoute`: chưa đăng nhập → popup đăng nhập kèm `?redirect=`; thiếu quyền Admin → trang 403 | `web/src/routes/ProtectedRoute.tsx` |
| Tầng gọi API (FE) | Gắn Bearer token; 401 → đăng xuất, báo hết phiên; 403 `ACCOUNT_BLOCKED` → đăng xuất; 403 `NOT_ADMIN` → gỡ quyền, chuyển 403 | `web/src/services/apiClient.ts` |
| Middleware (BE) | `protect` kiểm tra JWT và tài khoản bị khóa; `admin` kiểm tra `isAdmin` cho mọi route `/api/admin/*` | `backend/middleware/authMiddleware.js` |
| Xử lý dữ liệu (BE) | Kiểm tra quyền sở hữu (chỉ xóa đánh giá / sửa chuyến đi của mình), admin không tự khóa / xóa / gỡ quyền chính mình | các controller `customer/*`, `admin/userController.js` |
