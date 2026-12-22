'use client';
import { useEffect, useState } from 'react';
import '@/i18n/config';
import App from '@/App';
import { hydrateResourcesStaged } from '@/lib/payloadResources';
import { useApiStatus } from '@/store/useApiStatus';
import { isLive } from '@/lib/payloadAuth';
import { hydrateUserData } from '@/lib/hydrateUserData';
import { useAuthStore } from '@/store/useAuthStore';
import { isStaticPath } from '@/lib/staticRoutes';
import { Skeleton } from '@/components/ui/Skeleton';

// The design is a react-router SPA; BrowserRouter handles every path under the catch-all.
// Pages read the repo synchronously, so live data must land before the first render.
export default function ClientApp() {
  // loading -> partial (Payload resources in, CMS still loading) -> full (every source in, user data joined).
  const [stage, setStage] = useState<'loading' | 'partial' | 'full'>('loading');
  // Entry on a static page (about, legal, ...) needs no data, so render at once instead of a blank wait.
  const [early] = useState(() => isStaticPath(window.location.pathname));
  useEffect(() => {
    const { first, all } = hydrateResourcesStaged();
    const auth = Promise.resolve(isLive() ? useAuthStore.getState().hydrateAuth() : undefined).catch(() => undefined);
    // Requests join against the resource list and need the session. The CMS adds no requests or keys, so Payload
    // alone is enough; if Payload failed, wait for the merged list like before. Resolves true = Payload is in.
    const userReady = Promise.all([first, auth]).then(async ([ok]) => {
      if (!ok) await all;
      if (useAuthStore.getState().isAuthenticated && isLive()) await hydrateUserData().catch(() => undefined); // a failed join must not block the page or the status
      return ok;
    });
    // Render on Payload alone (~1s) instead of waiting ~15s for the CMS, but only once the session is known (a signed-in
    // user must never look like a guest). Skipped for static entry pages (they already render) and for cms-* paths,
    // whose page needs the CMS data on first paint.
    if (!early && !window.location.pathname.includes('cms-')) void userReady.then((ok) => ok && setStage((s) => (s === 'loading' ? 'partial' : s)));
    Promise.all([all, userReady])
      .then(([status]) => {
        // Down state is rendered per data route by ApiDownGate; static pages keep working.
        useApiStatus.getState().set(status);
        // The CMS failing adds nothing to show, so keep the mounted app (and what the user typed).
        setStage((s) => (s === 'partial' && status.failed.includes('cms') ? s : 'full'));
      })
      .catch(() => setStage('full'));
  }, [early]);
  if (stage === 'loading' && !early) {
    return (
      <div role="status" aria-busy="true" className="container mx-auto px-4 py-16 space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }
  // ponytail: key remounts App when more data lands (CMS merged, user data joined) because pages read the repo during
  // render; ceiling: local page state (search text, wizard) resets once. Upgrade path: a repo subscription instead of a remount.
  return <App key={stage === 'loading' ? 'early' : stage} />;
}
