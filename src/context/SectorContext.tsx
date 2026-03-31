import { createContext, useContext, useReducer, useCallback, useEffect, ReactNode } from 'react';
import { Sector, ETF, RotationEvent, SectorData, RotationRules, SortField, SortDirection } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ALL_SECTORS } from '../data/allSectors';

const DEFAULT_RULES: RotationRules = {
  overboughtThreshold: 15,
  oversoldThreshold: -10,
  flowThreshold: 10000,
};

interface State {
  monitoredSectors: Sector[];
  etfs: ETF[];
  rotationEvents: RotationEvent[];
  rules: RotationRules;
  sortField: SortField;
  sortDirection: SortDirection;
  lastUpdate: string;
}

type Action =
  | { type: 'ADD_SECTOR'; payload: { sectorId: string } }
  | { type: 'REMOVE_SECTOR'; payload: { sectorId: string } }
  | { type: 'UPDATE_SECTOR_DATA'; payload: { sectorId: string; data: Partial<SectorData> } }
  | { type: 'UPDATE_SECTOR_STATUS'; payload: { sectorId: string; status: Sector['status'] } }
  | { type: 'UPDATE_SECTOR_START_DATE'; payload: { sectorId: string; startDate: string } }
  | { type: 'ADD_ETF'; payload: ETF }
  | { type: 'REMOVE_ETF'; payload: { etfId: string } }
  | { type: 'UPDATE_ETF_DATA'; payload: { etfId: string; data: Partial<ETF['data']> } }
  | { type: 'ADD_ROTATION_EVENT'; payload: RotationEvent }
  | { type: 'CLEAR_ROTATION_EVENTS' }
  | { type: 'SET_RULES'; payload: RotationRules }
  | { type: 'SET_SORT'; payload: { field: SortField; direction: SortDirection } }
  | { type: 'LOAD_STATE'; payload: State };

const initialState: State = {
  monitoredSectors: [],
  etfs: [],
  rotationEvents: [],
  rules: DEFAULT_RULES,
  sortField: 'changePercent',
  sortDirection: 'desc',
  lastUpdate: new Date().toISOString(),
};

function calculateStatus(changePercent: number, rules: RotationRules): Sector['status'] {
  if (changePercent >= rules.overboughtThreshold) return 'overbought';
  if (changePercent <= rules.oversoldThreshold) return 'oversold';
  return 'normal';
}

function sectorReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_SECTOR': {
      const sectorInfo = ALL_SECTORS.find(s => s.id === action.payload.sectorId);
      if (!sectorInfo || state.monitoredSectors.find(s => s.id === action.payload.sectorId)) {
        return state;
      }
      const today = new Date().toISOString().split('T')[0];
      const newSector: Sector = {
        id: sectorInfo.id,
        name: sectorInfo.name,
        code: sectorInfo.code,
        type: sectorInfo.type,
        data: {
          changePercent: 0,
          volume: 0,
          netFlow: 0,
          turnoverRate: 0,
          leaderChange: 0,
        },
        history: [],
        startDate: today,
        lastUpdate: new Date().toISOString(),
        status: 'normal',
        isMonitored: true,
      };
      return {
        ...state,
        monitoredSectors: [...state.monitoredSectors, newSector],
      };
    }

    case 'REMOVE_SECTOR':
      return {
        ...state,
        monitoredSectors: state.monitoredSectors.filter(s => s.id !== action.payload.sectorId),
      };

    case 'UPDATE_SECTOR_DATA': {
      const today = new Date().toISOString().split('T')[0];
      const sectors = state.monitoredSectors.map(sector => {
        if (sector.id !== action.payload.sectorId) return sector;
        const newData = { ...sector.data, ...action.payload.data };
        
        let history = [...sector.history];
        const lastHistoryEntry = history[history.length - 1];
        if (!lastHistoryEntry || lastHistoryEntry.date !== today) {
          history.push({ date: today, changePercent: newData.changePercent });
        } else {
          history[history.length - 1] = { date: today, changePercent: newData.changePercent };
        }
        
        const cumulativeChange = history.reduce((sum, h) => sum + h.changePercent, 0);
        const status = calculateStatus(cumulativeChange, state.rules);
        
        return {
          ...sector,
          data: newData,
          history,
          status,
          lastUpdate: new Date().toISOString(),
        };
      });
      return {
        ...state,
        monitoredSectors: sectors,
        lastUpdate: new Date().toISOString(),
      };
    }

    case 'UPDATE_SECTOR_STATUS':
      return {
        ...state,
        monitoredSectors: state.monitoredSectors.map(sector =>
          sector.id === action.payload.sectorId
            ? { ...sector, status: action.payload.status }
            : sector
        ),
      };

    case 'UPDATE_SECTOR_START_DATE': {
      const sectors = state.monitoredSectors.map(sector => {
        if (sector.id !== action.payload.sectorId) return sector;
        const history = sector.history.filter(h => h.date >= action.payload.startDate);
        const cumulativeChange = history.reduce((sum, h) => sum + h.changePercent, 0);
        const status = calculateStatus(cumulativeChange, state.rules);
        return {
          ...sector,
          startDate: action.payload.startDate,
          history,
          status,
        };
      });
      return {
        ...state,
        monitoredSectors: sectors,
      };
    }

    case 'ADD_ETF':
      return {
        ...state,
        etfs: [...state.etfs, action.payload],
      };

    case 'REMOVE_ETF':
      return {
        ...state,
        etfs: state.etfs.filter(e => e.id !== action.payload.etfId),
      };

    case 'UPDATE_ETF_DATA':
      return {
        ...state,
        etfs: state.etfs.map(etf =>
          etf.id === action.payload.etfId
            ? { ...etf, data: { ...etf.data, ...action.payload.data } }
            : etf
        ),
      };

    case 'ADD_ROTATION_EVENT':
      return {
        ...state,
        rotationEvents: [action.payload, ...state.rotationEvents].slice(0, 50),
      };

    case 'CLEAR_ROTATION_EVENTS':
      return {
        ...state,
        rotationEvents: [],
      };

    case 'SET_RULES':
      return {
        ...state,
        rules: action.payload,
        monitoredSectors: state.monitoredSectors.map(sector => ({
          ...sector,
          status: calculateStatus(sector.data.changePercent, action.payload),
        })),
      };

    case 'SET_SORT':
      return {
        ...state,
        sortField: action.payload.field,
        sortDirection: action.payload.direction,
      };

    case 'LOAD_STATE': {
      const loaded = action.payload;
      const monitoredSectors = loaded.monitoredSectors.map(sector => ({
        ...sector,
        history: sector.history || [],
        startDate: sector.startDate || new Date().toISOString().split('T')[0],
      }));
      return { ...loaded, monitoredSectors };
    }

    default:
      return state;
  }
}

interface SectorContextType {
  state: State;
  addSector: (sectorId: string) => void;
  removeSector: (sectorId: string) => void;
  updateSectorData: (sectorId: string, data: Partial<SectorData>) => void;
  updateSectorStartDate: (sectorId: string, startDate: string) => void;
  addETF: (etf: Omit<ETF, 'id'>) => void;
  removeETF: (etfId: string) => void;
  updateETFData: (etfId: string, data: Partial<ETF['data']>) => void;
  addRotationEvent: (fromSector: string, toSector: string, reason: string) => void;
  clearRotationEvents: () => void;
  setRules: (rules: RotationRules) => void;
  setSort: (field: SortField, direction: SortDirection) => void;
  sortedSectors: () => Sector[];
  flowAnalysis: () => { from: string; to: string; amount: number }[];
  getCumulativeChange: (sectorId: string) => number;
}

const SectorContext = createContext<SectorContextType | undefined>(undefined);

