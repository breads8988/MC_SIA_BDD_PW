# MC_SIA_BDD_PW

Framework E2E: Playwright Test + playwright-bdd + TypeScript + Zod. Theo mô hình pyramid: API dày, UI mỏng.

## Cài đặt

```bash
npm install
npx playwright install chromium
cp .env.example .env   # điền tài khoản test (tùy chọn)
```

Yêu cầu Node 22 trở lên.

## Chạy

| Lệnh | Việc |
| --- | --- |
| `npm run check` | typecheck + lint + bddgen (chạy trước khi commit) |
| `npm run test:api` | test API (không browser) |
| `npm run test:ui` | test UI từ file .feature |
| `npm run test:smoke` | chỉ các test gắn `@smoke` |
| `npm test` | chạy hết |

Chọn môi trường: `ENV=staging npm test` hoặc `BASE_URL=https://... npm test`.

## Cấu trúc

```
features/            # Gherkin cho các luồng UI quan trọng
tests/api/           # test API (Playwright Test thường)
src/
  steps/             # step definitions theo domain, chỉ gọi fixture
  fixtures/          # page object, api client, ctx, storageState theo tag
  pages/ components/ # page object (chỉ UI)
  api/               # ApiClient + Zod schemas
  data/              # factory tạo test data
  config/            # môi trường, nơi duy nhất đọc process.env
  setup/             # đăng nhập một lần, lưu .auth/<role>.json
  support/           # decorator @step
```

3 project trong `playwright.config.ts`: `setup` -> `api`, `ui`.

## Lưu ý

- Endpoint, locator và tài khoản trong code mẫu là VÍ DỤ: thay theo app thật.
- `.auth/` chứa cookie thật, không commit.
- Luật cho AI và người viết code: xem `CLAUDE.md`.
