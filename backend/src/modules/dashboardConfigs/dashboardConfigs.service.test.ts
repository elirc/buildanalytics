import { describe, expect, it } from "vitest";
import { defaultUpdateTarget } from "./dashboardConfigs.service.js";

describe("dashboard config default updates", () => {
  it("retains default status when a PATCH only moves the role", () => {
    expect(defaultUpdateTarget({ role: "OPS_MANAGER", isDefault: true }, { role: "PRODUCT_MANAGER" })).toEqual({
      role: "PRODUCT_MANAGER",
      isDefault: true,
    });
  });

  it("allows an explicit opt-out", () => {
    expect(defaultUpdateTarget({ role: "OPS_MANAGER", isDefault: true }, { isDefault: false })).toEqual({
      role: "OPS_MANAGER",
      isDefault: false,
    });
  });
});
