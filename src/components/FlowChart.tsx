import { Card, Progress } from 'antd';
import { ArrowRightOutlined } from '@ant-design/icons';
import { useSector } from '../context/SectorContext';

export function FlowChart() {
  const { state, flowAnalysis } = useSector();
  const flows = flowAnalysis();

  if (state.monitoredSectors.length < 2) {
    return (
      <Card title="资金流向" style={{ height: '100%' }}>
        <div style={{ textAlign: 'center', color: '#8c8c8c', padding: 40 }}>
          至少添加2个板块才能分析资金流向
        </div>
      </Card>
    );
  }

  const sorted = [...state.monitoredSectors].sort((a, b) => b.data.netFlow - a.data.netFlow);

  return (
    <Card title="资金流向">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {sorted.map(sector => {
          const isPositive = sector.data.netFlow >= 0;
          const percent = Math.min(Math.abs(sector.data.netFlow) / 10000 * 10, 100);
          
          return (
            <div
              key={sector.id}
              style={{
                background: '#fafafa',
                padding: 16,
                borderRadius: 8,
              }}
            >
              <div style={{ marginBottom: 8 }}>
                <span style={{ fontWeight: 600, color: '#1f2937' }}>{sector.name}</span>
                <span style={{
                  marginLeft: 8,
                  fontWeight: 'bold',
                  color: isPositive ? '#ff4d4f' : '#52c41a',
                }}>
                  {isPositive ? '+' : ''}{(sector.data.netFlow / 10000).toFixed(2)}亿
                </span>
              </div>
              <Progress
                percent={percent}
                showInfo={false}
                strokeColor={isPositive ? '#ff4d4f' : '#52c41a'}
                trailColor="#e8e8e8"
                size="small"
              />
            </div>
          );
        })}
      </div>

      {flows.length > 0 && (
        <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <div style={{ color: '#8c8c8c', fontSize: 12, marginBottom: 12 }}>轮动预测</div>
          {flows.slice(0, 3).map((flow, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px 0',
                color: '#1f2937',
              }}
            >
              <span style={{ color: '#ff4d4f', fontWeight: 500 }}>{flow.from}</span>
              <ArrowRightOutlined style={{ margin: '0 8px', color: '#8c8c8c' }} />
              <span style={{ color: '#52c41a', fontWeight: 500 }}>{flow.to}</span>
              <span style={{ marginLeft: 'auto', color: '#8c8c8c', fontSize: 12 }}>
                预计{(flow.amount / 10000).toFixed(0)}亿
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
