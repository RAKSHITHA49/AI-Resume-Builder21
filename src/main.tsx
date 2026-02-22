import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import App from './App'
import './index.css'

const root = document.getElementById('root')
if (!root) {
  document.body.innerHTML = '<h1 style="color:red;padding:2rem">Root element not found. Check index.html has &lt;div id="root"&gt;</h1>'
} else {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <ErrorBoundary>
        <HashRouter>
          <App />
        </HashRouter>
      </ErrorBoundary>
    </React.StrictMode>,
  )
}
