import { test as base } from 'playwright-bdd';
import { LoginPage } from '../pages/login.page';
import { OrdersPage } from '../pages/orders.page';
import { OrderDetailPage } from '../pages/order-detail.page';
import { ApiClient } from '../api/client';
import type { User } from '../api/schemas';

// Dữ liệu truyền giữa các step trong MỘT scenario (thay cho World của Cucumber).
export interface ScenarioContext {
  user?: User;
  orderId?: string;
}

type Fixtures = {
  loginPage: LoginPage;
  ordersPage: OrdersPage;
  orderDetailPage: OrderDetailPage;
  api: ApiClient;
  ctx: ScenarioContext;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  ordersPage: async ({ page }, use) => use(new OrdersPage(page)),
  orderDetailPage: async ({ page }, use) => use(new OrderDetailPage(page)),
  api: async ({ request }, use) => use(new ApiClient(request)),
  ctx: async ({}, use) => use({}), // mỗi scenario một object mới

  // Chọn cookie theo tag: @guest = chưa đăng nhập, @admin = admin, mặc định = user.
  storageState: async ({ $tags, storageState }, use) => {
    if ($tags.includes('@guest')) {
      storageState = { cookies: [], origins: [] };
    } else if ($tags.includes('@admin')) {
      storageState = '.auth/admin.json';
    } else {
      storageState = '.auth/user.json';
    }
    await use(storageState);
  },
});

export { expect } from '@playwright/test'; // step lấy expect từ đây
