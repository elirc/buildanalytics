# Before and after: the role-only PATCH

Before:

```ts
if (input.isDefault && input.role) {
  await tx.dashboardConfig.updateMany({ where: { role: input.role, id: { not: id } }, data: { isDefault: false } });
}
```

With stored `{id:"a",role:"OPS_MANAGER",isDefault:true}` and PATCH `{role:"PRODUCT_MANAGER"}`, the isDefault condition is false because it is omitted. The row moves, but an existing PRODUCT_MANAGER default remains. The code inspected request presence instead of next persisted state.

After:

```ts
const target = defaultUpdateTarget(existing, input);
if (target.isDefault) {
  await tx.dashboardConfig.updateMany({ where: { role: target.role, id: { not: id } }, data: { isDefault: false } });
}
```

For `{role:"PRODUCT_MANAGER"}`, target is PRODUCT_MANAGER/default true and PRODUCT_MANAGER peers are cleared. For `{isDefault:false}`, target is OPS_MANAGER/false and no peer update runs. For `{role:"PRODUCT_MANAGER",isDefault:false}`, the row moves without clearing PRODUCT_MANAGER peers. [`dashboard-default.test.mjs`](../tests/dashboard-default.test.mjs) calls the actual service with a transaction spy; it does not merely test a copied helper.
The smallest safe patch preserves getById, transaction structure, update payload, and controller audit. A reviewer should still ask whether role moves are product-approved; the invariant says which row is default, while product policy decides whether role moves are allowed. If policy later forbids active-role moves, add validation and a regression instead of changing the peer predicate silently. This is a correctness repair, not a redesign.
The before/after also teaches failure handling. If getById cannot find the config, the service throws before starting the transaction. If the transaction fails, the controller does not record success. Those paths are not conflated with the default invariant; each deserves its own test when its implementation changes.
