import SiteShell from './SiteShell'
import Timeline from './Timeline'

/** 独立事记页：人生大事记，倒序排列，中轴随滚动绘制 */
export default function TimelinePage() {
  return (
    <SiteShell page="timeline">
      <main className="main--timeline">
        <Timeline />
      </main>
    </SiteShell>
  )
}
