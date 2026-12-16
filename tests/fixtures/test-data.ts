// Every test creates its OWN data through the API and deletes it afterwards.
// No shared accounts, no dependence on test order -> safe to run in parallel and in shards.
import { test as base, expect, APIRequestContext } from '@playwright/test';

export type TestUser = { id: string; name: string; email: string; password: string };

export function uniqueEmail(prefix = 'qa'): string {
  return `${prefix}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@example.test`;
}

export async function createUser(request: APIRequestContext, overrides: Partial<TestUser> = {}): Promise<TestUser> {
  const payload = { name: 'QA User', email: uniqueEmail(), password: 'S3cure!pass', ...overrides };
  const res = await request.post('/api/users', { data: payload });
  expect(res.status(), await res.text()).toBe(201);
  const body = await res.json();
  return { ...payload, id: body.id };
}

export async function deleteUser(request: APIRequestContext, id: string): Promise<void> {
  await request.delete(`/api/users/${id}`); // ignore 404: test may have deleted it already
}

// Fixture: any test that asks for `user` gets a fresh user, cleaned up automatically.
export const test = base.extend<{ user: TestUser }>({
  user: async ({ request }, use) => {
    const user = await createUser(request);
    await use(user);
    await deleteUser(request, user.id);
  },
});

export { expect };
