import { useState } from 'react';
import { Card, Col, Row, Statistic, Skeleton, Tag, Button, Typography } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
  BarChartOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  type PieLabelRenderProps,
} from 'recharts';
import type { PolicySummary } from '@/app/core/models/policy.model';
import { POLICY_STATUSES, LINES_OF_BUSINESS } from '@/app/core/models/policy.model';
import { STRINGS } from '@/infrastructure/i18n/strings';
import './SummaryPanel.scss';

export interface SummaryPanelProps {
  summary: PolicySummary | null;
  loading: boolean;
}

type ViewMode = 'cards' | 'chart';

// Formats a raw number into a compact K/M/B string for display
const formatPremium = (amount: number): string => {
  if (amount >= 1e9) return `${(amount / 1e9).toFixed(1)}B`;
  if (amount >= 1e6) return `${(amount / 1e6).toFixed(1)}M`;
  if (amount >= 1e3) return `${(amount / 1e3).toFixed(0)}K`;
  return amount.toFixed(0);
};

const STATUS_CONFIG = [
  { key: 'Active'    as const, icon: <CheckCircleOutlined />,       color: '#52c41a' },
  { key: 'Expired'   as const, icon: <CloseCircleOutlined />,       color: '#ff4d4f' },
  { key: 'Pending'   as const, icon: <ClockCircleOutlined />,       color: '#fa8c16' },
  { key: 'Cancelled' as const, icon: <ExclamationCircleOutlined />, color: '#8c8c8c' },
];

const STATUS_CHART_COLORS = ['#52c41a', '#ff4d4f', '#fa8c16', '#8c8c8c'];

const LOB_CONFIG = [
  { key: 'Property' as const, color: '#1677ff' },
  { key: 'Casualty' as const, color: '#fa8c16' },
  { key: 'A&H'      as const, color: '#52c41a' },
  { key: 'Marine'   as const, color: '#13c2c2' },
];

const LOB_BAR_COLORS: Record<string, string> = {
  Property: '#1677ff',
  Casualty: '#fa8c16',
  'A&H': '#52c41a',
  Marine: '#13c2c2',
};

const cardStyle: React.CSSProperties = { borderRadius: 8 };
const gutter: [number, number] = [16, 16];

