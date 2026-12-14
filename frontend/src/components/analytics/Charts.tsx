import {
  ResponsiveContainer, AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ComposedChart,
} from 'recharts';
import { money, titleCase } from '../../lib/format';
import type { SeriesPoint } from './types';
import { ChartEmpty, chartTooltipStyle, PALETTE, formatAxisMoney } from './AnalyticsPrimitives';

type Row = Record<string, unknown>;

export function TrendAreaChart({ data, dataKey = 'value', name = 'Value', color = '#2563eb', moneyFormat = false, height = 280 }: {
  data: SeriesPoint[]; dataKey?: string; name?: string; color?: string; moneyFormat?: boolean; height?: number;
}) {
  if (!data.length) return <ChartEmpty />;
  const id = `grad-${name.replace(/\W/g, '')}`;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data as unknown as Row[]} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.35} />
              <stop offset="95%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" stroke="#e6eef8" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={{ stroke: '#e6eef8' }} minTickGap={24} />
          <YAxis tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={false} width={52} tickFormatter={(v: any) => moneyFormat ? formatAxisMoney(Number(v)) : String(v)} />
          <Tooltip {...chartTooltipStyle()} formatter={(v: any) => [moneyFormat ? money(v) : v, name]} />
          <Area type="monotone" dataKey={dataKey} name={name} stroke={color} strokeWidth={2.5} fill={`url(#${id})`} activeDot={{ r: 4 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DualAreaChart({ data, a, b, aName, bName, aColor = '#2563eb', bColor = '#f59e0b', moneyFormat = false, height = 300 }: {
  data: Row[]; a: string; b: string; aName: string; bName: string; aColor?: string; bColor?: string; moneyFormat?: boolean; height?: number;
}) {
  if (!data.length) return <ChartEmpty />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={aColor} stopOpacity={0.28} /><stop offset="95%" stopColor={aColor} stopOpacity={0.01} /></linearGradient>
            <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={bColor} stopOpacity={0.22} /><stop offset="95%" stopColor={bColor} stopOpacity={0.01} /></linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" stroke="#e6eef8" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={{ stroke: '#e6eef8' }} minTickGap={24} />
          <YAxis tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={false} width={52} tickFormatter={(v: any) => moneyFormat ? formatAxisMoney(Number(v)) : String(v)} />
          <Tooltip {...chartTooltipStyle()} formatter={(v: any, n: any) => [moneyFormat ? money(v) : v, n]} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Area type="monotone" dataKey={a} name={aName} stroke={aColor} strokeWidth={2.5} fill="url(#ga)" />
          <Area type="monotone" dataKey={b} name={bName} stroke={bColor} strokeWidth={2.5} fill="url(#gb)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SimpleBarChart({ data, dataKey = 'value', nameKey = 'label', name = 'Value', color = '#2563eb', moneyFormat = false, height = 280, horizontal = false }: {
  data: Row[]; dataKey?: string; nameKey?: string; name?: string; color?: string; moneyFormat?: boolean; height?: number; horizontal?: boolean;
}) {
  if (!data.length) return <ChartEmpty />;
  if (horizontal) {
    return (
      <div style={{ height: Math.max(height, data.length * 36) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#e6eef8" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={false} tickFormatter={(v: any) => moneyFormat ? formatAxisMoney(Number(v)) : String(v)} />
            <YAxis type="category" dataKey={nameKey} tick={{ fontSize: 10, fill: '#4b5f7a' }} tickLine={false} axisLine={false} width={110} />
            <Tooltip {...chartTooltipStyle()} formatter={(v: any) => [moneyFormat ? money(v) : v, name]} />
            <Bar dataKey={dataKey} name={name} fill={color} radius={[0, 6, 6, 0]} barSize={18} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 4" stroke="#e6eef8" vertical={false} />
          <XAxis dataKey={nameKey} tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={{ stroke: '#e6eef8' }} />
          <YAxis tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={false} width={48} tickFormatter={(v: any) => moneyFormat ? formatAxisMoney(Number(v)) : String(v)} />
          <Tooltip {...chartTooltipStyle()} formatter={(v: any) => [moneyFormat ? money(v) : v, name]} />
          <Bar dataKey={dataKey} name={name} fill={color} radius={[6, 6, 0, 0]} barSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data, nameKey = 'name', valueKey = 'value', moneyFormat = false, height = 280 }: {
  data: Row[]; nameKey?: string; valueKey?: string; moneyFormat?: boolean; height?: number;
}) {
  const clean = data.filter((d) => Number(d[valueKey]) > 0);
  if (!clean.length) return <ChartEmpty />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={clean} dataKey={valueKey} nameKey={nameKey} innerRadius="58%" outerRadius="82%" paddingAngle={3} stroke="#fff" strokeWidth={2}>
            {clean.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
          </Pie>
          <Tooltip {...chartTooltipStyle()} formatter={(v: any, n: any) => [moneyFormat ? money(v) : v, titleCase(String(n))]} />
          <Legend wrapperStyle={{ fontSize: 11 }} formatter={(v: any) => titleCase(String(v))} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SimpleLineChart({ data, lines, height = 280, moneyFormat = false }: {
  data: Row[]; lines: { key: string; name: string; color: string }[]; height?: number; moneyFormat?: boolean;
}) {
  if (!data.length) return <ChartEmpty />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 4" stroke="#e6eef8" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={{ stroke: '#e6eef8' }} minTickGap={24} />
          <YAxis tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={false} width={52} tickFormatter={(v: any) => moneyFormat ? formatAxisMoney(Number(v)) : String(v)} />
          <Tooltip {...chartTooltipStyle()} formatter={(v: any, n: any) => [moneyFormat ? money(v) : v, n]} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {lines.map((l) => <Line key={l.key} type="monotone" dataKey={l.key} name={l.name} stroke={l.color} strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />)}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RadarPerformanceChart({ data, height = 300 }: { data: { subject: string; value: number; fullMark: number }[]; height?: number }) {
  if (!data.length) return <ChartEmpty />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke="#dbe7f5" />
          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#4b5f7a' }} />
          <PolarRadiusAxis tick={{ fontSize: 9, fill: '#8aa0b8' }} />
          <Radar name="Performance" dataKey="value" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.25} strokeWidth={2} />
          <Tooltip {...chartTooltipStyle()} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ComboBarLineChart({ data, barKey, lineKey, barName, lineName, height = 300, moneyFormat = false }: {
  data: Row[]; barKey: string; lineKey: string; barName: string; lineName: string; height?: number; moneyFormat?: boolean;
}) {
  if (!data.length) return <ChartEmpty />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 4" stroke="#e6eef8" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={{ stroke: '#e6eef8' }} />
          <YAxis tick={{ fontSize: 10, fill: '#7b8ea8' }} tickLine={false} axisLine={false} width={52} tickFormatter={(v: any) => moneyFormat ? formatAxisMoney(Number(v)) : String(v)} />
          <Tooltip {...chartTooltipStyle()} formatter={(v: any, n: any) => [moneyFormat ? money(v) : v, n]} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey={barKey} name={barName} fill="#2563eb" radius={[6,6,0,0]} barSize={24} />
          <Line type="monotone" dataKey={lineKey} name={lineName} stroke="#10b981" strokeWidth={2.5} dot={{ r: 2 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
