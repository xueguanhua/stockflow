import { Layout, Table, Tag, Button, Input, Select, Space, Modal, message, Empty } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  DeleteOutlined,
  EditOutlined,
  DollarOutlined,
} from '@ant-design/icons';
import { useState } from 'react';
import { useSector } from '../context/SectorContext';
import { ALL_SECTORS, SECTOR_CATEGORIES } from '../data/allSectors';

const { Sider } = Layout;

interface SectorItem {
  id: string;
  name: string;
  code: string;
  type: 'concept' | 'industry';
  category: string;
}

export function Sidebar({ onEditSector }: { onEditSector: (sectorId: string) => void }) {
  const { state, addSector, removeSector } = useSector();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [showAddModal, setShowAddModal] = useState(false);

  const filteredSectors = ALL_SECTORS.filter(sector => {
    const matchesSearch = sector.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === '全部' || sector.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const monitoredIds = new Set(state.monitoredSectors.map(s => s.id));

  const handleAddSector = (sectorId: string) => {
    if (!monitoredIds.has(sectorId)) {
      addSector(sectorId);
      message.success('板块已添加');
    }
  };

  const handleRemoveSector = (sectorId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要移除该板块吗？',
      okText: '确认',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        removeSector(sectorId);
        message.success('板块已移除');
      },
    });
  };

  const columns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 70,
      render: (type: string) => (
        <Tag color={type === 'concept' ? 'orange' : 'blue'}>
          {type === 'concept' ? '概念' : '行业'}
        </Tag>
      ),
    },
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: unknown, record: SectorItem) => (
        monitoredIds.has(record.id) ? (
          <Tag color="green">已添加</Tag>
        ) : (
          <Button
            type="link"
            size="small"
            icon={<PlusOutlined />}
            onClick={() => handleAddSector(record.id)}
          >
            添加
          </Button>
        )
      ),
    },
  ];

  return (
    <Sider
      width={280}
      style={{
        background: '#fff',
        borderRight: '1px solid #f0f0f0',
        overflow: 'auto',
        height: 'calc(100vh - 64px)',
      }}
    >
      <div style={{ padding: '16px 16px 0' }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setShowAddModal(true)}
          style={{ width: '100%', marginBottom: 16, height: 44 }}
        >
          添加板块
        </Button>
      </div>

      <div style={{ padding: '0 16px' }}>
        <span style={{ color: '#8c8c8c', fontSize: 12, textTransform: 'uppercase' }}>
          我关注的板块 ({state.monitoredSectors.length})
        </span>
      </div>

      <div style={{ padding: '12px 16px', flex: 1, overflow: 'auto' }}>
        {state.monitoredSectors.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="暂无关注的板块"
            style={{ marginTop: 40 }}
          />
        ) : (
          <Space orientation="vertical" style={{ width: '100%' }} size={12}>
            {state.monitoredSectors.map(sector => (
              <div
                key={sector.id}
                style={{
                  background: '#fafafa',
                  borderRadius: 8,
                  padding: 12,
                  border: '1px solid #f0f0f0',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <Space size={8}>
                      <span style={{ fontWeight: 600, fontSize: 15 }}>{sector.name}</span>
                      {sector.status === 'overbought' && <Tag color="red" style={{ margin: 0 }}>涨多</Tag>}
                      {sector.status === 'oversold' && <Tag color="green" style={{ margin: 0 }}>超卖</Tag>}
                    </Space>
                    <div style={{ marginTop: 4 }}>
                      <span style={{
                        fontSize: 22,
                        fontWeight: 'bold',
                        color: sector.data.changePercent >= 0 ? '#ff4d4f' : '#52c41a',
                      }}>
                        {sector.data.changePercent >= 0 ? '+' : ''}{sector.data.changePercent.toFixed(2)}%
                      </span>
                    </div>
                    <Space size={4} style={{ marginTop: 4 }}>
                      <Tag color={sector.type === 'concept' ? 'orange' : 'blue'} style={{ margin: 0 }}>
                        {sector.type === 'concept' ? '概念' : '行业'}
                      </Tag>
                      <span style={{ color: '#8c8c8c', fontSize: 12 }}>
                        <DollarOutlined /> {sector.data.netFlow >= 0 ? '+' : ''}{(sector.data.netFlow / 10000).toFixed(2)}亿
                      </span>
                    </Space>
                  </div>
                  <Space size={4}>
                    <Button
                      type="text"
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => onEditSector(sector.id)}
                    />
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => handleRemoveSector(sector.id)}
                    />
                  </Space>
                </div>
              </div>
            ))}
          </Space>
        )}
      </div>

      {state.etfs.length > 0 && (
        <div style={{ padding: '12px 16px', borderTop: '1px solid #f0f0f0' }}>
          <span style={{ color: '#8c8c8c', fontSize: 12, textTransform: 'uppercase' }}>
            我的ETF ({state.etfs.length})
          </span>
          <Space orientation="vertical" style={{ width: '100%', marginTop: 8 }} size={8}>
            {state.etfs.map(etf => (
              <div
                key={etf.id}
                style={{
                  background: '#fafafa',
                  borderRadius: 8,
                  padding: '8px 12px',
                  border: '1px solid #f0f0f0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>{etf.name}</span>
                <span style={{
                  color: etf.data.changePercent >= 0 ? '#ff4d4f' : '#52c41a',
                  fontWeight: 'bold',
                }}>
                  {etf.data.changePercent >= 0 ? '+' : ''}{etf.data.changePercent.toFixed(2)}%
                </span>
              </div>
            ))}
          </Space>
        </div>
      )}

      <Modal
        title="添加板块"
        open={showAddModal}
        onCancel={() => setShowAddModal(false)}
        footer={null}
        width={520}
        centered
      >
        <Space orientation="vertical" style={{ width: '100%' }} size={16}>
          <Input
            placeholder="搜索板块名称..."
            prefix={<SearchOutlined />}
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
            style={{ width: '100%' }}
          />
          <Select
            value={selectedCategory}
            onChange={setSelectedCategory}
            style={{ width: '100%' }}
            options={SECTOR_CATEGORIES.map(cat => ({ label: cat, value: cat }))}
          />
          <Table
            dataSource={filteredSectors}
            columns={columns}
            rowKey="id"
            size="small"
            pagination={{ pageSize: 10, size: 'small' }}
            scroll={{ y: 350 }}
            style={{ border: '1px solid #f0f0f0', borderRadius: 8 }}
          />
        </Space>
      </Modal>
    </Sider>
  );
}
