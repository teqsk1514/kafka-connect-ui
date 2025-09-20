import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import { KafkaConnectService } from '../services/KafkaConnectService';

export function useConnectors(clusterUrl) {
  const [connectors, setConnectors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedConnector, setSelectedConnector] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('Cluster URL changed:', clusterUrl);
  }, [clusterUrl]);

  const fetchConnectors = useCallback(async () => {
    if (!clusterUrl) {
      console.log('No cluster URL provided');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      console.log('Creating service with URL:', clusterUrl);
      const service = new KafkaConnectService(clusterUrl);
      
      console.log('Fetching connectors...');
      const connectorsList = await service.getConnectors();
      console.log('Received connectors:', connectorsList);
      
      setConnectors(connectorsList);
    } catch (error) {
      console.error('Failed to fetch connectors:', error);
      setError(error.message);
      message.error(`Failed to fetch connectors: ${error.message}`);
      setConnectors([]);
    } finally {
      setLoading(false);
    }
  }, [clusterUrl]);

  const createConnector = async (name, config) => {
    try {
      await service.createConnector(name, config);
      message.success('Connector created successfully');
      await fetchConnectors();
    } catch (error) {
      message.error(`Failed to create connector: ${error.message}`);
      throw error;
    }
  };

  const deleteConnector = async (name) => {
    try {
      await service.deleteConnector(name);
      message.success('Connector deleted successfully');
      await fetchConnectors();
    } catch (error) {
      message.error(`Failed to delete connector: ${error.message}`);
      throw error;
    }
  };

  const updateConnector = async (name, config) => {
    try {
      await service.updateConnectorConfig(name, config);
      message.success('Connector updated successfully');
      await fetchConnectors();
    } catch (error) {
      message.error(`Failed to update connector: ${error.message}`);
      throw error;
    }
  };

  const pauseConnector = async (name) => {
    try {
      await service.pauseConnector(name);
      message.success('Connector paused successfully');
      await fetchConnectors();
    } catch (error) {
      message.error(`Failed to pause connector: ${error.message}`);
      throw error;
    }
  };

  const resumeConnector = async (name) => {
    try {
      await service.resumeConnector(name);
      message.success('Connector resumed successfully');
      await fetchConnectors();
    } catch (error) {
      message.error(`Failed to resume connector: ${error.message}`);
      throw error;
    }
  };

  const restartConnector = async (name) => {
    try {
      await service.restartConnector(name);
      message.success('Connector restarted successfully');
      await fetchConnectors();
    } catch (error) {
      message.error(`Failed to restart connector: ${error.message}`);
      throw error;
    }
  };

  const fetchConnectorDetails = useCallback(async (name) => {
    if (!clusterUrl || !name) return null;

    setLoading(true);
    try {
      const service = new KafkaConnectService(clusterUrl);
      const details = await service.getConnectorDetails(name);
      // Update the connector in the list with detailed information
      setConnectors(prev => 
        prev.map(c => c.name === name ? details : c)
      );
      return details;
    } catch (error) {
      message.error(`Failed to fetch connector details: ${error.message}`);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [clusterUrl]);

  const refreshConnector = useCallback(async (name) => {
    if (!name) return;
    try {
      const details = await fetchConnectorDetails(name);
      setConnectors(prev => 
        prev.map(c => c.name === name ? details : c)
      );
      message.success('Connector refreshed');
    } catch (error) {
      message.error(`Failed to refresh connector: ${error.message}`);
    }
  }, [fetchConnectorDetails]);

  return {
    connectors,
    loading,
    selectedConnector,
    setSelectedConnector,
    fetchConnectors,
    createConnector,
    deleteConnector,
    updateConnector,
    pauseConnector,
    resumeConnector,
    restartConnector,
    fetchConnectorDetails,
    refreshConnector,
  };
}
