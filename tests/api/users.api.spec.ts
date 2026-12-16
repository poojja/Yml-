import { test, expect, createUser, deleteUser, uniqueEmail } from '../fixtures/test-data';

// Tags decide WHICH stage runs a test. Move a test between stages by changing its tag, not the YAML.
//   @smoke    -> every PR + production smoke (fast, critical paths only)
//   @api      -> DEV stage (full API suite)
//   @critical -> failure always blocks a release

test('health endpoint is up', { tag: ['@smoke', '@api', '@critical'] }, async ({ request }) => {
  const res = await request.get('/health');
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ status: 'ok' });
});

test('create user returns 201 and does not leak password', { tag: ['@smoke', '@api', '@critical'] }, async ({ request }) => {
  const user = await createUser(request);
  try {
    const res = await request.get(`/api/users/${user.id}`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ id: user.id, name: user.name, email: user.email });
    expect(body).not.toHaveProperty('password');
  } finally {
    await deleteUser(request, user.id);
  }
});

test('missing fields return 400', { tag: ['@api'] }, async ({ request }) => {
  const res = await request.post('/api/users', { data: { email: uniqueEmail() } });
  expect(res.status()).toBe(400);
});

test('duplicate email returns 409', { tag: ['@api'] }, async ({ request, user }) => {
  const res = await request.post('/api/users', {
    data: { name: 'Dup', email: user.email, password: 'x' },
  });
  expect(res.status()).toBe(409);
});

test('deleted user returns 404', { tag: ['@api'] }, async ({ request }) => {
  const user = await createUser(request);
  expect((await request.delete(`/api/users/${user.id}`)).status()).toBe(204);
  expect((await request.get(`/api/users/${user.id}`)).status()).toBe(404);
});
