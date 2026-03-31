import { Layout, Button, Space } from 'antd';
import { SortAscendingOutlined } from '@ant-design/icons';
import { useSector } from '../context/SectorContext';
import { SectorCard } from './SectorCard';
import { RankingChart } from './RankingChart';
import { FlowChart } from './FlowChart';
import { RulesPanel } from './RulesPanel';
import { LoadDataButton } from './LoadDataButton';
import { SortField } from '../types';
import { useState } from 'react';
import { DataEntryModal } from './DataEntryModal';
import { SectorData } from '../types';

const { Content } = Layout;

export function MainPanel() {
  const { state, updateSectorData, updateSectorStartDate, setSort, sortedSectors } = useSector();
  const sectors = sortedSectors();
  const [editingSectorId, setEditingSectorId] = useState<string | null>(null);

  const handleSort = (field: SortField) => {
    if (state.sortField === field) {
      setSort(field, state.sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(field, 'desc');
    }
  };

  const handleEditSector = (sectorId: string) => {
    setEditingSectorId(sectorId);
  };

  const handleSaveData = (sectorId: string, data: Partial<SectorData>) => {
    updateSectorData(sectorId, data);
    setEditingSectorId(null);
  };

  const editingSector = editingSectorId
    ? state.monitoredSectors.find(s => s.id === editingSectorId)
    : null;

  return (
    <Content style={{ background: '#f5f7fa', height: 'calc(100vh - 64px)', overflow: 'auto' }}>
      <div style={{ padding: 16, background: '#fff', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between' }}>
        <Space size={8}>
          <span style={{ color: '#8c8c8c', fontSize: 14 }}>排序:</span>
          <Button
            size="small"
            icon={<SortAscendingOutlined />}
            onClick={() => handleSort('changePercent')}
            type={state.sortField === 'changePercent' ? 'primary' : 'default'}
          >
            涨跌幅
          </Button>
          <Button
            size="small"
            onClick={() => handleSort('netFlow')}
            type={state.sortField === 'netFlow' ? 'primary' : 'default'}
          >
            资金流向
          </Button>
          <Button
            size="small"
            onClick={() => handleSort('volume')}
            type={state.sortField === 'volume' ? 'primary' : 'default'}
          >
            成交量
          </Button>
          <Button
            size="small"
            onClick={() => handleSort('name')}
            type={state.sortField === 'name' ? 'primary' : 'default'}
          >
            名称
          </Button>
        </Space>
        <Space>
          <LoadDataButton />
          <RulesPanel />
        </Space>
      </div>

      <div style={{ padding: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16, marginBottom: 16 }}>
          {sectors.map(sector => (
            <SectorCard
              key={sector.id}
              sector={sector}
              onEdit={() => handleEditSector(sector.id)}
              onStartDateChange={(date) => updateSectorStartDate(sector.id, date)}
            />
          ))}
        </div>

        {sectors.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <RankingChart />
            <FlowChart />
          </div>
        )}
      </div>

      {editingSector && (
        <DataEntryModal
          sector={editingSector}
          onSave={handleSaveData}
          onClose={() => setEditingSectorId(null)}
        />
      )}
    </Content>
  );
}
