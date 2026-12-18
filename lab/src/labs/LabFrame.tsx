import type { ReactNode } from 'react'
import { useProgress, progress } from '../app/progress'
import { TaskList } from '../ui/primitives'

/** Shared chrome for every laboratory: title, controls column, stage, footnote. */
export function LabFrame({
  title,
  subtitle,
  controls,
  children,
  headerRight,
  foot,
  wide,
}: {
  title: string
  subtitle?: string
  controls?: ReactNode
  children: ReactNode
  headerRight?: ReactNode
  foot?: ReactNode
  wide?: boolean
}) {
  return (
    <div className="lab">
      <div className="lab-head">
        <div>
          <h3>{title}</h3>
          {subtitle && (
            <p className="tiny muted" style={{ margin: '2px 0 0' }}>
              {subtitle}
            </p>
          )}
        </div>
        {headerRight}
      </div>
      <div className={controls ? (wide ? 'lab-body wide-controls' : 'lab-body') : 'lab-body no-controls'}>
        {controls && <div className="lab-controls">{controls}</div>}
        <div className="lab-stage">{children}</div>
      </div>
      {foot && <div className="lab-foot">{foot}</div>}
    </div>
  )
}

/**
 * Tasks a lesson sets for a lab. The lab calls `check` with the task id when the
 * learner's actions satisfy it; completion is stored in progress.
 */
export function useLabTasks(labId: string, tasks?: { id: string; text: string }[]) {
  const p = useProgress()
  const done = p.labTasks[labId] ?? []
  return {
    done,
    complete: (id: string) => progress.completeLabTask(labId, id),
    node:
      tasks && tasks.length ? (
        <div className="stack">
          <h4 style={{ fontSize: 13 }}>Tasks</h4>
          <TaskList tasks={tasks} done={done} />
          {done.length === tasks.length && <p className="tiny" style={{ color: 'var(--ok)' }}>All tasks done. You can keep experimenting freely.</p>}
        </div>
      ) : null,
  }
}
