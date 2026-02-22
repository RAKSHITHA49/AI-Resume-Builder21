import { Routes, Route, Navigate } from 'react-router-dom'
import { ResumeProvider } from './context/ResumeContext'
import { TemplateProvider } from './context/TemplateContext'
import { BuildProvider } from './context/BuildContext'
import { AppLayout } from './components/AppLayout'
import { PremiumLayout } from './components/PremiumLayout'
import { HomePage } from './pages/HomePage'
import { BuilderPage } from './pages/BuilderPage'
import { PreviewPage } from './pages/PreviewPage'
import { ProofPage } from './pages/ProofPage'
import { BuildTrackProofPage } from './pages/BuildTrackProofPage'
import { StepPage } from './components/StepPage'
import { StepGuard } from './components/StepGuard'
import './App.css'

function StepRoute() {
  return (
    <StepGuard>
      <StepPage />
    </StepGuard>
  )
}

function App() {
  return (
    <ResumeProvider>
      <TemplateProvider>
        <Routes>
          <Route path="/" element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="builder" element={<BuilderPage />} />
          <Route path="preview" element={<PreviewPage />} />
          <Route path="proof" element={<ProofPage />} />
        </Route>
        <Route
          path="/rb"
          element={
            <BuildProvider>
              <PremiumLayout />
            </BuildProvider>
          }
        >
          <Route index element={<Navigate to="/rb/01-problem" replace />} />
          <Route path="01-problem" element={<StepRoute />} />
          <Route path="02-market" element={<StepRoute />} />
          <Route path="03-architecture" element={<StepRoute />} />
          <Route path="04-hld" element={<StepRoute />} />
          <Route path="05-lld" element={<StepRoute />} />
          <Route path="06-build" element={<StepRoute />} />
          <Route path="07-test" element={<StepRoute />} />
          <Route path="08-ship" element={<StepRoute />} />
          <Route path="proof" element={<BuildTrackProofPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </TemplateProvider>
    </ResumeProvider>
  )
}

export default App
