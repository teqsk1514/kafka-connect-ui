import { useState } from 'react';
import { 
  Card, 
  Descriptions, 
  Space, 
  Tag, 
  Typography, 
  Tabs, 
  Table, 
  Button, 
  Tooltip,
  Statistic,
  Row,
  Col
} from 'antd';
import { 
  ArrowLeftOutlined, 
  ReloadOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
  DatabaseOutlined,
  ApiOutlined,
  SettingOutlined,
  PauseCircleOutlined,
  QuestionCircleOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons';
import { ConnectorIcon } from './ConnectorIcon';

const { Title } = Typography;
const { TabPane } = Tabs;

export function ConnectorDetails({ 
  connector, 
  loading, 
  onBack,
  onRestart,
  onPause,
  onResume,
  onRefresh,
  onEdit,
  onDelete
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [restarting, setRestarting] = useState(false);
  
  if (!connector) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
          Back to Connectors
        </Button>
      </div>
    );
  }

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

  const getStatusIcon = (status) => {
    const icons = {
      'RUNNING': <CheckCircleOutlined style={{ color: '#52c41a' }} />,
      'FAILED': <CloseCircleOutlined style={{ color: '#ff4d4f' }} />,
      'PAUSED': <PauseCircleOutlined style={{ color: '#faad14' }} />,
      'UNASSIGNED': <SyncOutlined style={{ color: '#8c8c8c' }} />,
      'UNKNOWN': <QuestionCircleOutlined style={{ color: '#8c8c8c' }} />
    };
    return icons[status] || icons.UNKNOWN;
  };

  const renderConfig = (config) => {
    const items = Object.entries(config)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => ({
        key,
        label: <Typography.Text copyable>{key}</Typography.Text>,
        children: (
          <Typography.Paragraph
            style={{
              margin: 0,
              maxHeight: '200px',
              overflowY: 'auto'
            }}
            copyable
          >
            {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
          </Typography.Paragraph>
        )
      }));

    return (
      <Descriptions 
        bordered 
        column={1} 
        items={items}
        size="small"
        style={{
          backgroundColor: '#fff',
          overflow: 'auto'
        }}
      />
    );
  };

  const renderTasks = (tasks) => {
    const columns = [
      {
        title: 'Task ID',
        dataIndex: 'id',
        key: 'id',
        width: '100px',
      },
      {
        title: 'Status',
        dataIndex: 'state',
        key: 'state',
        width: '150px',
        render: (state) => (
          <Tag color={getStatusColor(state)}>{state}</Tag>
        ),
      },
      {
        title: 'Worker ID',
        dataIndex: 'worker_id',
        key: 'worker_id',
      },
      {
        title: 'Trace',
        dataIndex: 'trace',
        key: 'trace',
        render: (trace) => trace && (
          <Typography.Text type="danger" style={{ whiteSpace: 'pre-wrap' }}>
            {trace}
          </Typography.Text>
        ),
      },
    ];

    return (
      <Table
        columns={columns}
        dataSource={tasks}
        rowKey="id"
        pagination={false}
      />
    );
  };

  const handleRestart = async () => {
    if (!onRestart) return;
    setRestarting(true);
    try {
      await onRestart(connector.name);
    } finally {
      setRestarting(false);
    }
  };

  return (
    <div className="connector-details">
      <div className="connector-details-header">
        <Space align="center">
          <ConnectorIcon 
            className={connector.config?.['connector.class']} 
            style={{ fontSize: '24px', color: '#8c8c8c' }}
          />
          <Title level={4} style={{ margin: 0 }}>{connector.name}</Title>
        </Space>
        <Space style={{ marginLeft: 'auto' }}>
          <Button 
            icon={<ReloadOutlined />} 
            onClick={() => onRefresh?.(connector.name)}
          >
            Refresh
          </Button>
          <Button 
            icon={<ReloadOutlined />} 
            onClick={handleRestart}
            loading={restarting}
          >
            Restart
          </Button>
          {connector.state === 'RUNNING' ? (
            <Button 
              type="primary" 
              danger
              onClick={() => onPause?.(connector.name)}
            >
              Pause
            </Button>
          ) : (
            <Button 
              type="primary"
              onClick={() => onResume?.(connector.name)}
            >
              Resume
            </Button>
          )}
          <Button 
            icon={<EditOutlined />} 
            onClick={() => onEdit?.(connector)}
          >
            Edit
          </Button>
          <Button 
            icon={<DeleteOutlined />} 
            danger
            onClick={() => onDelete?.(connector.name)}
          >
            Delete
          </Button>
        </Space>
      </div>

      <div style={{ background: '#fff', padding: '24px', marginBottom: 24, borderRadius: '2px' }}>
        <Row gutter={[24, 24]}>
          <Col span={6}>
            <Statistic
              title="Status"
              value={connector.state}
              prefix={getStatusIcon(connector.state)}
              valueStyle={{ color: connector.state === 'RUNNING' ? '#52c41a' : '#ff4d4f' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="Type"
              value={connector.type}
              prefix={<DatabaseOutlined />}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="Tasks"
              value={`${connector.tasks?.filter(t => t.state === 'RUNNING').length || 0}/${connector.taskCount}`}
              prefix={<ApiOutlined />}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="Worker"
              value={connector.worker_id}
              prefix={<SettingOutlined />}
            />
          </Col>
        </Row>
      </div>

      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        style={{ 
          background: '#fff',
          padding: '16px 24px',
          borderRadius: '2px'
        }}
      >
        <Tabs.TabPane tab="Overview" key="overview">
          <Card 
            title="Connector Information" 
            bordered={false}
            style={{ marginBottom: 24 }}
          >
            <Descriptions column={2}>
              <Descriptions.Item label="Connector Class">
                {connector.config?.['connector.class']}
              </Descriptions.Item>
              <Descriptions.Item label="Worker ID">{connector.worker_id}</Descriptions.Item>
              <Descriptions.Item label="Tasks">{connector.taskCount}</Descriptions.Item>
              <Descriptions.Item label="Type">{connector.type}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="Tasks Status" bordered={false}>
            {renderTasks(connector.tasks || [])}
          </Card>
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="Configuration" key="config">
          <Card bordered={false}>
            {renderConfig(connector.config || {})}
          </Card>
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="Tasks" key="tasks">
          <Card bordered={false}>
            {renderTasks(connector.tasks || [])}
          </Card>
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
}
