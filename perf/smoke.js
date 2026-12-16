// k6 performance smoke test. Thresholds = quality gate: if breached, k6 exits non-zero and the stage fails.
// Run: k6 run -e BASE_URL=http://localhost:3000 perf/smoke.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],     // < 1% errors
    http_req_duration: ['p(95)<500'],   // 95% of requests under 500 ms
    checks: ['rate>0.99'],
  },
};

const BASE = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const health = http.get(`${BASE}/health`);
  check(health, { 'health is 200': (r) => r.status === 200 });

  const login = http.get(`${BASE}/login`);
  check(login, { 'login page is 200': (r) => r.status === 200 });

  sleep(1);
}
