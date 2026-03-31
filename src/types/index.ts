export type SectorType = 'concept' | 'industry';
export type SectorStatus = 'normal' | 'overbought' | 'oversold';
export type SortField = 'changePercent' | 'netFlow' | 'volume' | 'name';
export type SortDirection = 'asc' | 'desc';

export interface SectorData {
  changePercent: number;
  volume: number;
  netFlow: number;
  turnoverRate: number;
  leaderChange: number;
}

export interface Sector {
  id: string;
  name: string;
  code: string;
  type: SectorType;
  data: SectorData;
  history: { date: string; changePercent: number }[];
  startDate: string;
  lastUpdate: string;
  status: SectorStatus;
  isMonitored: boolean;
}

export interface ETF {
  id: string;
  name: string;
  code: string;
  linkedSectors: string[];
  data: {
    changePercent: number;
    volume: number;
    premium: number;
  };
}

export interface RotationEvent {
  id: string;
  fromSector: string;
  toSector: string;
  timestamp: string;
  reason: string;
}

export interface AllSectorItem {
  id: string;
  name: string;
  code: string;
  type: SectorType;
  category: string;
}

export interface RotationRules {
  overboughtThreshold: number;
  oversoldThreshold: number;
  flowThreshold: number;
}
