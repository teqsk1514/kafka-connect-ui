import { message } from 'antd';

export class KafkaConnectService {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async request(endpoint, options = {}) {
    try {
      if (!this.baseUrl) {
        throw new Error('No base URL provided');
      }

      // If it's localhost:8083, use the proxy
      const useProxy = this.baseUrl.includes('localhost:8083');
      const baseUrl = useProxy ? '/api' : this.baseUrl;
      
      const url = baseUrl.endsWith('/') 
        ? `${baseUrl}${endpoint}`
        : `${baseUrl}/${endpoint}`;

      console.log('Making request to:', url, 'using proxy:', useProxy);

      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        ...options,
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const contentType = response.headers.get('content-type');
        let errorMessage;
        try {
          if (contentType && contentType.includes('application/json')) {
            const error = await response.json();
            errorMessage = error.message || `HTTP ${response.status}: ${response.statusText}`;
          } else {
            const text = await response.text();
            errorMessage = text || `HTTP ${response.status}: ${response.statusText}`;
          }
        } catch (e) {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('Response data:', data);
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Connector Management
  async getConnectors() {
    const data = await this.request('connectors?expand=status&expand=info');
    return Object.entries(data).map(([name, details]) => ({
      name,
      status: details.status.connector.state,
      type: details.status.type,
      tasks: details.status.tasks,
      config: details.info.config,
      worker: details.status.connector.worker_id,
      taskCount: details.info.tasks.length,
      state: details.status.connector.state,
      worker_id: details.status.connector.worker_id
    }));
  }

  async createConnector(name, config) {
    return this.request(`connectors`, {
      method: 'POST',
      body: JSON.stringify({
        name,
        config,
      }),
    });
  }

  async updateConnectorConfig(name, config) {
    return this.request(`connectors/${name}/config`, {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  }

  async deleteConnector(name) {
    return this.request(`connectors/${name}`, {
      method: 'DELETE',
    });
  }

  // Connector Actions
  async pauseConnector(name) {
    return this.request(`connectors/${name}/pause`, {
      method: 'PUT',
    });
  }

  async resumeConnector(name) {
    return this.request(`connectors/${name}/resume`, {
      method: 'PUT',
    });
  }

  async restartConnector(name) {
    return this.request(`connectors/${name}/restart`, {
      method: 'POST',
    });
  }

  // Task Management
  async getConnectorTasks(name) {
    return this.request(`connectors/${name}/tasks`);
  }

  async getTaskStatus(connector, taskId) {
    return this.request(`connectors/${connector}/tasks/${taskId}/status`);
  }

  async restartTask(connector, taskId) {
    return this.request(`connectors/${connector}/tasks/${taskId}/restart`, {
      method: 'POST',
    });
  }

  // Plugin Management
  async getPlugins() {
    return this.request('connector-plugins');
  }

  async validateConfig(pluginClass, config) {
    return this.request(`connector-plugins/${pluginClass}/config/validate`, {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  }

  // Detailed Connector Endpoints
  async getConnectorDetails(name) {
    const [info, status, config] = await Promise.all([
      this.request(`connectors/${name}`),
      this.request(`connectors/${name}/status`),
      this.request(`connectors/${name}/config`)
    ]);

    return {
      name,
      info,
      status,
      config,
      type: status.type,
      state: status.connector.state,
      worker_id: status.connector.worker_id,
      tasks: status.tasks,
      config: info.config,
      taskCount: info.tasks.length
    };
  }

  async getConnectorStatus(name) {
    return this.request(`connectors/${name}/status`);
  }

  async getConnectorConfig(name) {
    return this.request(`connectors/${name}/config`);
  }
}
