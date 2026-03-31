import { Layout, Typography, Space, Badge } from 'antd';
import { ClockCircleOutlined, CheckCircleFilled } from '@ant-design/icons';
import { useState, useEffect } from 'react';

const { Header } = Layout;
const { Text } = Typography;

export function HeaderComponent() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  return (
    <Header style={{
      background: '#fff',
      borderBottom: '1px solid #f0f0f0',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      <Space size={12}>
        <Badge color="#722ed1" style={{ fontSize: 18 }}>
          <span style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            background: 'linear-gradient(135deg, #722ed1 0%, #eb6fbd 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: 18,
          }}>
            S
          </span>
        </Badge>
        <Text strong style={{ fontSize: 20, color: '#1f2937' }}>StockFlow</Text>
        <Text type="secondary">板块轮动监控</Text>
      </Space>

      <Space size={24}>
        <Space size={8}>
          <ClockCircleOutlined style={{ color: '#8c8c8c' }} />
          <Text type="secondary">{formatTime(currentTime)}</Text>
        </Space>
        <Space size={8}>
          <CheckCircleFilled style={{ color: '#52c41a' }} />
          <Text type="secondary">数据正常</Text>
        </Space>
      </Space>
    </Header>
  );
}
