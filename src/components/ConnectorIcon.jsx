import { 
  DatabaseOutlined,
  FolderOutlined,
  CloudUploadOutlined,
  CloudDownloadOutlined,
  ApiOutlined,
  CodeOutlined,
  TableOutlined
} from '@ant-design/icons';

const CONNECTOR_ICONS = {
  // Source Connectors
  'org.apache.kafka.connect.file.FileStreamSourceConnector': FolderOutlined,
  'io.debezium': DatabaseOutlined,
  'io.confluent.connect.jdbc.JdbcSourceConnector': DatabaseOutlined,
  'org.apache.kafka.connect.storage.StringConverter': CodeOutlined,
  'com.mongodb.kafka.connect.MongoSourceConnector': DatabaseOutlined,
  'io.confluent.connect.s3.S3SourceConnector': CloudDownloadOutlined,
  'org.apache.kafka.connect.json.JsonConverter': CodeOutlined,
  
  // Sink Connectors
  'org.apache.kafka.connect.file.FileStreamSinkConnector': FolderOutlined,
  'io.confluent.connect.jdbc.JdbcSinkConnector': DatabaseOutlined,
  'io.confluent.connect.s3.S3SinkConnector': CloudUploadOutlined,
  'com.mongodb.kafka.connect.MongoSinkConnector': DatabaseOutlined,
  'org.apache.kafka.connect.elasticsearch': TableOutlined,
};

export function ConnectorIcon({ className, style = {} }) {
  // Default to API icon if class not found
  const IconComponent = CONNECTOR_ICONS[className] || ApiOutlined;
  
  return <IconComponent style={{ fontSize: '16px', ...style }} />;
}
