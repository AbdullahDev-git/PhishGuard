import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './landing/Landing'
import AppLayout from './app/AppLayout'
import Overview from './app/Overview'
import Scanner from './app/Scanner'
import History from './app/History'
import ModelIntel from './app/ModelIntel'
import Project from './app/Project'

export default function App() {
  return (
    <Routes>
      {/* Public marketing site */}
      <Route path="/" element={<Landing />} />

      {/* Internal application */}
      <Route path="/app" element={<AppLayout />}>
        <Route index element={<Overview />} />
        <Route path="scanner" element={<Scanner />} />
        <Route path="history" element={<History />} />
        <Route path="models" element={<ModelIntel />} />
        <Route path="project" element={<Project />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