// Renders status count tiles and LOB premium tiles in card form
function CardsView({ summary }: { summary: PolicySummary }): React.ReactElement {
  return (
    <>
      <Row gutter={gutter} style={{ marginBottom: 16 }}>
        {STATUS_CONFIG.map(({ key, icon, color }) => (
          <Col key={key} xs={12} sm={12} md={6} lg={6}>
            <Card style={cardStyle} styles={{ body: { padding: '16px 20px' } }}>
              <Statistic
                title={key}
                value={summary.countByStatus[key]}
                prefix={<span style={{ color }}>{icon}</span>}
                valueStyle={{ color, fontWeight: 600 }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={gutter}>
        {LOB_CONFIG.map(({ key, color }) => (
          <Col key={key} xs={12} sm={12} md={5} lg={5}>
            <Card style={cardStyle} styles={{ body: { padding: '16px 20px' } }}>
              <Statistic
                title={
                  <span>
                    <Tag color={color} style={{ marginRight: 4 }}>{key}</Tag>
                    {STRINGS.dashboard.premium}
                  </span>
                }
                value={formatPremium(summary.premiumByLOB[key])}
                valueStyle={{ fontSize: 20, fontWeight: 600 }}
                suffix={<span style={{ fontSize: 11, color: '#9ca3af' }}>{STRINGS.dashboard.mixedCurrency}</span>}
              />
            </Card>
          </Col>
        ))}

        <Col xs={12} sm={12} md={4} lg={4}>
          <Card
            style={{ ...cardStyle, borderColor: '#faad14' }}
            styles={{ body: { padding: '16px 20px' } }}
          >
            <Statistic
              title={STRINGS.dashboard.expiringTitle}
              value={summary.expiringWithin30Days}
              prefix={<WarningOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14', fontWeight: 600 }}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
}

// Renders a donut chart for policy status distribution and a bar chart for LOB premium
function ChartView({ summary }: { summary: PolicySummary }): React.ReactElement {
  const statusData = POLICY_STATUSES.map((s) => ({
    name: s,
    value: summary.countByStatus[s],
  }));

  const lobData = LINES_OF_BUSINESS.map((l) => ({
    name: l,
    Premium: Math.round(summary.premiumByLOB[l]),
    color: LOB_BAR_COLORS[l] ?? '#1677ff',
  }));

  return (
    <Row gutter={gutter}>
      <Col xs={24} md={10}>
        <Card title={STRINGS.dashboard.policiesByStatus} style={cardStyle}>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={68}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                label={(props: PieLabelRenderProps) =>
                  `${String(props.name ?? '')}: ${((props.percent ?? 0) * 100).toFixed(0)}%`
                }
                labelLine={false}
              >
                {statusData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={STATUS_CHART_COLORS[index % STATUS_CHART_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(value: unknown) => [`${Number(value)} policies`, '']} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </Col>

      <Col xs={24} md={14}>
        <Card title={STRINGS.dashboard.totalPremiumByLob} style={cardStyle}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={lobData} margin={{ top: 8, right: 16, bottom: 8, left: 16 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 13 }} />
              <YAxis
                tickFormatter={(v: number) => formatPremium(v)}
                tick={{ fontSize: 12 }}
                width={56}
              />
              <Tooltip
                formatter={(value: unknown) => [
                  `${formatPremium(Number(value))} (mixed currencies)`,
                  STRINGS.dashboard.premium,
                ]}
              />
              <Bar dataKey="Premium" radius={[6, 6, 0, 0]}>
                {lobData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <div
            id="summary-expiring-strip"
            className="summary-panel__expiring-strip"
            aria-live="polite"
          >
            <WarningOutlined style={{ color: '#faad14' }} aria-hidden="true" />
            <span>
              <strong className="summary-panel__expiring-count">
                {summary.expiringWithin30Days}
              </strong>
              &nbsp;{STRINGS.dashboard.policiesExpire(summary.expiringWithin30Days).replace(
                String(summary.expiringWithin30Days),
                '',
              ).trimStart()}
            </span>
          </div>
        </Card>
      </Col>
    </Row>
  );
}

// Displays policy summary statistics as either stat cards or charts, with a toggle
export function SummaryPanel({ summary, loading }: SummaryPanelProps): React.ReactElement {
  const [viewMode, setViewMode] = useState<ViewMode>('cards');

  if (loading || !summary) {
    return (
      <section id="summary-panel-loading" className="summary-panel" aria-label={STRINGS.dashboard.policyOverview}>
        <Row gutter={gutter} className="summary-panel__skeleton-row">
          {Array.from({ length: 9 }).map((_, i) => (
            <Col key={i} xs={12} sm={8} md={6} lg={4}>
              <Card style={cardStyle}>
                <Skeleton active paragraph={{ rows: 1 }} />
              </Card>
            </Col>
          ))}
        </Row>
      </section>
    );
  }

  return (
    <section id="summary-panel" className="summary-panel" aria-labelledby="summary-panel-heading">
      <div className="summary-panel__header">
        <Typography.Text strong className="summary-panel__title" id="summary-panel-heading">
          {STRINGS.dashboard.policyOverview}
        </Typography.Text>
        <Button
          id="summary-view-toggle"
          icon={viewMode === 'chart' ? <AppstoreOutlined /> : <BarChartOutlined />}
          onClick={() => setViewMode((v) => (v === 'cards' ? 'chart' : 'cards'))}
          size="small"
          type="default"
          aria-label={viewMode === 'chart' ? STRINGS.dashboard.viewAsCards : STRINGS.dashboard.viewAsChart}
        >
          {viewMode === 'chart' ? STRINGS.dashboard.viewAsCards : STRINGS.dashboard.viewAsChart}
        </Button>
      </div>

      {viewMode === 'cards' ? (
        <CardsView summary={summary} />
      ) : (
        <ChartView summary={summary} />
      )}
    </section>
  );
}
