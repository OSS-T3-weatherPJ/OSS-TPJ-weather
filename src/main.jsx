import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Bootstrap을 먼저 불러와야 App.css의 직접 만든 스타일이 그 위에 덮어쓴다.
import 'bootstrap/dist/css/bootstrap.min.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
