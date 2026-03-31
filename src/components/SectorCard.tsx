import { Card, Tag, Button, Space, DatePicker, Tooltip } from 'antd';
import { EditOutlined, ArrowUpOutlined, ArrowDownOutlined, CalendarOutlined } from '@ant-design/icons';
import { Sector } from '../types';
import dayjs from 'dayjs';

interface SectorCardProps {
  sector: Sector;
  onEdit: () => void;
  onStartDateChange?: (date: string) => void;
}

export function SectorCard({ sector, onEdit, onStartDateChange }: SectorCardProps) {
  const { data, status, lastUpdate, startDate, history = [] } = sector;
  
  const cumulativeChange = history.reduce((sum, h) => sum + h.changePercent, 0);
  const todayChange = data.changePercent;
  const isCumulativePositive = cumulativeChange >= 0;
  const isTodayPositive = todayChange >= 0;

  const formatNumber = (num: number) => {
    if (Math.abs(num) >= 10000) {
      return (num / 10000).toFixed(2) + '亿';
    }
    return num.toFixed(0) + '万';
  };

  const daysTracked = history.length;

  return (
    <Card
      hoverable
      style={{
        borderRadius: 12,
        border: status === 'overbought' ? '2px solid #ff4d4f' : status === 'oversold' ? '2px solid #52c41a' : '1px solid #f0f0f0',
      }}
      styles={{ body: { padding: 16 } }}
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space size={8}>
            <span style={{ fontWeight: 600, fontSize: 16 }}>{sector.name}</span>
            {status === 'overbought' && <Tag color="red">注意回调</Tag>}
            {status === 'oversold' && <Tag color="green">超卖反弹</Tag>}
          </Space>
          <Space size={4}>
            <Tooltip title="设置开始日期">
              <DatePicker
                size="small"
                value={dayjs(startDate)}
                onChange={(date) => date && onStartDateChange?.(date.format('YYYY-MM-DD'))}
                suffixIcon={<CalendarOutlined />}
                style={{ width: 110 }}
              />
            </Tooltip>
            <Tag color={sector.type === 'concept' ? 'orange' : 'blue'}>
              {sector.type === 'concept' ? '概念' : '行业'}
            </Tag>
          </Space>
        </div>
      }
      extra={
        <Button type="text" icon={<EditOutlined />} onClick={onEdit} />
      }
    >
      <div style={{ marginBottom: 8 }}>
        <div style={{ color: '#8c8c8c', fontSize: 12, marginBottom: 4 }}>
          累计涨幅（{startDate} 至今，共{daysTracked}天）
        </div>
        <span style={{
          fontSize: 32,
          fontWeight: 'bold',
          color: isCumulativePositive ? '#ff4d4f' : '#52c41a',
        }}>
          {isCumulativePositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
          {' '}{isCumulativePositive ? '+' : ''}{cumulativeChange.toFixed(2)}%
        </span>
      </div>

      <div style={{ marginBottom: 12, padding: '8px 12px', background: '#fafafa', borderRadius: 8 }}>
        <span style={{ color: '#8c8c8c', fontSize: 12 }}>今日涨跌幅：</span>
        <span style={{
          fontWeight: 'bold',
          color: isTodayPositive ? '#ff4d4f' : '#52c41a',
        }}>
          {isTodayPositive ? '+' : ''}{todayChange.toFixed(2)}%
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{ background: '#fafafa', padding: 12, borderRadius: 8 }}>
          <div style={{ color: '#8c8c8c', fontSize: 12 }}>资金流向</div>
          <div style={{
            fontSize: 16,
            fontWeight: 'bold',
            color: data.netFlow >= 0 ? '#ff4d4f' : '#52c41a',
          }}>
            {data.netFlow >= 0 ? '+' : ''}{formatNumber(data.netFlow)}
          </div>
        </div>

        <div style={{ background: '#fafafa', padding: 12, borderRadius: 8 }}>
          <div style={{ color: '#8c8c8c', fontSize: 12 }}>成交量</div>
          <div style={{ fontSize: 16, fontWeight: 'bold', color: '#1f2937' }}>
            {formatNumber(data.volume)}
          </div>
        </div>

        <div style={{ background: '#fafafa', padding: 12, borderRadius: 8 }}>
          <div style={{ color: '#8c8c8c', fontSize: 12 }}>换手率</div>
          <div style={{ fontSize: 16, fontWeight: 'bold', color: '#1f2937' }}>
            {data.turnoverRate.toFixed(2)}%
          </div>
        </div>

        <div style={{ background: '#fafafa', padding: 12, borderRadius: 8 }}>
          <div style={{ color: '#8c8c8c', fontSize: 12 }}>龙头涨跌</div>
          <div style={{
            fontSize: 16,
            fontWeight: 'bold',
            color: data.leaderChange >= 0 ? '#ff4d4f' : '#52c41a',
          }}>
            {data.leaderChange >= 0 ? '+' : ''}{data.leaderChange.toFixed(2)}%
          </div>
        </div>
      </div>

      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f0f0' }}>
        <span style={{ color: '#8c8c8c', fontSize: 12 }}>
          更新于 {new Date(lastUpdate).toLocaleTimeString()}
        </span>
      </div>
    </Card>
  );
}