import { useState, useEffect } from 'react';
import { Modal, Form, Input, Space, Typography, message, Tooltip } from 'antd';
import { PlusOutlined, DeleteOutlined, LockOutlined } from '@ant-design/icons';
import { Button } from './Button';

const { Text } = Typography;

export function ClusterConfig({ open, onClose, onSave, initialClusters = [], envClusters = [] }) {
  const [form] = Form.useForm();
  
  // Create a map of env cluster names for quick lookup
  const envClusterMap = new Map(envClusters.map(c => [c.name, c]));
  
  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        clusters: initialClusters.length > 0 ? initialClusters : [{ name: '', url: '' }]
      });
    }
  }, [open, initialClusters]);

  const handleSubmit = (values) => {
    // Merge environment clusters with user-configured ones
    const userClusters = values.clusters.filter(cluster => cluster.name && cluster.url);
    if (userClusters.length === 0 && envClusters.length === 0) {
      message.error('At least one cluster configuration is required');
      return;
    }
    
    // Ensure we don't override env clusters
    const finalClusters = [
      ...envClusters,
      ...userClusters.filter(c => !envClusterMap.has(c.name))
    ];
    
    onSave(finalClusters);
    onClose();
  };

  return (
    <Modal
      title="Configure Clusters"
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      width={600}
      destroyOnClose
    >
      <div style={{ marginBottom: 16 }}>
        <Text type="secondary">
          Configure Kafka Connect clusters. Environment-configured clusters cannot be modified.
        </Text>
        <pre style={{ 
          background: '#f5f5f5', 
          padding: 12, 
          borderRadius: 4, 
          marginTop: 8,
          fontSize: 12 
        }}>
          VITE_KAFKA_CONNECT_CLUSTERS=http://localhost:8083,...{'\n'}
          VITE_KAFKA_CONNECT_CLUSTER_NAMES=Local Cluster,...
        </pre>
      </div>

      {/* Show environment-configured clusters first */}
      {envClusters.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Text strong>Environment Clusters</Text>
          {envClusters.map(cluster => (
            <div
              key={cluster.name}
              style={{
                display: 'flex',
                padding: '8px 12px',
                background: '#f5f5f5',
                marginTop: 8,
                borderRadius: 4
              }}
            >
              <Space style={{ flex: 1 }}>
                <LockOutlined style={{ color: '#8c8c8c' }} />
                <Text>{cluster.name}</Text>
                <Text type="secondary">{cluster.url}</Text>
              </Space>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginBottom: 16 }}>
        <Text strong>Additional Clusters</Text>
      </div>

      <Form
        form={form}
        onFinish={handleSubmit}
      >
        <Form.List name="clusters">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name, ...restField }) => {
                const currentName = form.getFieldValue(['clusters', name, 'name']);
                const isEnvCluster = envClusterMap.has(currentName);
                
                return (
                  <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                    <Form.Item
                      {...restField}
                      name={[name, 'name']}
                      rules={[
                        { required: true, message: 'Cluster name required' },
                        { 
                          validator: (_, value) => {
                            if (value && envClusterMap.has(value)) {
                              return Promise.reject('This cluster name is reserved');
                            }
                            return Promise.resolve();
                          }
                        }
                      ]}
                    >
                      <Input placeholder="Cluster Name" style={{ width: 200 }} />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'url']}
                      rules={[{ required: true, message: 'URL required' }]}
                    >
                      <Input placeholder="http://localhost:8083" style={{ width: 250 }} />
                    </Form.Item>
                    {fields.length > 1 && !isEnvCluster && (
                      <Button 
                        type="text" 
                        icon={<DeleteOutlined />} 
                        onClick={() => remove(name)}
                        danger
                      />
                    )}
                  </Space>
                );
              })}
              <Form.Item>
                <Button
                  type="dashed"
                  onClick={() => add()}
                  icon={<PlusOutlined />}
                  style={{ width: '100%' }}
                >
                  Add Cluster
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>
      </Form>
    </Modal>
  );
}
