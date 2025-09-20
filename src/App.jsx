import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams, Navigate } from 'react-router-dom';
import {
  Layout,
  Menu,
  Modal,
  Form,
  Input,
  Breadcrumb,
  Spin,
  message,
} from 'antd';
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  PlusOutlined,
  DatabaseOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { ConnectorList } from './components/ConnectorList';
import { EmptyState } from './components/EmptyState';
import { Button } from './components/Button';
import { ClusterConfig } from './components/ClusterConfig';
import { ConnectorForm } from './components/ConnectorForm';
import { ConnectorDetails } from './components/ConnectorDetails';
import { useClusterConfig } from './hooks/useClusterConfig';
import { useConnectors } from './hooks/useConnectors';
import './App.css';

const { Header, Sider, Content } = Layout;

function AppContent() {
  const [collapsed, setCollapsed] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isConnectorFormOpen, setIsConnectorFormOpen] = useState(false);
  const [selectedConnector, setSelectedConnector] = useState(null);
  const navigate = useNavigate();
  const { clusterName, connectorName } = useParams();
  
  const { 
    clusters, 
    updateClusters, 
    loading: clustersLoading, 
    envClusters 
  } = useClusterConfig();
  
  const selectedCluster = clusters.find(c => c.name === clusterName);
  
  const { 
    connectors,
    loading: connectorsLoading,
    fetchConnectors,
    createConnector,
    deleteConnector,
    updateConnector,
    pauseConnector,
    resumeConnector,
    restartConnector,
    fetchConnectorDetails,
    refreshConnector
  } = useConnectors(selectedCluster?.url);

  useEffect(() => {
    if (selectedCluster) {
      // Always fetch connectors when cluster is selected or changed
      fetchConnectors();
    }
  }, [selectedCluster]);

  useEffect(() => {
    if (selectedCluster && connectorName) {
      // Fetch detailed info when viewing a specific connector
      refreshConnector(connectorName);
    }
  }, [selectedCluster, connectorName]);

  // Fetch connectors when navigating back to the list
  useEffect(() => {
    if (selectedCluster && !connectorName) {
      fetchConnectors();
    }
  }, [selectedCluster, connectorName]);

  const handleConnectorSelect = (connector) => {
    navigate(`/clusters/${clusterName}/connectors/${connector.name}`);
  };

  const handleConnectorAction = async (action, name, successMessage) => {
    try {
      await action(name);
      if (connectorName) {
        await refreshConnector(name);
      } else {
        await fetchConnectors();
      }
      message.success(successMessage);
    } catch (error) {
      message.error(error.message);
    }
  };

  const handleConfigSave = (newClusters) => {
    updateClusters(newClusters);
  };

  const handleCreateConnector = async (values) => {
    try {
      await createConnector(values.name, values.config);
      setIsConnectorFormOpen(false);
    } catch (error) {
      message.error(error.message);
    }
  };

  const handleEditConnector = async (values) => {
    try {
      await updateConnector(values.name, values.config);
      setIsConnectorFormOpen(false);
      setSelectedConnector(null);
    } catch (error) {
      message.error(error.message);
    }
  };

  const handleBack = async () => {
    if (selectedCluster) {
      // First fetch the updated list
      await fetchConnectors();
      // Then navigate back
      navigate(`/clusters/${selectedCluster.name}`);
    } else {
      navigate('/');
    }
  };

  if (clustersLoading) {
    return (
      <div style={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout>
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed} 
        width={200} 
        theme="dark"
      >
        <div className="logo">
          <DatabaseOutlined />
          {!collapsed && "Kafka Connect"}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100% - 64px)' }}>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[selectedCluster?.name]}
            style={{ border: 'none', flex: 1 }}
            items={clusters.map(cluster => ({
              key: cluster.name,
              icon: <DatabaseOutlined />,
              label: cluster.name,
              onClick: async () => {
                if (selectedCluster?.name === cluster.name) {
                  await fetchConnectors();
                  setSelectedConnector(null);
                  navigate(`/clusters/${cluster.name}`);     
                } else {
                  await fetchConnectors();
                  setSelectedConnector(null);
                  navigate(`/clusters/${cluster.name}`);
                }
              },
            }))}
          />
          <div className="sidebar-footer">
            <Button
              type="text"
              icon={<SettingOutlined />}
              onClick={() => setIsConfigOpen(true)}
            >
              {!collapsed && 'Configure Clusters'}
            </Button>
          </div>
        </div>
      </Sider>
      <Layout className="site-layout" style={{ marginLeft: collapsed ? 80 : 200 }}>
        <Header className="site-layout-header">
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
          />
          {selectedCluster && (
            <Breadcrumb style={{ margin: '0 24px' }}>
              <Breadcrumb.Item>
                <a
                  href="#"
                  onClick={async (e) => {
                    e.preventDefault();
                    await fetchConnectors();
                    navigate(`/clusters/${selectedCluster.name}`);
                  }}
                >
                  {selectedCluster.name}
                </a>
              </Breadcrumb.Item>
              {connectorName && (
                <Breadcrumb.Item>{connectorName}</Breadcrumb.Item>
              )}
            </Breadcrumb>
          )}
        </Header>
        <Content className="content-area">
          {clusters.length === 0 ? (
            <EmptyState onAddCluster={() => setIsConfigOpen(true)} />
          ) : !selectedCluster ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '48px 0',
              color: 'rgba(0,0,0,0.45)',
              background: 'rgba(0,0,0,0.02)',
              borderRadius: 2,
              marginTop: 24
            }}>
              <DatabaseOutlined style={{ fontSize: 48, marginBottom: 16 }} />
              <h2>Select a Cluster</h2>
              <p>Choose a cluster from the sidebar to view its connectors</p>
            </div>
          ) : connectorName ? (
            <ConnectorDetails
              connector={connectors.find(c => c.name === connectorName)}
              loading={connectorsLoading}
              onBack={handleBack}
              onRestart={(name) => handleConnectorAction(restartConnector, name, 'Connector restarted')}
              onPause={(name) => handleConnectorAction(pauseConnector, name, 'Connector paused')}
              onResume={(name) => handleConnectorAction(resumeConnector, name, 'Connector resumed')}
              onRefresh={(name) => handleConnectorAction(refreshConnector, name, 'Connector refreshed')}
            />
          ) : (
            <ConnectorList
              connectors={connectors}
              loading={connectorsLoading}
              onPause={(name) => handleConnectorAction(pauseConnector, name, 'Connector paused')}
              onResume={(name) => handleConnectorAction(resumeConnector, name, 'Connector resumed')}
              onRestart={(name) => handleConnectorAction(restartConnector, name, 'Connector restarted')}
              onDelete={(name) => handleConnectorAction(deleteConnector, name, 'Connector deleted')}
              onSelect={handleConnectorSelect}
              onEdit={(connector) => {
                setSelectedConnector(connector);
                setIsConnectorFormOpen(true);
              }}
              onCreate={() => {
                setSelectedConnector(null);
                setIsConnectorFormOpen(true);
              }}
            />
          )}
        </Content>
      </Layout>

      <ClusterConfig
        open={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        onSave={handleConfigSave}
        initialClusters={clusters.filter(c => 
          !envClusters.some(ec => ec.name === c.name)
        )}
        envClusters={envClusters}
      />

      <ConnectorForm
        open={isConnectorFormOpen}
        onClose={() => {
          setIsConnectorFormOpen(false);
          setSelectedConnector(null);
        }}
        onSubmit={selectedConnector ? handleEditConnector : handleCreateConnector}
        clusterUrl={selectedCluster?.url}
        initialConnector={selectedConnector}
      />
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppContent />} />
        <Route path="/clusters/:clusterName" element={<AppContent />} />
        <Route path="/clusters/:clusterName/connectors/:connectorName" element={<AppContent />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
