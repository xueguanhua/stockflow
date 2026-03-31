import { Button, message } from 'antd';
import { CloudUploadOutlined } from '@ant-design/icons';
import { useSector } from '../context/SectorContext';

export function LoadDataButton() {
  const { state, updateSectorData } = useSector();

  const handleLoad = async () => {
    if (state.monitoredSectors.length === 0) {
      message.warning('请先添加关注的板块');
      return;
    }

    const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const filename = `sector_${today}.json`;

    try {
      const response = await fetch(`/data/${filename}`);
      
      if (!response.ok) {
        throw new Error('文件不存在');
      }

      const data = await response.json();
      
      if (!data.sectors) {
        message.error('数据格式错误');
        return;
      }

      let loadedCount = 0;
      let notFoundCount = 0;

      state.monitoredSectors.forEach(sector => {
        if (data.sectors[sector.name]) {
          const sectorData = data.sectors[sector.name];
          updateSectorData(sector.id, {
            changePercent: sectorData.changePercent,
            volume: sectorData.volume,
            netFlow: sectorData.turnover * 0.1, // 粗略估算
            turnoverRate: sectorData.stockCount > 0 ? (sectorData.volume / sectorData.stockCount) : 0,
            leaderChange: sectorData.leaderChange,
          });
          loadedCount++;
        } else {
          notFoundCount++;
        }
      });

      const lastUpdate = new Date(data.fetchTime).toLocaleString();
      message.success(`成功加载 ${loadedCount} 个板块数据 (${lastUpdate})${notFoundCount > 0 ? `, ${notFoundCount} 个未找到` : ''}`);
    } catch (error) {
      console.error('加载失败:', error);
      message.error('请先运行 Python 脚本获取数据');
    }
  };

  return (
    <Button
      icon={<CloudUploadOutlined />}
      onClick={handleLoad}
    >
      加载今日数据
    </Button>
  );
}