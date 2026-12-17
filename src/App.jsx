import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import AppLayout from './pages/app/AppLayout'
import Overview from './pages/app/Overview'
import Scanner from './pages/app/Scanner'
import Results from './pages/app/Results'
import History from './pages/app/History'
import Model from './pages/app/Model'
import Project from './pages/app/Project'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/app" element={<AppLayout />}>
        <Route index element={<Overview />} />
        <Route path="scanner" element={<Scanner />} />
        <Route path="results" element={<Results />} />
        <Route path="history" element={<History />} />
        <Route path="model" element={<Model />} />
        <Route path="project" element={<Project />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
