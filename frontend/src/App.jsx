import BooyaAiCommander from './components/BooyaAiCommander';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import TournamentsPage from './pages/TournamentsPage';
import LeaderboardsPage from './pages/LeaderboardsPage';
import CommunityPage from './pages/CommunityPage';
import QueriesPage from './pages/QueriesPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-[#040712] pb-16 text-white md:pb-0">
        <Navbar />
        <BooyaAiCommander />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={localStorage.getItem("booyarewards_user") ? <Navigate to="/tournaments" replace /> : <HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/tournaments" element={<TournamentsPage />} />
            <Route path="/leaderboards" element={<LeaderboardsPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/queries" element={<QueriesPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
