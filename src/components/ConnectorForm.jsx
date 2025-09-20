import { useState, useEffect } from 'react';
import { Form, Input, Select, Modal, Alert, Space, Typography, Spin } from 'antd';
import { KafkaConnectService } from '../services/KafkaConnectService';

const { TextArea } = Input;
const { Text } = Typography;

export function ConnectorForm({ 
  open, 
  onClose, 
  onSubmit, 
  clusterUrl,
  initialConnector = null 
}) {
  const [form] = Form.useForm();
  const [plugins, setPlugins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const service = new KafkaConnectService(clusterUrl);

  useEffect(() => {
    if (open && clusterUrl) {
      loadPlugins();
    }
  }, [open, clusterUrl]);

  useEffect(() => {
    if (open && initialConnector) {
      form.setFieldsValue({
        name: initialConnector.name,
        config: JSON.stringify(initialConnector.config, null, 2)
      });
    } else {
      form.resetFields();
    }
  }, [open, initialConnector]);

  const loadPlugins = async () => {
    setLoading(true);
    try {
      const data = await service.getPlugins();
      setPlugins(data.map(plugin => ({
        label: plugin.class,
        value: plugin.class,
        shortName: plugin.type
      })));
    } catch (error) {
      console.error('Failed to load plugins:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateConfig = async (config) => {
    try {
      setValidating(true);
      setValidationError(null);
      const pluginClass = form.getFieldValue('class');
      if (!pluginClass) return;

      const result = await service.validateConfig(pluginClass, config);
      const errors = result.configs.filter(c => c.value.errors.length > 0);
      
      if (errors.length > 0) {
        setValidationError(
          errors.map(e => `${e.value.name}: ${e.value.errors.join(', ')}`).join('\\n')
        );
        return false;
      }
      return true;
    } catch (error) {
      setValidationError(error.message);
      return false;
    } finally {
      setValidating(false);
    }
  };

  const handleSubmit = async (values) => {
    try {
      const config = JSON.parse(values.config);
      const isValid = await validateConfig(config);
      if (!isValid) return;

      await onSubmit({
        name: values.name,
        config: {
          "connector.class": values.class,
          ...config
        }
      });
      onClose();
    } catch (error) {
      setValidationError('Invalid JSON configuration');
    }
  };

  return (
    <Modal
      title={initialConnector ? 'Edit Connector' : 'Add Connector'}
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      width={800}
      confirmLoading={validating}
    >
      <Spin spinning={loading}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="Connector Name"
            rules={[{ required: true, message: 'Please input connector name' }]}
          >
            <Input disabled={!!initialConnector} />
          </Form.Item>

          <Form.Item
            name="class"
            label="Connector Class"
            rules={[{ required: true, message: 'Please select connector class' }]}
          >
            <Select
              showSearch
              placeholder="Select a connector class"
              optionFilterProp="label"
              options={plugins}
            />
          </Form.Item>

          <Form.Item
            name="config"
            label={
              <Space>
                <span>Configuration</span>
                <Text type="secondary">(JSON format)</Text>
              </Space>
            }
            rules={[
              { required: true, message: 'Please input configuration' },
              {
                validator: async (_, value) => {
                  try {
                    JSON.parse(value);
                  } catch (err) {
                    throw new Error('Invalid JSON format');
                  }
                }
              }
            ]}
          >
            <TextArea rows={12} />
          </Form.Item>

          {validationError && (
            <Alert
              message="Configuration Error"
              description={validationError}
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}
        </Form>
      </Spin>
    </Modal>
  );
}
