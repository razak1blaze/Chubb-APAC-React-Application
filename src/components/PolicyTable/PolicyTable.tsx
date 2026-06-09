import { useState } from 'react';
import { Table, Tag, Button, Space, Alert, Typography, App } from 'antd';
import { FlagOutlined, CloseOutlined } from '@ant-design/icons';
import type { ColumnsType, TableProps } from 'antd/es/table';
import type { Policy, PolicyStatus, LineOfBusiness } from '../../types/policy';

const BASE_URL = 'http://localhost:3001';

const STATUS_COLOR: Record<PolicyStatus, string> = {
  Active: 'success',
  Expired: 'error',
  Pending: 'warning',
  Cancelled: 'default',
};

const LOB_COLOR: Record<LineOfBusiness, string> = {
  Property: 'blue',
  Casualty: 'orange',
  'A&H': 'green',
  Marine: 'cyan',
};

interface PolicyTableProps {
  policies: Policy[];
  total: number;
  loading: boolean;
  error: string | null;
  page: number;
  pageSize: number;
  onPageChange: (page: number, pageSize: number) => void;
  onFlagSuccess: () => void;
}

const PAGE_SIZE_OPTIONS = ['10', '20', '50'];

export function PolicyTable({
  policies,
  total,
  loading,
  error,
  page,
  pageSize,
  onPageChange,
  onFlagSuccess,
}: PolicyTableProps): React.ReactElement {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [flagging, setFlagging] = useState(false);
  const { notification } = App.useApp();

  const handleFlagForReview = async (): Promise<void> => {
    setFlagging(true);
    try {
      await Promise.all(
        selectedRowKeys.map((key) =>
          fetch(`${BASE_URL}/policies/${String(key)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ flaggedForReview: true }),
          }).then((r) => {
            if (!r.ok) throw new Error(`Failed to update policy ${String(key)}`);
          }),
        ),
      );
      notification.success({
        message: 'Flagged for review',
        description: `${selectedRowKeys.length} ${selectedRowKeys.length === 1 ? 'policy has' : 'policies have'} been flagged for review.`,
        placement: 'topRight',
      });
      setSelectedRowKeys([]);
      onFlagSuccess();
    } catch {
      notification.error({
        message: 'Action failed',
        description: 'One or more policies could not be flagged. Please try again.',
        placement: 'topRight',
      });
    } finally {
      setFlagging(false);
    }
  };

  const rowSelection: TableProps<Policy>['rowSelection'] = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
    preserveSelectedRowKeys: false,
  };

  const columns: ColumnsType<Policy> = [
    {
      title: 'Policy Number',
      dataIndex: 'policyNumber',
      key: 'policyNumber',
      width: 140,
      fixed: 'left',
    },
    {
      title: 'Policyholder Name',
      dataIndex: 'policyholderName',
      key: 'policyholderName',
      width: 190,
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: PolicyStatus) => (
        <Tag color={STATUS_COLOR[status]}>{status}</Tag>
      ),
    },
    {
      title: 'Line of Business',
      dataIndex: 'lineOfBusiness',
      key: 'lineOfBusiness',
      width: 150,
      render: (lob: LineOfBusiness) => (
        <Tag color={LOB_COLOR[lob]}>{lob}</Tag>
      ),
    },
    {
      title: 'Date Range',
      key: 'dateRange',
      width: 210,
      render: (_: unknown, record: Policy) =>
        `${record.effectiveDate} → ${record.expiryDate}`,
    },
    {
      title: 'Region',
      dataIndex: 'region',
      key: 'region',
      width: 130,
    },
  ];

  if (error) {
    return (
      <Alert
        type="error"
        message="Failed to load policies"
        description={error}
        showIcon
        style={{ marginBottom: 16 }}
      />
    );
  }

  return (
    <div>
      {/* Bulk action toolbar — visible only when rows are selected */}
      {selectedRowKeys.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 12,
            padding: '10px 16px',
            background: 'rgba(22, 119, 255, 0.06)',
            border: '1px solid rgba(22, 119, 255, 0.2)',
            borderRadius: 8,
          }}
          role="region"
          aria-label="Bulk actions toolbar"
        >
          <Typography.Text strong>
            {selectedRowKeys.length}{' '}
            {selectedRowKeys.length === 1 ? 'policy' : 'policies'} selected
          </Typography.Text>
          <Space>
            <Button
              type="primary"
              icon={<FlagOutlined />}
              onClick={() => void handleFlagForReview()}
              loading={flagging}
              size="small"
              aria-label="Flag selected policies for review"
            >
              Flag for Review
            </Button>
            <Button
              icon={<CloseOutlined />}
              onClick={() => setSelectedRowKeys([])}
              size="small"
              aria-label="Clear selection"
            >
              Clear Selection
            </Button>
          </Space>
        </div>
      )}

      <Table<Policy>
        rowKey="id"
        dataSource={policies}
        columns={columns}
        loading={loading}
        rowSelection={rowSelection}
        scroll={{ x: 960 }}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          pageSizeOptions: PAGE_SIZE_OPTIONS,
          showTotal: (t) => `Total ${t} policies`,
          onChange: onPageChange,
          position: ['bottomRight'],
        }}
        size="middle"
      />
    </div>
  );
}
