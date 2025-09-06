import { useState } from 'react'
import './App.css'
import HomePage from './Pages/HomePage'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className='font-[Open_Sans] overflow-x-hidden'>
      <HomePage/>
    </div>
  )
}

export default App
