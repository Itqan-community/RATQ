import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';

type Status = { ok: boolean; failed: ('cms' | 'payload')[] };
const deferred = <T,>() => {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
};

// Everything ClientApp talks to is faked; only its sequencing is under test.
const h = vi.hoisted(() => ({
  first: undefined as unknown, all: undefined as unknown, auth: undefined as unknown,
  authed: false, userData: undefined as unknown, mounts: 0, setStatus: undefined as unknown,
}));
vi.mock('@/i18n/config', () => ({}));
vi.mock('@/lib/payloadResources', () => ({ hydrateResourcesStaged: () => ({ first: h.first, all: h.all }) }));
vi.mock('@/lib/payloadAuth', () => ({ isLive: () => true }));
vi.mock('@/lib/hydrateUserData', () => ({ hydrateUserData: () => (h.userData as () => Promise<void>)() }));
vi.mock('@/store/useAuthStore', () => ({
  useAuthStore: { getState: () => ({ hydrateAuth: () => h.auth, get isAuthenticated() { return h.authed; } }) },
}));
vi.mock('@/store/useApiStatus', () => ({ useApiStatus: { getState: () => ({ set: (s: Status) => (h.setStatus as (s: Status) => void)(s) }) } }));
vi.mock('@/App', async () => {
  const React = await import('react');
  return { default: () => { React.useEffect(() => { h.mounts++; }, []); return <div>app</div>; } };
});

import ClientApp from '../../app/ClientApp';

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
let first: ReturnType<typeof deferred<boolean>>, all: ReturnType<typeof deferred<Status>>, auth: ReturnType<typeof deferred<void>>;
let userData: ReturnType<typeof vi.fn>;

beforeEach(() => {
  first = deferred<boolean>(); all = deferred<Status>(); auth = deferred<void>();
  userData = vi.fn(async () => {});
  Object.assign(h, { first: first.promise, all: all.promise, auth: auth.promise, authed: true, userData, mounts: 0, setStatus: vi.fn() });
  window.history.pushState({}, '', '/resources');
});
afterEach(cleanup);

describe('ClientApp boot staging', () => {
  it('ClientApp_PayloadInButSessionUnknown_StaysOnSkeleton', async () => {
    render(<ClientApp />);
    first.resolve(true);
    await flush();
    expect(screen.queryByText('app')).toBeNull(); // a signed-in user must not be treated as a guest
    auth.resolve();
    await flush();
    expect(screen.getByText('app')).toBeTruthy();
  });

  it('ClientApp_PayloadAndSessionIn_JoinsUserDataBeforeCmsFinishes', async () => {
    render(<ClientApp />);
    first.resolve(true); auth.resolve();
    await flush();
    expect(userData).toHaveBeenCalledTimes(1);
    expect(screen.getByText('app')).toBeTruthy();
  });

  it('ClientApp_PayloadDown_WaitsForAllBeforeRenderingAndJoining', async () => {
    render(<ClientApp />);
    first.resolve(false); auth.resolve();
    await flush();
    expect(screen.queryByText('app')).toBeNull();
    expect(userData).not.toHaveBeenCalled();
    all.resolve({ ok: true, failed: ['payload'] });
    await flush();
    expect(screen.getByText('app')).toBeTruthy();
    expect(userData).toHaveBeenCalledTimes(1);
  });

  it('ClientApp_CmsPath_WaitsForAllSources', async () => {
    window.history.pushState({}, '', '/resources/cms-4');
    render(<ClientApp />);
    first.resolve(true); auth.resolve();
    await flush();
    expect(screen.queryByText('app')).toBeNull();
    all.resolve({ ok: true, failed: [] });
    await flush();
    expect(screen.getByText('app')).toBeTruthy();
  });

  it('ClientApp_CmsMergesLater_RemountsOnceAndPublishesStatus', async () => {
    render(<ClientApp />);
    first.resolve(true); auth.resolve();
    await flush();
    expect(h.mounts).toBe(1);
    all.resolve({ ok: true, failed: [] });
    await flush();
    expect(h.mounts).toBe(2);
    expect(h.setStatus).toHaveBeenCalledWith({ ok: true, failed: [] });
  });

  it('ClientApp_CmsFailed_DoesNotRemountButPublishesStatus', async () => {
    render(<ClientApp />);
    first.resolve(true); auth.resolve();
    await flush();
    all.resolve({ ok: true, failed: ['cms'] });
    await flush();
    expect(h.mounts).toBe(1); // nothing new to show, so typed input survives
    expect(h.setStatus).toHaveBeenCalledWith({ ok: true, failed: ['cms'] });
  });
});