export function SectorProvider({ children }: { children: ReactNode }) {
  const [savedState, setSavedState] = useLocalStorage<State>('stockflow-state', initialState);
  const [state, dispatch] = useReducer(sectorReducer, savedState);

  useEffect(() => {
    setSavedState(state);
  }, [state, setSavedState]);

  const addSector = useCallback((sectorId: string) => {
    dispatch({ type: 'ADD_SECTOR', payload: { sectorId } });
  }, []);

  const removeSector = useCallback((sectorId: string) => {
    dispatch({ type: 'REMOVE_SECTOR', payload: { sectorId } });
  }, []);

  const updateSectorData = useCallback((sectorId: string, data: Partial<SectorData>) => {
    dispatch({ type: 'UPDATE_SECTOR_DATA', payload: { sectorId, data } });
  }, []);

  const updateSectorStartDate = useCallback((sectorId: string, startDate: string) => {
    dispatch({ type: 'UPDATE_SECTOR_START_DATE', payload: { sectorId, startDate } });
  }, []);

  const getCumulativeChange = useCallback((sectorId: string) => {
    const sector = state.monitoredSectors.find(s => s.id === sectorId);
    if (!sector) return 0;
    return sector.history.reduce((sum, h) => sum + h.changePercent, 0);
  }, [state.monitoredSectors]);

  const addETF = useCallback((etf: Omit<ETF, 'id'>) => {
    const newETF: ETF = { ...etf, id: `etf-${Date.now()}` };
    dispatch({ type: 'ADD_ETF', payload: newETF });
  }, []);

  const removeETF = useCallback((etfId: string) => {
    dispatch({ type: 'REMOVE_ETF', payload: { etfId } });
  }, []);

  const updateETFData = useCallback((etfId: string, data: Partial<ETF['data']>) => {
    dispatch({ type: 'UPDATE_ETF_DATA', payload: { etfId, data } });
  }, []);

  const addRotationEventFn = useCallback((fromSector: string, toSector: string, reason: string) => {
    const event: RotationEvent = {
      id: `rot-${Date.now()}`,
      fromSector,
      toSector,
      timestamp: new Date().toISOString(),
      reason,
    };
    dispatch({ type: 'ADD_ROTATION_EVENT', payload: event });
  }, []);

  const clearRotationEvents = useCallback(() => {
    dispatch({ type: 'CLEAR_ROTATION_EVENTS' });
  }, []);

  const setRules = useCallback((rules: RotationRules) => {
    dispatch({ type: 'SET_RULES', payload: rules });
  }, []);

  const setSort = useCallback((field: SortField, direction: SortDirection) => {
    dispatch({ type: 'SET_SORT', payload: { field, direction } });
  }, []);

  const sortedSectors = useCallback(() => {
    const sectors = [...state.monitoredSectors];
    sectors.sort((a, b) => {
      let aVal: number | string;
      let bVal: number | string;
      
      if (state.sortField === 'name') {
        aVal = a.name;
        bVal = b.name;
      } else {
        aVal = a.data[state.sortField as keyof SectorData] as number;
        bVal = b.data[state.sortField as keyof SectorData] as number;
      }
      
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return state.sortDirection === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return state.sortDirection === 'asc'
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });
    return sectors;
  }, [state.monitoredSectors, state.sortField, state.sortDirection]);

  const flowAnalysis = useCallback(() => {
    const flows: { from: string; to: string; amount: number }[] = [];
    const overboughtSectors = state.monitoredSectors.filter(s => s.status === 'overbought');
    const oversoldSectors = state.monitoredSectors.filter(s => s.status === 'oversold');

    overboughtSectors.forEach(from => {
      oversoldSectors.forEach(to => {
        if (from.id !== to.id) {
          flows.push({
            from: from.name,
            to: to.name,
            amount: Math.min(Math.abs(from.data.netFlow), Math.abs(to.data.netFlow)),
          });
        }
      });
    });

    return flows.sort((a, b) => b.amount - a.amount);
  }, [state.monitoredSectors]);

  const value: SectorContextType = {
    state,
    addSector,
    removeSector,
    updateSectorData,
    updateSectorStartDate,
    addETF,
    removeETF,
    updateETFData,
    addRotationEvent: addRotationEventFn,
    clearRotationEvents,
    setRules,
    setSort,
    sortedSectors,
    flowAnalysis,
    getCumulativeChange,
  };

  return (
    <SectorContext.Provider value={value}>
      {children}
    </SectorContext.Provider>
  );
}

export function useSector() {
  const context = useContext(SectorContext);
  if (context === undefined) {
    throw new Error('useSector must be used within a SectorProvider');
  }
  return context;
}
