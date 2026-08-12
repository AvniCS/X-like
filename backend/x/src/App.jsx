import { useState } from 'react'
import './App.css'
import Login from "./components/Login";
import Feed from "./components/Feed";
import { Routes, Route } from "react-router-dom";
import Profile from "./components/Profile";

function App() {
  const [count, setCount] = useState(0)

  return (
    
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/feed" element={<Feed />} />
      <Route path="/profile" element={<Profile />} />
    </Routes>
    
  )
}

export default App
