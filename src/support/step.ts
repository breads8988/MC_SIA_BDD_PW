import { test } from '@playwright/test';

export function step<This, Args extends unknown[], Return>(
  target: (this: This, ...args: Args) => Promise<Return>,
  context: ClassMethodDecoratorContext<This>,
) {
  return function (this: This, ...args: Args): Promise<Return> {
    const name = `${(this as object).constructor.name}.${String(context.name)}`;
    return test.step(name, () => target.call(this, ...args));
  };
}
