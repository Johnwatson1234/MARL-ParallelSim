import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomeDashboard } from './pages/HomeDashboard';
import { SimulationCanvas } from './pages/SimulationCanvas';
import { PolicyConfig } from './pages/PolicyConfig';
import { TrainingMonitor } from './pages/TrainingMonitor';
import { ParallelPerformance } from './pages/ParallelPerformance';
import { ExperimentReport } from './pages/ExperimentReport';
import { SystemArchitecture } from './pages/SystemArchitecture';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomeDashboard />} />
          <Route path="/simulation" element={<SimulationCanvas />} />
          <Route path="/policy" element={<PolicyConfig />} />
          <Route path="/training" element={<TrainingMonitor />} />
          <Route path="/performance" element={<ParallelPerformance />} />
          <Route path="/report" element={<ExperimentReport />} />
          <Route path="/architecture" element={<SystemArchitecture />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
