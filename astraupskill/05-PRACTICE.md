# Practice tasks

Use [`dashboardConfigs.service.ts`](../backend/src/modules/dashboardConfigs/dashboardConfigs.service.ts) before reading solutions.

1. Existing `{role:"OPS_MANAGER",isDefault:true}`; PATCH `{role:"PRODUCT_MANAGER"}`; another PRODUCT_MANAGER default exists. Predict target and exact peer predicate.
2. Same row; PATCH `{isDefault:false}`. Predict target and whether `updateMany` runs.
3. Existing OPS_MANAGER false; PATCH `{role:"PRODUCT_MANAGER",isDefault:true}`. Predict peer clearing.
4. Existing OPS_MANAGER true; PATCH `{role:"PRODUCT_MANAGER",isDefault:false}`. Predict whether the row is default and whether peers change.
5. Existing OPS_MANAGER true; PATCH `{name:"Renamed"}`. Predict effective role/flag and writes.
6. Explain which audit event follows a successful controller call and what current tests cannot prove.
7. Propose a two-process integration test for competing PRODUCT_MANAGER defaults. State why the current pre-read and spy do not establish SQL isolation.

For each answer write input, effective state, side effect, and failure result. Do not add a tenant or queue layer absent from this codebase.
For a harder variation, write the ordered call log: findUnique, transaction updateMany, transaction update, then controller audit. Decide which entries need a controller test. State whether two competing moves should serialize, reject, or use last-write-wins, then name a database mechanism supporting that policy. If update throws after peer clearing, explain what a real transaction promises and what a spy only approximates. Keep the exercise about actual dashboard config code.
For each case, write the expected `target` object before writing the expected Prisma call. This forces a distinction between next state and side effect. Then explain what a user sees: a saved dashboard, a validation error, a not-found error, or a conflict that still needs a future database policy.
