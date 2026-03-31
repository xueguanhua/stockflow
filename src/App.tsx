import { Layout } from 'antd';
import { SectorProvider } from './context/SectorContext';
import { HeaderComponent } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MainPanel } from './components/MainPanel';

function App() {
  return (
    <SectorProvider>
      <Layout style={{ height: '100vh' }}>
        <HeaderComponent />
        <Layout>
          <Sidebar onEditSector={(id: string) => console.log('edit', id)} />
          <MainPanel />
        </Layout>
      </Layout>
    </SectorProvider>
  );
}

export default App;
