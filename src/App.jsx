import AdminRegister from './AdminRegister'
import MobileCardRegister from './MobileCardRegister'

function App() {
  const path = window.location.pathname

  if (path === '/mobile') {
    return <MobileCardRegister />
  }

  return <AdminRegister />
}

export default App