# pw-bdd-core

Lõi dùng chung cho các project E2E Playwright + playwright-bdd + TypeScript.
Mỗi project chỉ khai báo config và ghi đè phần UI khác chuẩn (UI profile); phần còn lại dùng từ lõi.

## Package

| Package | Nội dung |
| --- | --- |
| `@breads/pw-core` | `UiProfile` (`defaultProfile`, `defineProfile`, `nativeSelect`, `labelText`), component `Form`, `Table`, `Alert`, `BasePage`, decorator `@step` |
| `@breads/eslint-config` | Luật dùng chung: cấm `waitForTimeout`, XPath không lý do, `nth()`, `any`, `!` |

## Cài đặt

Yêu cầu Node 22.12 trở lên.

```bash
npx pnpm@12.26.0 install
npx pnpm@12.26.0 --filter demo exec playwright install chromium
```

Máy đã có pnpm 12 thì bỏ `npx pnpm@12.26.0`, gõ thẳng `pnpm`.

## Lệnh

| Lệnh | Việc |
| --- | --- |
| `pnpm build` | build các package trong `packages/` |
| `pnpm check` | build + typecheck + lint (chạy trước khi commit) |
| `pnpm test` | chạy test demo |

## UI profile trong 1 phút

Component chỉ định nghĩa hành vi (điền form, chọn option, bấm nút trong dòng...).
Cách tìm phần tử và cách thao tác lấy từ profile:

```ts
import { defineProfile, nativeSelect } from '@breads/pw-core';

// App theo chuẩn ARIA: dùng defaultProfile, không phải viết gì.
// App lệch chuẩn: chỉ ghi đè phần khác.
export const myAppProfile = defineProfile({
  ...nativeSelect,                                  // dropdown là <select> gốc
  message: (root) => root.locator('.alert'),        // flash không có role
});
```

Xem ví dụ đầy đủ: `examples/demo`. Cùng một page object và một bộ test chạy trên
2 trang có markup khác nhau (`public/standard.html` với `defaultProfile`,
`public/legacy.html` với `src/profiles/legacy.profile.ts`).

## Cấu trúc

```
packages/
  core/            # @breads/pw-core
  eslint-config/   # @breads/eslint-config
examples/demo/     # server + trang HTML mẫu + test kiểm lõi
templates/project/ # khung project mới (đang chờ viết lại ở giai đoạn 3)
```

## Tiến độ

- [x] Giai đoạn 0: pnpm workspace, 2 package, build tsup
- [x] Giai đoạn 1: UiProfile, Form/Table/Alert, BasePage, @step, demo
- [ ] Giai đoạn 2: defineProject, createConfig, auth, createTest, withCleanup, ApiClient
- [ ] Giai đoạn 3: eslint-config đầy đủ (luật import theo lớp), template
- [ ] Giai đoạn 4: changesets, phát hành lên GitHub Packages
- [ ] Giai đoạn 5: kiểm chứng bằng SIA
