export type KpiFormat = 'number' | 'money' | 'percent';
export type KpiTone = 'green' | 'amber' | 'red' | 'blue' | 'violet' | 'gray' | 'cyan';

export interface Kpi {
  key: string;
  label: string;
  value: number;
  format: KpiFormat;
  change?: number | null;
  sub?: string;
  tone?: KpiTone;
  invert?: boolean;
}

export interface SeriesPoint {
  key: string;
  label: string;
  value: number;
}

export interface AnalyticsRange {
  preset: string;
  label: string;
  from: string;
  to: string;
  days: number;
  bucket: 'day' | 'month';
}

export interface AdminAnalytics {
  role: string;
  scope: 'organization' | 'assigned';
  range: AnalyticsRange;
  kpis: Kpi[];
  series: {
    revenue: SeriesPoint[];
    expenses: SeriesPoint[];
    projects: SeriesPoint[];
    tasks: SeriesPoint[];
  };
  distributions: {
    project_status: { status: string; c: number }[];
    invoice_status: { status: string; c: number; total: number; paid: number }[];
    expense_categories: { category: string; total: number }[];
    payment_methods: { method: string; c: number; total: number }[];
    service_mix: { name: string; c: number }[];
    task_status: { status: string; c: number }[];
  };
  rankings: { top_clients: { full_name: string; company?: string | null; total: number }[] };
  recent_activity: { action: string; entity_type?: string; created_at: string; full_name?: string | null }[];
  generated_at: string;
}

export interface ClientAnalytics {
  role: 'client';
  scope: 'personal';
  range: AnalyticsRange;
  kpis: Kpi[];
  series: {
    invoices: SeriesPoint[];
    payments: SeriesPoint[];
    projects: SeriesPoint[];
  };
  distributions: {
    project_status: { status: string; c: number }[];
    invoice_status: { status: string; c: number; total: number }[];
    service_mix: { name: string; c: number }[];
  };
  recent_projects: { id: number; ref_no: string; title: string; status: string; progress: number; updated_at: string; service?: string | null }[];
  recent_invoices: { id: number; invoice_no: string; status: string; total: number; amount_paid: number; due_date?: string | null }[];
  generated_at: string;
}
