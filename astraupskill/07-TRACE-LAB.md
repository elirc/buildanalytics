# Trace lab: OPS_MANAGER to PRODUCT_MANAGER

Persist `{id:"admin-1",role:"OPS_MANAGER",isDefault:true}` and `{id:"manager-1",role:"PRODUCT_MANAGER",isDefault:true}`. Send PATCH `{role:"PRODUCT_MANAGER"}`.

| Boundary | Value | Effect |
| --- | --- | --- |
| permission middleware | dashboard:configure | request may continue |
| Zod body | legal PRODUCT_MANAGER enum | body accepted |
| getById | OPS_MANAGER/default row | no write; 404 if absent |
| effective target | PRODUCT_MANAGER/default true | next state established |
| updateMany | PRODUCT_MANAGER, id not admin-1 | manager-1 becomes nondefault |
| update | role PRODUCT_MANAGER | admin-1 becomes default |
| audit | updated id | recorded after success |

Replay `{isDefault:false}`: target OPS_MANAGER/false, no peer clear. Replay `{role:"PRODUCT_MANAGER",isDefault:false}`: target PRODUCT_MANAGER/false, no peer clear. Finally replay two concurrent role moves. The spy predicts two calls but cannot predict SQL isolation. End the trace with that unknown rather than upgrading a unit result into a distributed guarantee.
Add a missing-id branch: permission and validation pass, getById returns null, AppError NOT_FOUND ends the path, and no transaction calls appear. Add an unauthorized branch separately: middleware should stop before the controller, a property this service-only test cannot establish. Finally replay two concurrent role moves. The spy predicts two clear calls but cannot predict SQL isolation. End the trace with that unknown.
Write the trace twice: once for a successful transfer and once for explicit unset. Circle every point where a write is possible. The successful trace has peer clear plus update; the unset trace has only update. This side-by-side comparison makes an omitted-field bug obvious during code review.
