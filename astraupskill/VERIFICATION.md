# Verification and limits

Executed: `node --experimental-vm-modules --test tests/dashboard-default.test.mjs` in the staged buildanalytics project. Eight tests passed against actual [`dashboardConfigs.service.ts`](../backend/src/modules/dashboardConfigs/dashboardConfigs.service.ts): role-only transfer, explicit unset, new default/nondefault targets, and service-level transaction spy behavior. The loader is [`tests/helpers/load-typescript.mjs`](../tests/helpers/load-typescript.mjs).

The evidence proves effective PATCH-state derivation and the peer-clear decision. It does not prove Express validation, permission middleware composition, audit persistence, PostgreSQL isolation, row locks, or browser rendering. `getById` remains outside the transaction; concurrent writers remain a limitation.

Earlier dependency-attempt records remain in the workspace checks directory; the captured runtime evidence below is the accepted terminal check. The exact original service is [`snapshots/backend__src__modules__dashboardConfigs__dashboardConfigs.service.ts.original.txt`](snapshots/backend__src__modules__dashboardConfigs__dashboardConfigs.service.ts.original.txt). Future uniqueness claims require a real database integration test.
Evidence should report command, working directory, result, and count. Do not count an install as an application test. Preserve the failed installation attempt because it explains why the dependency-free loader was needed. The staged snapshot makes before/after review reproducible without consulting canonical files. Future uniqueness claims require a real database integration test, while future authorization claims require the Express route and middleware.
The result is meaningful because tests import production code rather than reproducing its algorithm. It is still intentionally narrow: no claim is made about real network, browser, audit, or SQL behavior. The handoff records these limits so the next engineer knows which gate to add.
That boundary is part of the result: the implementation is ready for review with a passing focused runtime check, while deployment confidence still depends on the project’s normal dependency, database, HTTP, and browser gates. Reviewers should not collapse these categories into one number.

## Astra execution evidence

Astra independently ran the focused production-source suite: 8 tests passed, zero failed and zero skipped. Read the [captured output](evidence/astra-crud-b01-dashboard.log) and [exact command and limits](evidence/results.json). Earlier check records remain preserved in the workspace.
