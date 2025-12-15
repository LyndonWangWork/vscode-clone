import { Routes, Route, Navigate } from 'react-router-dom';
import VSCodeLayout from '../components/VSCodeLayout';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<VSCodeLayout />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
