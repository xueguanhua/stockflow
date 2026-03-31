import { Button, message } from 'antd';
import { CloudDownloadOutlined } from '@ant-design/icons';
import { useSector } from '../context/SectorContext';

const API_FIELDS = 'f12,f13,f14,f139,f148,f2,f4,f1,f125,f18,f3,f152,f5,f30,f31,f32,f6,f8,f7,f10,f22,f9,f112,f100,f88,f153';

export function FetchDataButton() {
  const { state, updateSectorData } = useSector();

  const handleFetch = async () => {
    if (state.monitoredSectors.length === 0) {
      message.warning('请先添加关注的板块');
      return;
    }

    const hide = message.loading('正在获取数据...', 0);

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    try {
      let matchedCount = 0;
      let failCount = 0;

      for (let i = 0; i < state.monitoredSectors.length; i++) {
        const sector = state.monitoredSectors[i];

        try {
          const fsParam = `b:${sector.code}`;
          const url = `https://push2.eastmoney.com/api/qt/clist/get?pn=1&pz=1&po=1&np=1&fltt=2&invt=2&fid=f3&fs=${encodeURIComponent(fsParam)}&fields=${API_FIELDS}`;

          const response = await fetch(url, {
            headers: {
              'Referer': 'https://quote.eastmoney.com/',
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          const data = await response.json();

          if (data.data?.diff && data.data.diff.length > 0) {
            const item = data.data.diff[0];
            updateSectorData(sector.id, {
              changePercent: item.f3 / 100,
              volume: item.f6,
              netFlow: item.f8,
              turnoverRate: item.f5 / 100,
            });
            matchedCount++;
            console.log(`✓ ${sector.name}: ${item.f3 / 100}%`);
          } else {
            console.log(`✗ ${sector.name}: 未找到数据`);
            failCount++;
          }
        } catch (err) {
          console.error(`✗ ${sector.name}: 请求失败`, err);
          failCount++;
        }

        if (i < state.monitoredSectors.length - 1) {
          await delay(1100);
        }
      }

      hide();

      if (matchedCount > 0) {
        message.success(`成功更新 ${matchedCount} 个板块${failCount > 0 ? `，${failCount} 个失败` : ''}`);
      } else {
        message.error(`获取失败`);
      }
    } catch (error) {
      hide();
      console.error('获取失败:', error);
      message.error('获取数据失败');
    }
  };

  return (
    <Button
      icon={<CloudDownloadOutlined />}
      onClick={handleFetch}
      disabled={state.monitoredSectors.length === 0}
    >
      从东方财富抓取
    </Button>
  );
}