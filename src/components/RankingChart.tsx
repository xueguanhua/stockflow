import { Card } from 'antd';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js';
import { useSector } from '../context/SectorContext';

ChartJS.register(CategoryScale, LinearScale, BarElement);

export function RankingChart() {
  const { sortedSectors } = useSector();
  const sectors = sortedSectors();

  if (sectors.length === 0) {
    return (
      <Card title="涨跌幅排行">
        <div style={{ textAlign: 'center', color: '#8c8c8c', padding: 40 }}>
          暂无数据，请添加关注的板块
        </div>
      </Card>
    );
  }

  const sorted = [...sectors].sort((a, b) => b.data.changePercent - a.data.changePercent);
  const top10 = sorted.slice(0, 10);

  const data = {
    labels: top10.map(s => s.name),
    datasets: [
      {
        data: top10.map(s => s.data.changePercent),
        backgroundColor: top10.map(s =>
          s.data.changePercent >= 0 ? 'rgba(255, 77, 79, 0.8)' : 'rgba(82, 196, 26, 0.8)'
        ),
        borderRadius: 4,
      },
    ],
  };

  const options = {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        grid: { color: '#f0f0f0' },
        ticks: { callback: (v: string | number) => `${v}%` },
      },
      y: {
        grid: { display: false },
      },
    },
  };

  return (
    <Card title="涨跌幅排行">
      <div style={{ height: 320 }}>
        <Bar data={data} options={options} />
      </div>
    </Card>
  );
}
