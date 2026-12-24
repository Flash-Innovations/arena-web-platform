import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Trophy,
  ArrowLeft,
  Clock,
  Code2,
  ShieldCheck,
  Swords,
  Zap,
  Lock,
  Activity,
  Award,
  Users,
  CheckCircle2,
  XCircle,
  BarChart3,
  History
} from 'lucide-react';
import { arenaApi } from '../api/arenaApi';
import { useAuth } from '../context/AuthContext';
import { useMatchmaking } from '../context/MatchmakingContext';
import { MatchResultCard } from '../components/battle/MatchResultCard';
import GladiatorBadge from '../components/common/GladiatorBadge';
import { MathRenderer } from '../components/common/MathRenderer';

function formatSeconds(sec) {
  if (sec === null || sec === undefined || Number.isNaN(Number(sec))) return '--';
  const total = Math.max(0, Math.round(Number(sec)));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}m ${s < 10 ? '0' : ''}${s}s`;
}

export function MatchReviewPage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const { startMatchmaking } = useMatchmaking();

  const [reviewData, setReviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [rematchLoading, setRematchLoading] = useState(false);
  const [rematchNotice, setRematchNotice] = useState('');
  const [showProblem, setShowProblem] = useState(false);

  const currentUserId = user ? (user.id || user._id)?.toString() : null;
  const currentUsername = user?.publicProfile?.username || '';

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg('');

    arenaApi.getMatchReview(roomCode)
      .then((res) => {
        if (!active) return;
        if (res?.success) {
          setReviewData(res);
        } else {
          setErrorMsg(res?.message || 'Unable to load match summary.');
        }
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message || 'Match not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [roomCode, isAuthenticated]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-6 animate-pulse">
        <div className="h-36 rounded-2xl bg-zinc-900 border border-zinc-800" />
        <div className="h-64 rounded-2xl bg-zinc-900 border border-zinc-800" />
      </div>
    );
  }

  if (errorMsg || !reviewData?.match) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
          <Trophy className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-bold text-zinc-100">Match Review Unavailable</h1>
        <p className="text-xs text-zinc-400">{errorMsg || 'This duel room does not exist.'}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Arena</span>
        </Link>
      </div>
    );
  }

  const { match, codeAccessGranted, codeAccessMessage } = reviewData;
  const p1 = match.player1 || {};
  const p2 = match.player2 || {};
  const analytics = match.analytics || {};
  const timeline = analytics.timeline || [];
  const history = analytics.historicalComparison || null;
  const headToHead = match.headToHead || null;
  const unlockedAchievements = match.newlyUnlockedAchievements || [];

  const isViewerParticipant = Boolean(
    currentUserId &&
    ((p1.userId && p1.userId.toString() === currentUserId) ||
      (p2.userId && p2.userId.toString() === currentUserId))
  );
  const isViewerP2 = Boolean(currentUserId && p2.userId && p2.userId.toString() === currentUserId);
  const winnerIdStr = match.winnerId ? match.winnerId.toString() : null;
  const isDraw = !winnerIdStr || match.winReason === 'TIEBREAKER_SEED';
  const didViewerWin = Boolean(!isDraw && currentUserId && winnerIdStr === currentUserId);

  const canRematch = isViewerParticipant && !match.isAiRival && !match.isSoloChallenge && match.status === 'COMPLETED';

  const handlePlayAgain = () => {
    const queue = match.queueType === 'CASUAL' || match.isAiRival ? 'CASUAL' : 'RANKED';
    navigate('/');
    startMatchmaking(queue);
  };

  const handleRematch = async () => {
    try {
      setRematchLoading(true);
      setRematchNotice('');
      const res = await arenaApi.requestRematch(match.roomCode);
      if (res?.newRoomCode) {
        navigate(`/battle/${res.newRoomCode}`);
        return;
      }
      if (res?.message) setRematchNotice(res.message);
    } catch (err) {
      setRematchNotice(err.message || 'Could not request rematch.');
    } finally {
      setRematchLoading(false);
    }
  };

  const challengeTargetHandle = isViewerP2 ? p1.username : p2.username;
  const challengeFriendUrl = challengeTargetHandle
    ? `/?challenge=${encodeURIComponent(challengeTargetHandle)}`
    : '/?challenge=friend';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      {/* Top Back & Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Arena</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePlayAgain}
            className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Play Again</span>
          </button>

          {canRematch && (
            <button
              type="button"
              onClick={handleRematch}
              disabled={rematchLoading}
              className="px-3.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>{rematchLoading ? 'Sending...' : 'Rematch'}</span>
            </button>
          )}

          <Link
            to={challengeFriendUrl}
            className="px-3.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 flex items-center gap-1.5 transition-colors"
          >
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span>Challenge a Friend</span>
          </Link>
        </div>
      </div>

      {rematchNotice && (
        <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-700/50 text-xs text-blue-200 font-mono">
          {rematchNotice}
        </div>
      )}

      {/* Match Header Summary */}
      <section className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-zinc-800 text-[11px] font-mono font-bold text-zinc-300">
              {match.roomCode}
            </span>
            <span className="px-2 py-0.5 rounded bg-zinc-800 text-[11px] font-mono text-amber-300 uppercase">
              {String(match.gameMode || 'SPEED_DSA').replace(/_/g, ' ')}
            </span>
            <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-zinc-400">
              {match.isAiRival ? 'AI RIVAL PRACTICE' : match.isSoloChallenge ? 'SOLO CHALLENGE' : match.queueType || 'RANKED'}
            </span>
          </div>
          <span className="text-xs font-mono text-zinc-500">
            {match.completedAt ? new Date(match.completedAt).toLocaleString() : 'Completed Match'}
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-zinc-100">
              {isDraw
                ? 'Match Ended in a Draw'
                : isViewerParticipant
                  ? didViewerWin
                    ? 'Victory Match Summary & Code Review'
                    : 'Post-Match Analysis & Code Review'
                  : `${match.problem?.title || 'Duel Review'}`}
            </h1>
            <p className="text-xs text-zinc-400">
              Problem: <strong className="text-zinc-200">{match.problem?.title}</strong> · Topic: <strong className="text-zinc-200">{match.problem?.category || 'DSA'}</strong> · Difficulty: <strong className="text-zinc-200">{match.problem?.difficulty}</strong> · Reason: <span className="font-mono text-amber-300">{match.winReason || match.status}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowProblem((v) => !v)}
            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-750 text-xs font-mono text-zinc-300 border border-zinc-700 self-start md:self-center cursor-pointer"
          >
            {showProblem ? 'Hide Problem Statement' : 'View Problem Statement'}
          </button>
        </div>

        {showProblem && match.problem?.description && (
          <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800">
            <MathRenderer content={match.problem.description} />
          </div>
        )}
      </section>

      {/* Newly Unlocked Achievements in this Match */}
      {unlockedAchievements.length > 0 && (
        <section className="p-5 rounded-2xl bg-amber-950/20 border border-amber-500/40 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-300 uppercase">
            <Award className="w-4 h-4" />
            <span>Achievements Unlocked From This Match</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {unlockedAchievements.map((ach, idx) => (
              <div key={`${ach.key}_${idx}`} className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-100">{ach.title}</span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-zinc-900 text-amber-300 border border-zinc-800">
                    {ach.scope || 'RANKED'}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400">{ach.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Downloadable & Shareable Result Card */}
      <MatchResultCard
        match={match}
        viewerUserId={currentUserId}
        viewerUsername={currentUsername}
      />

      {/* Performance Analytics & Historical Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-bold text-zinc-100">Post-Match Performance Analytics</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { slot: p1, tel: analytics.player1 || {}, tag: 'Player 1' },
              { slot: p2, tel: analytics.player2 || {}, tag: match.isAiRival ? 'AI Rival' : 'Player 2' }
            ].map(({ slot, tel, tag }) => (
              <div key={tag} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase block">{tag}</span>
                    {slot.profileUrl ? (
                      <Link to={slot.profileUrl} className="text-sm font-bold text-zinc-100 hover:text-amber-300 truncate block">
                        {slot.name}
                      </Link>
                    ) : (
                      <span className="text-sm font-bold text-zinc-100 truncate block">{slot.name}</span>
                    )}
                  </div>
                  <GladiatorBadge elo={slot.newRating || 1200} size="xs" />
                </div>

                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-zinc-400">
                    <span>Test Cases Passed</span>
                    <strong className="text-emerald-400">{tel.testCasesPassed || 0}/{tel.totalTestCases || 0} AC</strong>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Submission Attempts</span>
                    <strong className="text-zinc-200">{tel.submissionAttempts || 0}</strong>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Time to First Submit</span>
                    <strong className="text-zinc-200">{formatSeconds(tel.timeToFirstSubmissionSeconds)}</strong>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Solve Time</span>
                    <strong className="text-zinc-200">{formatSeconds(tel.solveTimeSeconds)}</strong>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Code Length / Lines</span>
                    <strong className="text-zinc-200">{tel.codeLength || 0} chars ({tel.codeLines || 0} ln)</strong>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Focus Integrity</span>
                    <strong className={(slot.tabBlurCount || 0) === 0 ? 'text-emerald-400' : 'text-amber-400'}>
                      {slot.tabBlurCount || 0} blurs
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {history && (
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-2">
              <div className="text-xs font-mono font-bold text-zinc-300 uppercase">
                Historical Topic &amp; Mode Comparison ({history.topic})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-zinc-500 block">PRIOR {history.topic.toUpperCase()} RECORD</span>
                  <strong className="text-zinc-200">
                    {history.topicStats?.wins || 0}W / {history.topicStats?.matches || 0}M ({history.topicStats?.winRate || 0}%)
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">TOPIC AVG SOLVE</span>
                  <strong className="text-zinc-200">{formatSeconds(history.topicStats?.avgSolveSeconds)}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">DELTA VS TOPIC AVG</span>
                  <strong className={
                    history.deltaVsTopicAvgSeconds === null
                      ? 'text-zinc-400'
                      : history.deltaVsTopicAvgSeconds <= 0
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                  }>
                    {history.deltaVsTopicAvgSeconds === null
                      ? '--'
                      : history.deltaVsTopicAvgSeconds <= 0
                        ? `${Math.abs(history.deltaVsTopicAvgSeconds)}s faster`
                        : `${history.deltaVsTopicAvgSeconds}s slower`}
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Match Replay Timeline */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-zinc-100">Match Replay Timeline</h2>
          </div>

          {timeline.length === 0 ? (
            <p className="text-xs font-mono text-zinc-500 py-6 text-center">
              No detailed timeline events recorded for this duel.
            </p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {timeline.map((ev, idx) => (
                <div key={`${ev.eventType}_${idx}`} className="flex items-start gap-3 text-xs">
                  <span className="px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 font-mono text-[10px] text-zinc-400 shrink-0">
                    +{formatSeconds(ev.offsetSeconds)}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-zinc-200 font-medium">{ev.label}</div>
                    {ev.codeLength ? (
                      <div className="text-[11px] font-mono text-zinc-500">
                        {ev.language || 'python'} · {ev.codeLength} chars
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Head-to-Head Rivalry Section */}
      {headToHead && headToHead.totalEncounters > 0 && (
        <section className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Swords className="w-4 h-4 text-rose-400" />
              <h2 className="text-sm font-bold text-zinc-100">
                Head-to-Head Rivalry: {p1.name} vs {p2.name}
              </h2>
            </div>
            <span className="text-xs font-mono text-zinc-400">
              {headToHead.totalEncounters} Total Encounters ({headToHead.rankedEncounters} Ranked)
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-center font-mono">
            <div>
              <div className="text-[10px] text-zinc-500 uppercase truncate">{p1.name} Wins</div>
              <div className="text-lg font-black text-emerald-400">{headToHead.winsA} ({headToHead.winRateA}%)</div>
            </div>
            <div>
              <div className="text-[10px] text-zinc-500 uppercase">Draws</div>
              <div className="text-lg font-black text-amber-400">{headToHead.draws}</div>
            </div>
            <div>
              <div className="text-[10px] text-zinc-500 uppercase truncate">{p2.name} Wins</div>
              <div className="text-lg font-black text-sky-400">{headToHead.winsB} ({headToHead.winRateB}%)</div>
            </div>
          </div>

          {headToHead.recentEncounters?.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase text-zinc-500">Recent Encounters</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {headToHead.recentEncounters.map((enc) => (
                  <Link
                    key={enc.roomCode}
                    to={`/battle/${enc.roomCode}/review`}
                    className="p-2.5 rounded-lg bg-zinc-950/70 hover:bg-zinc-900 border border-zinc-800 flex items-center justify-between text-xs transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-zinc-200">{enc.roomCode}</span>
                      <span className="text-zinc-500 ml-2 truncate">{enc.problemTitle}</span>
                    </div>
                    <span className={`font-mono text-[11px] font-bold ${
                      enc.outcomeForA === 'WON' ? 'text-emerald-400' : enc.outcomeForA === 'LOST' ? 'text-rose-400' : 'text-amber-400'
                    }`}>
                      {enc.outcomeForA}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Side-by-Side Access-Controlled Code Review */}
      <section className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-zinc-100">Submitted Solutions Review</h2>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{match.antiCheatLogs?.length || 0} anti-cheat logs verified</span>
          </div>
        </div>

        {!codeAccessGranted ? (
          <div className="p-8 rounded-xl bg-zinc-950 border border-dashed border-zinc-800 text-center space-y-3">
            <Lock className="w-6 h-6 text-zinc-500 mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-zinc-200">Source Code Access Restricted</p>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                {codeAccessMessage || 'Sign in to inspect submitted source code on completed duels.'}
              </p>
            </div>
            {!isAuthenticated && match.isPublicLobby && (
              <button
                type="button"
                onClick={() => openAuthModal({
                  mode: 'signin',
                  title: 'Sign In to Review Solutions',
                  message: 'Sign in with your account to view submitted source code on completed public duels.'
                })}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold cursor-pointer"
              >
                Sign In to View Code
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[p1, p2].map((player, idx) => (
              <div key={idx} className="rounded-xl bg-zinc-950 border border-zinc-800 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-zinc-200">{player.name} ({player.language || 'python'})</span>
                  <span className="text-emerald-400">
                    {player.testCasesPassed || 0}/{player.totalTestCases || 0} AC · {player.codeLength || 0} chars
                  </span>
                </div>
                <pre className="p-4 text-xs font-mono text-zinc-300 overflow-x-auto max-h-96 leading-relaxed">
                  {player.code || '// No code submitted'}
                </pre>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default MatchReviewPage;
