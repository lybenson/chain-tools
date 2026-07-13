import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MultiTransfer from './pages/multi-transfer'
import DeployContract from './pages/deploy-contract'
import Home from './pages/home'
import Header from './components/Header'

function App() {

  return (
    <div className="App">
      <Header />
      <BrowserRouter>
        <Routes>
          <Route path='/chain-tools/' element={<Home />}></Route>
          <Route path="/multi-transfer" element={<MultiTransfer />} />
          <Route path="/deploy-contract" element={<DeployContract />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
