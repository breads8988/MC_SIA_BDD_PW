# Luật framework (đọc trước khi viết code)

Stack: Playwright Test + playwright-bdd + TypeScript (strict) + Zod.

## Kiến trúc và luật phụ thuộc
- features/*.feature -> src/steps -> src/fixtures -> src/pages | src/api | src/data -> src/config
- Chỉ import theo chiều trên. ESLint chặn import sai lớp.
- Page object chỉ làm UI, KHÔNG gọi API. API client không import Page.
- Chỉ src/config được đọc process.env.

## Pyramid
- Phần lớn logic nghiệp vụ test ở tầng API: tests/api/*.spec.ts (Playwright Test thường, không Gherkin).
- UI chỉ cho vài luồng quan trọng: features/*.feature.
- Cái gì test được bằng API thì không test bằng UI.

## Bắt buộc
- Step: dùng Given/When/Then từ src/steps/bdd.ts, tối đa ~5 dòng, chỉ gọi fixture.
- State giữa các step: chỉ qua fixture `ctx`. expect import từ src/fixtures.
- Page mới: kế thừa BasePage, làm theo src/pages/order-detail.page.ts. Khai báo field rồi gán trong constructor.
- Step mới: tìm step có sẵn trước; làm theo src/steps/order.steps.ts. Đặt file step theo domain.
- Response API: luôn parse bằng Zod schema trong src/api/schemas.ts.
- Test data: dùng factory trong src/data, tạo qua API trong bước Given.
- Gherkin: ngôn ngữ nghiệp vụ, 3-5 step/scenario, Given là state, Then là kết quả quan sát được.
- Role đăng nhập: tag @admin / @guest (mặc định user).

## Cấm
- any, as (trừ as const), !, @ts-ignore
- waitForTimeout, XPath, CSS dài, nth()
- `expect(await x.isVisible())`: dùng `await expect(x).toBeVisible()`
- Locator, page, request trực tiếp trong step
- Khởi tạo field bằng this.page tại chỗ khai báo (lỗi từ Playwright 1.65)
- @only, @fail; @fixme phải kèm ticket

## Trước khi báo xong
npm run check && npm run test:api
