import { Button, Typography, Space } from 'antd';
import { PlusOutlined, DatabaseOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export function EmptyState({ onAddCluster }) {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center',
      height: '70vh',
      textAlign: 'center',
      padding: '0 24px'
    }}>
      <Space direction="vertical" size="large" align="center">
        <DatabaseOutlined style={{ fontSize: 48, color: '#1890ff', opacity: 0.8 }} />
        <div>
          <Title level={3}>No clusters configured</Title>
          <Text type="secondary" style={{ fontSize: 16 }}>
            To get started, add a Kafka Connect cluster by clicking the button below
          </Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} size="large" onClick={onAddCluster}>
          Add Cluster
        </Button>
      </Space>
    </div>
  );
}
