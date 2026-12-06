import { test, expect } from '@playwright/test';
import { defaultProfile, defineProfile, nativeSelect, type UiProfile } from '@breads/pw-core';
import { ClaimDemoPage } from '../src/pages/claim-demo.page';
import { legacyProfile } from '../src/profiles/legacy.profile';

// Cùng một bộ test, cùng một page object, chạy trên 2 kiểu markup khác nhau.
// Chỉ profile thay đổi: đó là điều lõi cần chứng minh.
interface Variant {
  name: string;
  path: string;
  ui: UiProfile;
}

const variants: Variant[] = [
  { name: 'trang chuẩn ARIA + defaultProfile', path: '/standard.html', ui: defaultProfile },
  { name: 'trang legacy + legacyProfile', path: '/legacy.html', ui: legacyProfile },
];

for (const variant of variants) {
  test.describe(variant.name, () => {
    let claimPage: ClaimDemoPage;

    test.beforeEach(async ({ page }) => {
      claimPage = new ClaimDemoPage(page, variant.ui, variant.path);
      await claimPage.goto();
    });

    test('label có dấu * vẫn tìm được, không nhầm sang "Email xác nhận"', async () => {
      await expect(claimPage.form.field('Email')).toHaveAttribute('id', 'email');
    });

    test('Form: điền đủ thông tin (label, placeholder, dropdown, checkbox) rồi lưu', async () => {
      await claimPage.form.fill({
        Email: 'a@example.com',
        'Họ tên': 'Nguyễn Văn A',
        'Tìm khách hàng': 'Công ty X',
      });
      await claimPage.form.choose('Loại claim', 'Tai nạn');
      await claimPage.form.setChecked('Đồng ý điều khoản', true);
      await claimPage.form.submit('Lưu');

      await claimPage.formAlert.expectText('Đã lưu: Nguyễn Văn A | Tai nạn | đồng ý điều khoản | khách: Công ty X');
    });

    test('Form: bỏ trống Email thì báo lỗi ở ô Email', async () => {
      await claimPage.form.submit('Lưu');

      await claimPage.form.expectFieldError('Email', 'Email là bắt buộc');
    });

    test('Table: xoá một dòng', async () => {
      await claimPage.claims.clickInRow('CL-001', 'Xoá');

      await expect(claimPage.claims.row('CL-001')).toHaveCount(0);
      await expect(claimPage.claims.row('CL-002')).toBeVisible();
    });

    test('waitForIdle: đợi hết spinner rồi mới đi tiếp', async () => {
      await claimPage.claims.clickInRow('CL-001', 'Xoá');
      await claimPage.reloadClaims();
      await claimPage.waitForIdle();

      // Timeout ngắn có chủ đích: nếu waitForIdle không đợi spinner (800ms) thì dòng chưa kịp hiện lại
      await expect(claimPage.claims.row('CL-001')).toBeVisible({ timeout: 100 });
    });

    test('Dialog: xoá tất cả qua hộp thoại xác nhận', async () => {
      await claimPage.deleteAllClaims();

      await expect(claimPage.emptyClaimsText).toBeVisible();
    });
  });
}

test.describe('defineProfile(nativeSelect) trên trang chuẩn', () => {
  test('chọn option trong <select> gốc', async ({ page }) => {
    const nativeSelectProfile = defineProfile(nativeSelect);
    const claimPage = new ClaimDemoPage(page, nativeSelectProfile, '/standard.html');
    await claimPage.goto();

    await claimPage.form.choose('Kênh liên hệ', 'Điện thoại');

    await expect(claimPage.form.field('Kênh liên hệ')).toHaveValue('Điện thoại');
  });
});
