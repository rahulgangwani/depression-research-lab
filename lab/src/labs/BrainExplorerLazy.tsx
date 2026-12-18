import { Suspense, lazy } from 'react'

/**
 * The 3D explorer pulls in Three.js, which is most of the application's
 * JavaScript weight. Loading it on demand keeps every other page fast.
 */
const Inner = lazy(() => import('./BrainExplorer').then((m) => ({ default: m.BrainExplorer })))

export function BrainExplorerLazy(props: { focus?: string[]; compact?: boolean }) {
  return (
    <Suspense
      fallback={
        <div className="brain-loading" role="status">
          Loading the 3D brain…
        </div>
      }
    >
      <Inner {...props} />
    </Suspense>
  )
}
