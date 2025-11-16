import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from 'sonner';
import Home from "./pages/Home";
import RoomLobby from "./pages/RoomLobby";
import TypingCompetition from "./pages/TypingCompetition";
import SoloPractice from "./pages/SoloPractice";

export default function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/practice" element={<SoloPractice />} />
          <Route path="/room/:roomId" element={<RoomLobby />} />
          <Route path="/competition/:roomId" element={<TypingCompetition />} />
        </Routes>
      </Router>
      <Toaster 
        position="top-right"
        expand={false}
        richColors
        closeButton
        duration={4000}
      />
    </>
  );
}
