# Luật repo lõi `pw-bdd-core` (đọc trước khi viết code)

Repo này chứa package dùng chung, KHÔNG chứa test nghiệp vụ của project nào.
Luật cho code của từng project nằm ở `templates/project/CLAUDE.md`.

Stack: pnpm workspace, Playwright Test, playwright-bdd, TypeScript (strict), tsup.

## Cấu trúc
- `packages/core`: `@breads/pw-core`, build bằng tsup ra ESM + CJS + `.d.ts`.
- `packages/eslint-config`: `@breads/eslint-config`.
- `examples/demo`: server `node:http` + trang HTML mẫu + test, dùng để kiểm lõi.
- `templates/project`: khung project mới (giai đoạn 3 sẽ viết lại theo lõi).

## Luật
- Luật vàng: chỉ đưa vào lõi thứ đã lặp lại ở ít nhất 2 project (trừ phần nền: config, auth, fixture tag).
- Component chỉ có hành vi; mọi cách tìm/thao tác phần tử đi qua `UiProfile`.
- Tên biến, tham số rõ nghĩa (`project`, `credentials`, `options`), không viết tắt kiểu `p`, `c`, `o`.
- `@playwright/test` là peerDependency của lõi: không thêm vào `dependencies`.
- Mỗi thay đổi trong lõi phải có test trong `examples/demo`, chạy được với cả `defaultProfile` và profile ghi đè.
- Cấm: `any`, `as` (trừ `as const`), `!`, `@ts-ignore`, `waitForTimeout`, XPath, `nth()`.
- Locator trong `filter({ has })` được tìm tính từ phần tử ngoài: bắt đầu từ `page`, không từ `root`.

## pnpm
Máy chưa có pnpm thì dùng `npx pnpm@12.26.0 <lệnh>` (bản pnpm ghim trong `packageManager`).

## Trước khi báo xong
```
pnpm check
pnpm test
```
