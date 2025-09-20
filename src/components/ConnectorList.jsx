import { Table, Space, Tag, Typography, Dropdown, Tooltip } from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined, 
  PauseCircleOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  MoreOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { Button } from './Button';
import { ConnectorIcon } from './ConnectorIcon';

const { Title } = Typography;

export function ConnectorList({ 
  connectors, 
  loading,
  onPause,
  onResume,
  onRestart,
  onDelete,
  onEdit,
  onCreate,
  onSelect
}) {
  const getStatusColor = (status) => {
    const statusMap = {
      'RUNNING': 'success',
      'FAILED': 'error',
      'PAUSED': 'warning',
      'UNASSIGNED': 'default',
      'UNKNOWN': 'default'
    };
    return statusMap[status] || 'default';
  };

  const getActionMenu = (record) => ({
    items: [
      {
        key: 'edit',
        label: 'Edit',
        icon: <EditOutlined />,
        onClick: () => onEdit?.(record)
      },
      ...(record.status === 'RUNNING' ? [{
        key: 'pause',
        label: 'Pause',
        icon: <PauseCircleOutlined />,
        onClick: () => onPause?.(record.name)
      }] : []),
      ...(record.status === 'PAUSED' ? [{
        key: 'resume',
        label: 'Resume',
        icon: <PlayCircleOutlined />,
        onClick: () => onResume?.(record.name)
      }] : []),
      {
        key: 'restart',
        label: 'Restart',
        icon: <ReloadOutlined />,
        onClick: () => onRestart?.(record.name)
      },
      {
        key: 'delete',
        label: 'Delete',
        icon: <DeleteOutlined />,
        danger: true,
        onClick: () => onDelete?.(record.name)
      }
    ]
  });

  const columns = [
    {
      title: 'Connector',
      dataIndex: 'name',
      key: 'name',
      width: '35%',
      render: (text, record) => (
        <Space>
          <Tooltip title={record.config?.['connector.class']} placement="right">
            <span>
              <ConnectorIcon 
                className={record.config?.['connector.class']} 
                style={{ marginRight: 8, color: '#8c8c8c' }}
              />
            </span>
          </Tooltip>
          <span style={{ fontWeight: 500 }}>{text}</span>
        </Space>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '20%',
      render: (status, record) => (
        <Space direction="vertical" size={2}>
          <Tag className={`status-tag ${status.toLowerCase()}`} color={getStatusColor(status)}>
            {status}
          </Tag>
          {record.tasks?.some(t => t.state !== 'RUNNING') && (
            <Tooltip title={record.tasks.map(t => `Task ${t.id}: ${t.state}`).join('\n')}>
              <Tag color="warning" style={{ fontSize: '12px' }}>
                {record.tasks.filter(t => t.state !== 'RUNNING').length} Failed Tasks
              </Tag>
            </Tooltip>
          )}
        </Space>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: '25%',
    },
    {
      title: 'Tasks',
      dataIndex: 'tasks',
      key: 'tasks',
      width: '10%',
      render: (tasks, record) => (
        <Tooltip title={tasks?.map(t => `Task ${t.id}: ${t.state}`).join('\n')} placement="left">
          <span>
            {tasks ? `${tasks.filter(t => t.state === 'RUNNING').length}/${record.taskCount}` : '-'}
          </span>
        </Tooltip>
      )
    },
    {
      title: '',
      key: 'actions',
      width: '10%',
      render: (_, record) => (
        <span
          onClick={e => {
            e.stopPropagation();
          }}
        >
          <Dropdown 
            menu={getActionMenu(record)} 
            trigger={['click']}
            placement="bottomRight"
          >
            <Button type="text" icon={<MoreOutlined />} />
          </Dropdown>
        </span>
      ),
    },
  ];

  return (
    <div style={{ 
      background: '#fff', 
    }}>
      <div style={{ 
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 24px',
        borderBottom: '1px solid #f0f0f0'
      }}>
        <Title level={4} style={{ margin: 0 }}>Connectors</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>
          Add Connector
        </Button>
      </div>
      <Table
        columns={columns}
        dataSource={connectors}
        pagination={false}
        bordered={false}
        rowKey="name"
        loading={loading}
        onRow={(record) => ({
          onClick: () => onSelect?.(record),
          style: { cursor: 'pointer' }
        })}
      />
    </div>
  );
}
