import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTypeScript } from './helpers/load-typescript.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
let existing = { id: 'cfg-1', role: 'OPS_MANAGER', isDefault: true };
const updates = [];
const writes = [];
const transaction = {
  dashboardConfig: {
    async updateMany(args) { updates.push(args); },
    async update(args) { writes.push(args); return { ...existing, ...args.data }; },
  },
};
const prismaStub = {
  dashboardConfig: { async findUnique() { return existing; } },
  async $transaction(callback) { return callback(transaction); },
};
const { defaultUpdateTarget, dashboardConfigsService } = await loadTypeScript('backend/src/modules/dashboardConfigs/dashboardConfigs.service.ts', {
  root,
  aliasRoot: path.join(root, 'backend/src'),
  stubs: {
    '@prisma/client': { Prisma: {} },
    '../../db/prisma.js': { prisma: prismaStub },
    '../../shared/errors/AppError.js': { AppError: class extends Error {} },
    '../../shared/errors/errorCodes.js': { ERROR_CODES: { NOT_FOUND: 'NOT_FOUND' } },
    '../../shared/permissions.js': { hasPermission: () => true },
    './widgets.js': { WIDGET_IDS: [], widgetPermission: () => 'dashboard:view' },
  },
});

test('role-only move preserves default and changes its target role', () => {
  assert.equal(JSON.stringify(defaultUpdateTarget({ role: 'OPS_MANAGER', isDefault: true }, { role: 'PRODUCT_MANAGER' })), JSON.stringify({ role: 'PRODUCT_MANAGER', isDefault: true }));
});

test('explicit false unsets default', () => {
  assert.equal(JSON.stringify(defaultUpdateTarget({ role: 'OPS_MANAGER', isDefault: true }, { isDefault: false })), JSON.stringify({ role: 'OPS_MANAGER', isDefault: false }));
});

test('new default and nondefault role updates are represented precisely', () => {
  assert.equal(JSON.stringify(defaultUpdateTarget({ role: 'OPS_MANAGER', isDefault: false }, { role: 'PRODUCT_MANAGER', isDefault: true })), JSON.stringify({ role: 'PRODUCT_MANAGER', isDefault: true }));
  assert.equal(JSON.stringify(defaultUpdateTarget({ role: 'OPS_MANAGER', isDefault: true }, { role: 'PRODUCT_MANAGER', isDefault: false })), JSON.stringify({ role: 'PRODUCT_MANAGER', isDefault: false }));
});

test('service PATCH clears the new role peer only when effective config remains default', async () => {
  updates.length = 0;
  existing = { id: 'cfg-1', role: 'OPS_MANAGER', isDefault: true };
  await dashboardConfigsService.update('cfg-1', { role: 'PRODUCT_MANAGER' });
  assert.equal(JSON.stringify(updates), JSON.stringify([{ where: { role: 'PRODUCT_MANAGER', id: { not: 'cfg-1' } }, data: { isDefault: false } }]));

  updates.length = 0;
  existing = { id: 'cfg-1', role: 'OPS_MANAGER', isDefault: true };
  await dashboardConfigsService.update('cfg-1', { isDefault: false });
  assert.equal(JSON.stringify(updates), JSON.stringify([]));
});

test('service setting default without role clears peers for persisted role', async () => {
  updates.length = 0; writes.length = 0;
  existing = { id: 'cfg-1', role: 'OPS_MANAGER', isDefault: false };
  const result = await dashboardConfigsService.update('cfg-1', { isDefault: true });
  assert.equal(updates.length, 1);
  assert.equal(updates[0].where.role, 'OPS_MANAGER');
  assert.equal(writes.length, 1);
  assert.equal(result.isDefault, true);
});

test('service moves a nondefault without changing peer defaults', async () => {
  updates.length = 0; writes.length = 0;
  existing = { id: 'cfg-1', role: 'OPS_MANAGER', isDefault: false };
  const result = await dashboardConfigsService.update('cfg-1', { role: 'PRODUCT_MANAGER' });
  assert.equal(updates.length, 0);
  assert.equal(writes.length, 1);
  assert.equal(result.role, 'PRODUCT_MANAGER');
  assert.equal(result.isDefault, false);
});

test('renaming an existing default still clears peers for its effective role', async () => {
  updates.length = 0; writes.length = 0;
  existing = { id: 'cfg-1', role: 'OPS_MANAGER', isDefault: true };
  const result = await dashboardConfigsService.update('cfg-1', { name: 'Renamed' });
  assert.equal(updates[0].where.role, 'OPS_MANAGER');
  assert.equal(updates[0].where.id.not, 'cfg-1');
  assert.equal(result.name, 'Renamed');
  assert.equal(result.isDefault, true);
});

test('missing config fails before either write', async () => {
  updates.length = 0; writes.length = 0;
  existing = null;
  await assert.rejects(() => dashboardConfigsService.update('missing', { isDefault: true }));
  assert.equal(updates.length, 0);
  assert.equal(writes.length, 0);
});
