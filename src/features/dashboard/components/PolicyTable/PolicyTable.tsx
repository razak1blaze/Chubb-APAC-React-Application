import { useState } from 'react';
import { Table, Tag, Button, Space, Alert, Typography, App } from 'antd';
import { FlagOutlined, CloseOutlined } from '@ant-design/icons';
import type { ColumnsType, TableProps } from 'antd/es/table';
import type { Policy, PolicyStatus, LineOfBusiness } from '@/app/core/models/policy.model';
import { flagPolicyForReview } from '@/app/core/services/policyService';
import { loggingService } from '@/infrastructure/logging/loggingService';
import { STRINGS } from '@/infrastructure/i18n/strings';
import './PolicyTable.scss';

export interface PolicyTableProps {
  policies: Policy[];
  total: number;
  loading: boolean;
  error: string | null;
  page: number;
  pageSize: number;
  onPageChange: (page: number, pageSize: number) => void;
  onFlagSuccess: () => void;
}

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

const PAGE_SIZE_OPTIONS = ['10', '20', '50'];

// Renders a paginated table of policies with row selection and bulk flag-for-review action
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
        selectedRowKeys.map((key) => flagPolicyForReview(String(key))),
      );
      notification.success({
        message: STRINGS.dashboard.flagSuccessTitle,
        description: STRINGS.dashboard.flagSuccessMessage(selectedRowKeys.length),
        placement: 'topRight',
      });
      setSelectedRowKeys([]);
      onFlagSuccess();
    } catch (err: unknown) {
      loggingService.error('PolicyTable: failed to flag policies for review', err);
      notification.error({
        message: STRINGS.dashboard.flagErrorTitle,
        description: STRINGS.dashboard.flagErrorMessage,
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
      title: STRINGS.table.policyNumber,
      dataIndex: 'policyNumber',
      key: 'policyNumber',
      width: 140,
      fixed: 'left',
    },
    {
      title: STRINGS.table.policyholderName,
      dataIndex: 'policyholderName',
      key: 'policyholderName',
      width: 190,
      ellipsis: true,
    },
    {
      title: STRINGS.table.status,
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: PolicyStatus) => (
        <Tag color={STATUS_COLOR[status]}>{status}</Tag>
      ),
    },
    {
      title: STRINGS.table.lineOfBusiness,
      dataIndex: 'lineOfBusiness',
      key: 'lineOfBusiness',
      width: 150,
      render: (lob: LineOfBusiness) => (
        <Tag color={LOB_COLOR[lob]}>{lob}</Tag>
      ),
    },
    {
      title: STRINGS.table.dateRange,
      key: 'dateRange',
      width: 210,
      render: (_: unknown, record: Policy) =>
        `${record.effectiveDate} → ${record.expiryDate}`,
    },
    {
      title: STRINGS.table.region,
      dataIndex: 'region',
      key: 'region',
      width: 130,
    },
  ];

  if (error) {
    return (
      <Alert
        id="policy-table-error"
        type="error"
        message={STRINGS.dashboard.failedToLoad}
        description={error}
        showIcon
        style={{ marginBottom: 16 }}
        role="alert"
      />
    );
  }

  return (
    <div id="policy-table-container">
      {selectedRowKeys.length > 0 && (
        <div
          id="bulk-actions-toolbar"
          className="policy-table__bulk-toolbar"
          role="region"
          aria-label={STRINGS.dashboard.bulkActionsAria}
        >
          <Typography.Text strong>
            {STRINGS.dashboard.policiesSelected(selectedRowKeys.length)}
          </Typography.Text>
          <Space>
            <Button
              id="flag-for-review-btn"
              type="primary"
              icon={<FlagOutlined aria-hidden="true" />}
              onClick={() => void handleFlagForReview()}
              loading={flagging}
              size="small"
              aria-label={STRINGS.dashboard.flagForReviewAria}
            >
              {STRINGS.dashboard.flagForReview}
            </Button>
            <Button
              id="clear-selection-btn"
              icon={<CloseOutlined aria-hidden="true" />}
              onClick={() => setSelectedRowKeys([])}
              size="small"
              aria-label={STRINGS.dashboard.clearSelectionAria}
            >
              {STRINGS.dashboard.clearSelection}
            </Button>
          </Space>
        </div>
      )}

      <Table<Policy>
        id="policy-table"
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
          showTotal: (t) => STRINGS.dashboard.totalPolicies(t),
          onChange: onPageChange,
          position: ['bottomRight'],
        }}
        size="middle"
        aria-label={STRINGS.table.policyNumber}
      />
    </div>
  );
}
