import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import EndpointEditor from './pages/EndpointEditor';
import FileManager from './pages/FileManager';
import RequestLogs from './pages/RequestLogs';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="editor" element={<EndpointEditor />} />
          <Route path="editor/:id" element={<EndpointEditor />} />
          <Route path="files" element={<FileManager />} />
          <Route path="logs" element={<RequestLogs />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
