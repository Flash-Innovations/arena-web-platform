import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { MatchmakingProvider } from './context/MatchmakingContext';
import { AuthModal } from './components/auth/AuthModal';
import { MatchFoundModal } from './components/battle/MatchFoundModal';
import { AiSparringOfferModal } from './components/battle/AiSparringOfferModal';
import { BackgroundQueuePill } from './components/battle/BackgroundQueuePill';
import { ArenaNavbar } from './components/layout/ArenaNavbar';
import { ArenaLobbyPage } from './pages/ArenaLobbyPage';
import { BattleRoomPage } from './pages/BattleRoomPage';
import { MatchReviewPage } from './pages/MatchReviewPage';
import { ContestStudioPage } from './pages/ContestStudioPage';
import { ContestViewPage } from './pages/ContestViewPage';
import { ContestHostDeckPage } from './pages/ContestHostDeckPage';
import { ContestQuizPage } from './pages/ContestQuizPage';
import { ContestProjectorPage } from './pages/ContestProjectorPage';
import { TournamentHubPage } from './pages/TournamentHubPage';
import { TournamentQuizPage } from './pages/TournamentQuizPage';
import { TournamentBracketPage } from './pages/TournamentBracketPage';
import { GladiatorProfilePage } from './pages/GladiatorProfilePage';
import { LeaderboardPage } from './pages/LeaderboardPage';

export function App() {
  return (
    <AuthProvider>
      <MatchmakingProvider>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
          <BackgroundQueuePill />
          <Routes>
        {/* Main Lobby */}
        <Route
          path="/"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <ArenaLobbyPage />
              </main>
            </>
          }
        />

        {/* 1v1 Battle Arena Duel Room & Permanent Match Review */}
        <Route path="/battle/:roomCode" element={<BattleRoomPage />} />
        <Route
          path="/battle/:roomCode/review"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <MatchReviewPage />
              </main>
            </>
          }
        />

        {/* Student Contest Studio & Contests */}
        <Route
          path="/contest/studio"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <ContestStudioPage />
              </main>
            </>
          }
        />

        <Route
          path="/contest/:slug"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <ContestViewPage />
              </main>
            </>
          }
        />

        <Route
          path="/contest/:slug/host"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <ContestHostDeckPage />
              </main>
            </>
          }
        />

        <Route
          path="/contest/:slug/edit"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <ContestStudioPage />
              </main>
            </>
          }
        />

        {/* Auditorium Projector Spectator View */}
        <Route path="/contest/:slug/projector" element={<ContestProjectorPage />} />

        {/* Custom Contest MCQ Quiz Runner */}
        <Route
          path="/contest/:slug/stage/:stageId/quiz"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <ContestQuizPage />
              </main>
            </>
          }
        />

        {/* Tournament Series & Contests */}
        <Route
          path="/series"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <TournamentHubPage />
              </main>
            </>
          }
        />

        <Route
          path="/series/quiz"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <TournamentQuizPage />
              </main>
            </>
          }
        />

        <Route
          path="/series/bracket"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <TournamentBracketPage />
              </main>
            </>
          }
        />

        {/* Gladiator Esports Profile & Recruiter Passport */}
        <Route
          path="/leaderboard"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <LeaderboardPage />
              </main>
            </>
          }
        />

        <Route
          path="/u/:username"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <GladiatorProfilePage />
              </main>
            </>
          }
        />
        <Route
          path="/profile"
          element={
            <>
              <ArenaNavbar />
              <main className="flex-1">
                <GladiatorProfilePage />
              </main>
            </>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
        <AuthModal />
        <MatchFoundModal />
        <AiSparringOfferModal />
      </div>
    </MatchmakingProvider>
  </AuthProvider>
  );
}

export default App;
