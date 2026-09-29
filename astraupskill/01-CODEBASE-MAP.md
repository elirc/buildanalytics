# Codebase map

Start at [dashboardConfigs.routes.ts](../backend/src/modules/dashboardConfigs/dashboardConfigs.routes.ts). Express applies requirePermission("dashboard:configure"), validates body and params, and invokes the controller. The controller calls dashboardConfigsService.update(id, request.body), then records DASHBOARD_CONFIG_UPDATED after success.

The service in [dashboardConfigs.service.ts](../backend/src/modules/dashboardConfigs/dashboardConfigs.service.ts) calls getById first. A missing row raises NOT_FOUND. Its transaction can call dashboardConfig.updateMany to clear peer defaults, followed by dashboardConfig.update for requested fields. Prisma is direct in this module; there is no hidden repository class.

The schema in [dashboardConfigs.schemas.ts](../backend/src/modules/dashboardConfigs/dashboardConfigs.schemas.ts) restricts roles and layout widgets. It validates shape before the service, but it cannot enforce a cross-row default invariant. React files under frontend/src/features/dashboardConfigs consume layout data and do not establish uniqueness.

Trace PATCH {role:"PRODUCT_MANAGER"} against {id:"admin-1",role:"OPS_MANAGER",isDefault:true}. Validation accepts the role. The service reads the row, derives {role:"PRODUCT_MANAGER",isDefault:true}, clears PRODUCT_MANAGER peers except admin-1, updates the row, and returns it. PATCH {isDefault:false} derives OPS_MANAGER/false and skips peer clearing.

Read [dashboard-default.test.mjs](../tests/dashboard-default.test.mjs) beside the service. Its Prisma spy records the clear predicate and update call. That is enough to review effective-state logic. It cannot prove middleware composition, audit persistence, or a real database lock; those require separate integration evidence. The useful map marks each owner instead of inventing layers.

Notice the ordering. Zod owns shape, the service owns effective state, Prisma owns writes, and the controller owns the success audit after the service returns. If updateMany throws, update should not run in a real transaction. If getById returns null, no transaction should begin. These are useful negative paths for a controller or database integration test even though the dependency-free service test focuses on the role invariant.
