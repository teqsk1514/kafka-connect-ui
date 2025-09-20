import { useState, useEffect } from 'react';

const getEnvClusters = () => {
  const urls = import.meta.env.VITE_KAFKA_CONNECT_CLUSTERS?.split(',') || [];
  const names = import.meta.env.VITE_KAFKA_CONNECT_CLUSTER_NAMES?.split(',') || [];
  
  if (urls.length !== names.length) {
    console.warn('Mismatch between cluster URLs and names in environment variables');
    return [];
  }

  return urls.map((url, index) => ({
    name: names[index].trim(),
    url: url.trim()
  }));
};

export function useClusterConfig() {
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load clusters from localStorage or environment variables
    const savedClusters = localStorage.getItem('kafka-connect-clusters');
    if (savedClusters) {
      setClusters(JSON.parse(savedClusters));
    } else {
      const envClusters = getEnvClusters();
      if (envClusters.length > 0) {
        setClusters(envClusters);
      }
    }
    setLoading(false);
  }, []);

  const updateClusters = (newClusters) => {
    setClusters(newClusters);
    localStorage.setItem('kafka-connect-clusters', JSON.stringify(newClusters));
  };

  return {
    clusters,
    updateClusters,
    loading,
    envClusters: getEnvClusters()
  };
}
