import { usePageMeta } from '../../lib/seo';
import { PageHeader } from '../../components/UI';
import { ConsoleAnalytics } from '../../components/analytics/ConsoleAnalytics';

export function ConsoleReports() {
  usePageMeta('Reports & Analytics, Reagansoft console');
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insight"
        title="Reports & Analytics"
        description="Real-time business intelligence across revenue, delivery, billing and operations. Filter by period, compare performance, and export actual data."
      />
      <ConsoleAnalytics />
    </div>
  );
}
