import { test } from '@playwright/test';

/**
 * Bọc method thành một step trong report: tên step là `TênClass.tênMethod`.
 * `box: true`: khi lỗi, report chỉ vào dòng gọi method thay vì dòng bên trong lõi.
 */
export function step<This, Args extends unknown[], Return>(
  target: (this: This, ...args: Args) => Promise<Return>,
  context: ClassMethodDecoratorContext<This>,
) {
  const methodName = String(context.name);

  return function (this: This, ...args: Args): Promise<Return> {
    const className = this instanceof Object ? this.constructor.name : 'Anonymous';
    return test.step(`${className}.${methodName}`, () => target.call(this, ...args), { box: true });
  };
}
