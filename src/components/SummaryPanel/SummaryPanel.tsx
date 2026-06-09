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
import type { PolicySummary } from '../../types/policy';
import { POLICY_STATUSES, LINES_OF_BUSINESS } from '../../types/policy';

interface SummaryPanelProps {
  summary: PolicySummary | null;
  loading: boolean;
}

type ViewMode = 'cards' | 'chart';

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

// Cards view — stat tiles per status and LOB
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
                    Premium
                  </span>
                }
                value={formatPremium(summary.premiumByLOB[key])}
                valueStyle={{ fontSize: 20, fontWeight: 600 }}
                suffix={<span style={{ fontSize: 11, color: '#9ca3af' }}>mixed ccy</span>}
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
              title="Expiring ≤ 30 days"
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

// Chart view — pie chart for status, bar chart for LOB premium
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
      {/* Donut chart — policy count by status */}
      <Col xs={24} md={10}>
        <Card title="Policies by Status" style={cardStyle}>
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
              <Tooltip
                formatter={(value: unknown) => [`${Number(value)} policies`, '']}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </Col>

      {/* Bar chart — total premium by LOB */}
      <Col xs={24} md={14}>
        <Card title="Total Premium by Line of Business" style={cardStyle}>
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
                  'Premium',
                ]}
              />
              <Bar dataKey="Premium" radius={[6, 6, 0, 0]}>
                {lobData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Expiring soon — always visible in chart mode */}
          <div
            style={{
              marginTop: 12,
              padding: '8px 12px',
              background: 'rgba(250, 173, 20, 0.08)',
              border: '1px solid rgba(250, 173, 20, 0.3)',
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <WarningOutlined style={{ color: '#faad14' }} />
            <span style={{ fontSize: 13 }}>
              <strong style={{ color: '#faad14' }}>{summary.expiringWithin30Days}</strong>
              &nbsp;{summary.expiringWithin30Days === 1 ? 'policy expires' : 'policies expire'} within 30 days
            </span>
          </div>
        </Card>
      </Col>
    </Row>
  );
}

export function SummaryPanel({ summary, loading }: SummaryPanelProps): React.ReactElement {
  const [viewMode, setViewMode] = useState<ViewMode>('cards');

  if (loading || !summary) {
    return (
      <div style={{ marginBottom: 24 }}>
        <Row gutter={gutter}>
          {Array.from({ length: 9 }).map((_, i) => (
            <Col key={i} xs={12} sm={8} md={6} lg={4}>
              <Card style={cardStyle}>
                <Skeleton active paragraph={{ rows: 1 }} />
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: 24 }}>
      {/* Panel header with toggle */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 14,
        }}
      >
        <Typography.Text strong style={{ fontSize: 15, color: 'inherit' }}>
          Policy Overview
        </Typography.Text>
        <Button
          icon={viewMode === 'chart' ? <AppstoreOutlined /> : <BarChartOutlined />}
          onClick={() => setViewMode((v) => (v === 'cards' ? 'chart' : 'cards'))}
          size="small"
          type="default"
        >
          {viewMode === 'chart' ? 'View as Cards' : 'View as Chart'}
        </Button>
      </div>

      {viewMode === 'cards' ? (
        <CardsView summary={summary} />
      ) : (
        <ChartView summary={summary} />
      )}
    </div>
  );
}
