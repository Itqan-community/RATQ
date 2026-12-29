import { describe, it, expect } from 'vitest';
import { isMockRoute } from '@/lib/mockRoutes';

describe('isMockRoute', () => {
  it.each(['/resources/stacks', '/resources/roadmap', '/publishers', '/publishers/ratq', '/licenses', '/status'])(
    'isMockRoute_MockOnlyPath_True (%s)',
    (p) => expect(isMockRoute(p)).toBe(true)
  );

  it.each(['/stacks', '/stacks/tech-spec-table'])(
    'isMockRoute_StacksAlias_True (%s)',
    (p) => expect(isMockRoute(p)).toBe(true)
  );

  it.each(['/', '/resources', '/categories', '/resources/payload-foo', '/standards', '/categoriesx', '/resourcesx'])(
    'isMockRoute_LiveOrLookalikePath_False (%s)',
    (p) => expect(isMockRoute(p)).toBe(false)
  );
});
