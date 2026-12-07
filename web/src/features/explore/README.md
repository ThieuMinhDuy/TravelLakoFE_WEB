# Module khám phá của WinLT

Module dùng API thực tế của TripMate và tham khảo hình thức Figma. Các file triển khai nằm trong `features/explore/`; ảnh minh họa nằm trong `assets/travel/`. Không thêm thư viện. Không chuyển hàng loạt file hoặc sửa các file barrel dùng chung.

## Tích hợp

Điểm nối duy nhất vào ứng dụng hiện tại là `src/routes/AppRoutes.tsx`: import `ExplorePage`, thay nội dung các route `/`, `/cities`, `/places`, `/favorites`, và thêm `/cities/:id`, `/places/:type/:id`. Route yêu thích tiếp tục dùng `ProtectedRoute` của dự án. Khi ghép nhánh khác, giữ phần auth/profile/trips của các thành viên và áp dụng lại các route trên.

Trang chủ hiện dùng `ExploreHomePage.tsx`; HomePage cũ đã bỏ vì không còn nơi sử dụng. Header/footer, store xác thực và cấu hình Axios giữ nguyên. Header hiện có tìm kiếm thành phố bằng `/cities?search=...`; khung tìm kiếm mới trên trang chủ tìm địa điểm bằng `/places?search=...`.

## Đối chiếu API và giao diện

Kiểm tra API thực tế ngày 25 tháng 11 năm 2026 (giờ Việt Nam): các endpoint danh sách công khai trả HTTP 200 và mảng rỗng. Không thêm dữ liệu giả vào giao diện hoặc database để che trạng thái này.

| Giao diện            | API                                                                      | Quy tắc                                                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thành phố            | `GET /cities`, `GET /cities/:id`                                         | Danh sách thành phố được trả đầy đủ; tìm tên không dấu và phân trang ở client                                                                                 |
| Trang chủ            | `GET /explore/home`                                                      | Nhóm danh mục, đánh giá cao và dải địa điểm; `city` chọn phạm vi, `limit` mặc định 6                                                                         |
| Danh sách địa điểm   | `GET /explore/places/:type`                                              | Lọc, sort và phân trang server side; `all` là một tập hợp chung, không gộp client side                                                                        |
| Chi tiết             | `GET /explore/places/:type/:id`                                          | Bản ghi địa điểm và `presentation` gồm đơn vị giá, link bản đồ, chỉ đường, chia sẻ                                                                          |
| Đánh giá             | `GET /reviews/:itemType/:itemId`, `POST /reviews`, `DELETE /reviews/:id` | Đọc công khai; gửi/xóa cần đăng nhập; số sao nguyên 1–5 và nội dung không rỗng                                                                                |
| Yêu thích            | `GET /favorites`, `POST /favorites`, `DELETE /favorites/:id`             | Xóa bằng ID bản ghi favorite; dùng chung cache envelope với Profile; cache được xóa khi đăng xuất/hết phiên                                                                                                            |
| Quản trị nội dung    | `/admin/cities`, `/admin/places/:type`, `/admin/reviews`                 | Dùng các màn và service Admin hiện có; bỏ adapter Admin dư trong Explore                                                                    |

`type` trên URL địa điểm là chữ thường; `itemType` của review/favorite được ánh xạ sang `Attraction`, `Hotel`, `Restaurant`, `Cafe`.

Các API đọc mới được gọi qua service riêng `features/explore/services/exploreService.ts`, dùng `apiClient` nhưng không thay đổi service chung của Profile, Trips hoặc Admin. Backend phải triển khai và mount namespace `/api/explore` trước khi FE gọi được; chạy FE với backend Render cũ sẽ báo lỗi endpoint chưa tồn tại.

Không có trường giờ mở cửa, tiện ích hay cờ nổi bật trong schema đã kiểm tra nên chưa đưa các mục này vào giao diện. Không có luồng booking/thanh toán tương ứng Figma nên không dựng form đặt tour. Hạng sao khách sạn được tách riêng với rating cộng đồng.

Ảnh minh họa trang chủ không tạo ra bản ghi thành phố/địa điểm. Card và gallery chỉ dùng ảnh của bản ghi tương ứng, không có ảnh thì dùng placeholder trung tính. Không tự thêm giá, review, số lượng địa điểm, số sao hay giờ mở cửa. Giá thiếu hiển thị “Chưa có giá tham khảo”, giá 0 hiển thị “Miễn phí”.

## Cấu trúc

- `ExplorePage.tsx`: điểm vào, tải lười các trang và tiêu đề tab.
- `pages/`: trang chủ, thành phố, danh sách, chi tiết và yêu thích.
- `components/`: card, skeleton HOC, gallery dùng native dialog, bản đồ Leaflet tải lười, form review và nút yêu thích.
- `services/`: kiểm tra response, ánh xạ bộ lọc và tổng hợp 4 loại địa điểm; request nằm ở `src/services/` dùng chung.
- `hooks/`: React Query và phân trang do URL điều khiển. Debounce dùng `src/hooks/useDebounce.ts`; hook phân trang chung hiện giữ state nội bộ nên không thay thế trực tiếp được.
- `explore.css`: selector giới hạn dưới `.explore` và tiền tố `explore-`.

## Kiểm thử

Từ thư mục `web`:

```powershell
npm test
npm run build
```

Chạy giao diện bằng `npm run dev` và mở `http://localhost:5173`. Backend hiện cho phép CORS của origin này, nhưng không trả `Access-Control-Allow-Origin` cho `http://127.0.0.1:5173`. Không sửa Axios hoặc nới bảo mật backend để che khác biệt này.

`npm test` chạy cả test chung và test Explore (cùng config `vitest.config.ts`, setup `tests/setup.ts`). Fixture chỉ được dùng trong test. Test kiểm tra debounce, URL/Back, tham số giá, phân trang, phân biệt dữ liệu rỗng/lỗi, redirect đăng nhập, ID favorite và validation/gửi review.

Các thao tác ghi dữ liệu thật và tài khoản Admin cần kiểm tra tích hợp với phiên đăng nhập hợp lệ; không tự tạo tài khoản hoặc ghi dữ liệu lên server production khi kiểm tra giao diện.

## Tích hợp dữ liệu dùng chung

- Query key nằm trong `src/lib/queryKeys.ts`. Thành phố/yêu thích dùng cùng key và response envelope với Profile; Explore dùng `select` để lấy mảng mà không đổi dữ liệu trong cache.
- Chi tiết thành phố/địa điểm, danh sách lọc và review nằm dưới prefix tài nguyên tương ứng. Không dùng prefix `explore` tách rời quy tắc cập nhật chung.
- `src/lib/invalidateRelated.ts` quy định làm mới cache sau mutation từ Explore, Profile hoặc Admin; Admin giữ export `invalidateAdmin` để các trang không phải đổi import.
- Nút đăng nhập phải truyền `backgroundLocation` hoặc dùng `OpenAuthLink` để popup giữ trang hiện tại.
- Card của Explore giữ riêng vì khác bố cục; không tạo thêm bộ gọi API hoặc auth store.
- Các file dùng chung cần phối hợp khi sửa: routes, query keys, invalidation, services và package scripts. Thành viên khác cập nhật main trước khi sửa tiếp các file này.
