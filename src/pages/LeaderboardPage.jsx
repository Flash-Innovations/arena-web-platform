import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Search,
  Building2,
  Swords,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RefreshCw,
  Crown,
  Medal,
  Users
} from 'lucide-react';
import arenaApi from '../api/arenaApi';
import { useAuth } from '../context/AuthContext';
import GladiatorBadge from '../components/common/GladiatorBadge';

const TIER_FILTERS = [
  { id: 'ALL', label: 'All Tiers' },
  { id: 'GRAND_CHAMPION', label: 'Grand Champion' },
  { id: 'SOVEREIGN', label: 'Sovereign' },
  { id: 'VANGUARD', label: 'Vanguard' },
  { id: 'CENTURION', label: 'Centurion' },
  { id: 'COMBATANT', label: 'Combatant' },
  { id: 'CHALLENGER', label: 'Challenger' },
  { id: 'INITIATE', label: 'Initiate' }
];

export function LeaderboardPage() {
  const { isAuthenticated, openAuthModal } = useAuth();

  const [activeTab, setActiveTab] = useState('PLAYERS'); // 'PLAYERS' | 'COLLEGES'
  const [tierFilter, setTierFilter] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [players, setPlayers] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [myStanding, setMyStanding] = useState(null);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, totalRankedPlayers: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const [lbRes, colRes] = await Promise.all([
        arenaApi.getGlobalLeaderboard({
          page,
          limit: 50,
          tier: tierFilter,
          ...(debouncedSearch ? { search: debouncedSearch } : {})
        }),
        arenaApi.getCollegeLeaderboard(50)
      ]);

      if (lbRes?.success) {
        setPlayers(lbRes.leaderboard || []);
        setMyStanding(lbRes.myStanding || null);
        setPagination(lbRes.pagination || { total: 0, totalPages: 1, totalRankedPlayers: 0 });
      }
      if (colRes?.success) {
        setColleges(colRes.colleges || []);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load leaderboard.');
    } finally {
      setLoading(false);
    }
  }, [page, tierFilter, debouncedSearch]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  const showPodium =
    activeTab === 'PLAYERS' &&
    page === 1 &&
    tierFilter === 'ALL' &&
    !debouncedSearch &&
    players.length >= 3;

  const podiumPlayers = showPodium ? players.slice(0, 3) : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h1 className="text-xl font-bold tracking-tight text-zinc-100">
              Global Gladiator Leaderboard
            </h1>
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-400">
              {pagination.totalRankedPlayers || 0} Ranked
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Live competitive rankings calculated from Ranked 1v1 duels and ELO-rated contests.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-lg bg-zinc-900 border border-zinc-800">
            <button
              type="button"
              onClick={() => setActiveTab('PLAYERS')}
              className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'PLAYERS'
                  ? 'bg-zinc-800 text-zinc-100 font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Gladiators</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('COLLEGES')}
              className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'COLLEGES'
                  ? 'bg-zinc-800 text-zinc-100 font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Campus Standings</span>
            </button>
          </div>

          <button
            type="button"
            onClick={loadLeaderboard}
            disabled={loading}
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 cursor-pointer disabled:opacity-50 transition-colors"
            title="Refresh rankings"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Personal Standing Card */}
      {isAuthenticated && myStanding ? (
        <div className="p-4 rounded-xl bg-zinc-900/80 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center font-mono font-black text-sm text-amber-400 shrink-0">
              {myStanding.isPlaced ? `#${myStanding.rank}` : '--'}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-zinc-100 truncate">{myStanding.name}</span>
                <GladiatorBadge elo={myStanding.rating} size="xs" />
              </div>
              <p className="text-xs text-zinc-400 mt-0.5 font-mono">
                {myStanding.isPlaced
                  ? `${myStanding.matchesPlayed} Matches · ${myStanding.matchesWon} Wins (${myStanding.winRate}% WR)`
                  : 'Play 1 duel in Open Duels to claim an official spot on the global ladder.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/u/${myStanding.profileIdentifier}`}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700 transition-colors"
            >
              My Profile
            </Link>
            <Link
              to="/"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Play Duel</span>
            </Link>
          </div>
        </div>
      ) : !isAuthenticated ? (
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-zinc-300">
            Sign in to view your live global rank, ELO progression, and verified Gladiator resume card.
          </div>
          <button
            type="button"
            onClick={() => openAuthModal({ mode: 'signin' })}
            className="px-3.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold cursor-pointer self-start sm:self-auto"
          >
            Sign In to Track Rank
          </button>
        </div>
      ) : null}

      {errorMsg && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-mono">
          {errorMsg}
        </div>
      )}

      {activeTab === 'PLAYERS' ? (
        <div className="space-y-5">
          {/* Top 3 Podium Cards */}
          {showPodium && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {podiumPlayers.map((p, idx) => {
                const isFirst = idx === 0;
                const borderClass = isFirst
                  ? 'border-amber-500/60 bg-gradient-to-br from-amber-500/10 via-zinc-900 to-zinc-950'
                  : idx === 1
                    ? 'border-slate-400/40 bg-zinc-900/80'
                    : 'border-amber-700/40 bg-zinc-900/80';

                return (
                  <Link
                    key={p.id}
                    to={`/u/${p.profileIdentifier}`}
                    className={`p-5 rounded-xl border ${borderClass} hover:border-zinc-500 transition-all space-y-3 group`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-amber-400">
                        {isFirst ? <Crown className="w-4 h-4" /> : <Medal className="w-4 h-4 text-zinc-300" />}
                        <span>RANK #{p.rank}</span>
                      </span>
                      <GladiatorBadge elo={p.rating} size="xs" />
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-sm text-zinc-200 overflow-hidden shrink-0">
                        {p.avatar ? (
                          <img src={p.avatar} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span>{(p.name || 'G')[0].toUpperCase()}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-zinc-100 group-hover:text-amber-300 truncate transition-colors">
                          {p.name}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 truncate">
                          {p.handle ? `@${p.handle} · ` : ''}{p.collegeName}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-400">
                      <span>{p.matchesWon}W / {p.matchesPlayed}M</span>
                      <span className="text-emerald-400 font-bold">{p.winRate}% Win Rate</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Filter & Search Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative w-full lg:w-72">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search player, @handle, or college..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {TIER_FILTERS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setTierFilter(t.id);
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                    tierFilter === t.id
                      ? 'bg-zinc-800 text-zinc-100 font-semibold border border-zinc-700'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Players Table */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 overflow-hidden">
            {loading && players.length === 0 ? (
              <div className="py-16 text-center text-xs font-mono text-zinc-500">
                Loading global standings...
              </div>
            ) : players.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <p className="text-xs font-mono text-zinc-500">
                  No ranked gladiators found matching this filter yet.
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Join an Open Duel</span>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-800 bg-zinc-900/60 text-zinc-400 font-mono text-[11px]">
                      <th className="py-2.5 px-4 font-medium">Rank</th>
                      <th className="py-2.5 px-4 font-medium">Gladiator</th>
                      <th className="py-2.5 px-4 font-medium">College</th>
                      <th className="py-2.5 px-4 font-medium">Tier</th>
                      <th className="py-2.5 px-4 font-medium text-right">Wins / Matches</th>
                      <th className="py-2.5 px-4 font-medium text-right">Win Rate</th>
                      <th className="py-2.5 px-4 font-medium text-right">Profile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-850 text-zinc-300">
                    {players.map((p) => (
                      <tr key={p.id} className="hover:bg-zinc-900/40 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-zinc-200">
                          #{p.rank}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[11px] font-bold text-zinc-200 overflow-hidden shrink-0">
                              {p.avatar ? (
                                <img src={p.avatar} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <span>{(p.name || 'G')[0].toUpperCase()}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-zinc-100 truncate">{p.name}</div>
                              {p.handle && (
                                <div className="text-[11px] font-mono text-zinc-500">@{p.handle}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-zinc-400 max-w-[180px] truncate">
                          {p.collegeName}
                        </td>
                        <td className="py-3 px-4">
                          <GladiatorBadge elo={p.rating} size="xs" />
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-zinc-300">
                          {p.matchesWon} / {p.matchesPlayed}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-400">
                          {p.winRate}%
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            to={`/u/${p.profileIdentifier}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-medium border border-zinc-700 transition-colors"
                          >
                            <span>View</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
              <span>
                Page {page} of {pagination.totalPages} ({pagination.total} gladiators)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="px-3 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Campus Standings Table */
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 overflow-hidden">
          {colleges.length === 0 ? (
            <div className="py-16 text-center text-xs font-mono text-zinc-500">
              No ranked college standings recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/60 text-zinc-400 font-mono text-[11px]">
                    <th className="py-2.5 px-4 font-medium">Rank</th>
                    <th className="py-2.5 px-4 font-medium">College / Campus</th>
                    <th className="py-2.5 px-4 font-medium">Avg Tier</th>
                    <th className="py-2.5 px-4 font-medium text-right">Gladiators</th>
                    <th className="py-2.5 px-4 font-medium text-right">Top ELO</th>
                    <th className="py-2.5 px-4 font-medium text-right">Wins / Matches</th>
                    <th className="py-2.5 px-4 font-medium text-right">Win Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-850 text-zinc-300">
                  {colleges.map((c) => (
                    <tr key={c.collegeName} className="hover:bg-zinc-900/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-zinc-200">
                        #{c.rank}
                      </td>
                      <td className="py-3 px-4 font-semibold text-zinc-100">
                        {c.collegeName}
                      </td>
                      <td className="py-3 px-4">
                        <GladiatorBadge elo={c.avgRating} size="xs" />
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-zinc-300">
                        {c.gladiatorCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-amber-400">
                        {c.topRating}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-zinc-300">
                        {c.totalWins} / {c.totalMatches}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-400">
                        {c.winRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default LeaderboardPage;
