import React, { useState } from 'react';
import {
  Download,
  Copy,
  Check,
  Share2,
  Swords,
  Trophy,
  Flame,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

function formatSeconds(sec) {
  if (sec === null || sec === undefined || Number.isNaN(Number(sec))) return '--';
  const total = Math.max(0, Math.round(Number(sec)));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}m ${s < 10 ? '0' : ''}${s}s`;
}

function formatMode(mode = 'SPEED_DSA') {
  return String(mode).replace(/_/g, ' ');
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function MatchResultCard({
  match,
  viewerUserId,
  viewerUsername
}) {
  const [copiedChallenge, setCopiedChallenge] = useState(false);
  const [copiedReview, setCopiedReview] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!match) return null;

  const p1 = match.player1 || {};
  const p2 = match.player2 || {};
  const p1Id = p1.userId ? p1.userId.toString() : null;
  const p2Id = p2.userId ? p2.userId.toString() : null;
  const viewerIdStr = viewerUserId ? viewerUserId.toString() : null;

  const isViewerP2 = Boolean(viewerIdStr && p2Id && viewerIdStr === p2Id);
  const primaryPlayer = isViewerP2 ? p2 : p1;
  const opponentPlayer = isViewerP2 ? p1 : p2;

  const winnerIdStr = match.winnerId ? match.winnerId.toString() : null;
  const isDraw = !winnerIdStr || match.winReason === 'TIEBREAKER_SEED';
  const primaryIdStr = isViewerP2 ? p2Id : p1Id;
  const didPrimaryWin = Boolean(!isDraw && primaryIdStr && winnerIdStr === primaryIdStr);

  const outcomeLabel = isDraw ? 'DRAW' : didPrimaryWin ? 'VICTORY' : 'DEFEAT';
  const outcomeColor = isDraw ? '#fbbf24' : didPrimaryWin ? '#34d399' : '#f43f5e';
  const isPractice = match.queueType === 'CASUAL' || Boolean(match.isAiRival) || Boolean(match.isSoloChallenge);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://arena.flashedu.in';
  const handle = viewerUsername || primaryPlayer.username || '';
  const challengeUrl = handle
    ? `${origin}/?challenge=${encodeURIComponent(handle)}`
    : `${origin}/`;
  const reviewUrl = `${origin}/battle/${match.roomCode}/review`;

  const streakCount = primaryPlayer.currentStreak || 0;
  const primaryTests = `${primaryPlayer.testCasesPassed || 0}/${primaryPlayer.totalTestCases || 0} AC`;
  const solveTimeText = formatSeconds(primaryPlayer.solveTimeSeconds);
  const eloDelta = primaryPlayer.ratingChange || 0;
  const eloLabel = isPractice
    ? 'Casual / 0 ELO Risk'
    : `${eloDelta >= 0 ? '+' : ''}${eloDelta} ELO (${primaryPlayer.newRating || 1200})`;

  const handleDownloadPng = () => {
    try {
      setDownloading(true);
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 630;
      const ctx = canvas.getContext('2d');

      // Background
      const grad = ctx.createLinearGradient(0, 0, 1200, 630);
      grad.addColorStop(0, '#09090b');
      grad.addColorStop(1, '#18181b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1200, 630);

      // Subtle Top Accent Bar
      ctx.fillStyle = outcomeColor;
      ctx.fillRect(0, 0, 1200, 8);

      // Outer Card Border
      ctx.strokeStyle = '#27272a';
      ctx.lineWidth = 2;
      roundRectPath(ctx, 40, 40, 1120, 550, 24);
      ctx.stroke();

      // Brand Header
      ctx.fillStyle = '#a1a1aa';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('FLASH ARENA  |  VERIFIED DUEL RESULT', 80, 95);

      ctx.fillStyle = '#71717a';
      ctx.font = '18px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`ROOM ${match.roomCode}  •  ${formatMode(match.gameMode)}`, 1120, 95);
      ctx.textAlign = 'left';

      // Outcome Title
      ctx.fillStyle = outcomeColor;
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText(outcomeLabel, 80, 170);

      ctx.fillStyle = '#e4e4e7';
      ctx.font = 'bold 24px sans-serif';
      const probTitle = (match.problem?.title || match.problemTitle || 'Algorithmic Challenge').slice(0, 58);
      ctx.fillText(`${probTitle}  (${match.problem?.category || match.category || 'DSA'})`, 80, 215);

      // Matchup Boxes
      roundRectPath(ctx, 80, 250, 480, 175, 16);
      ctx.fillStyle = '#111114';
      ctx.fill();
      ctx.strokeStyle = didPrimaryWin ? '#059669' : '#27272a';
      ctx.stroke();

      ctx.fillStyle = '#71717a';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('CONTENDER', 105, 282);
      ctx.fillStyle = '#fafafa';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText((primaryPlayer.name || 'Player 1').slice(0, 22), 105, 322);
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '18px monospace';
      ctx.fillText(`Tests: ${primaryTests}   Time: ${solveTimeText}`, 105, 362);
      ctx.fillStyle = isPractice ? '#93c5fd' : outcomeColor;
      ctx.font = 'bold 20px monospace';
      ctx.fillText(eloLabel, 105, 398);

      // VS divider
      ctx.fillStyle = '#71717a';
      ctx.font = 'bold 26px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('VS', 600, 345);
      ctx.textAlign = 'left';

      // Opponent Box
      roundRectPath(ctx, 640, 250, 480, 175, 16);
      ctx.fillStyle = '#111114';
      ctx.fill();
      ctx.strokeStyle = '#27272a';
      ctx.stroke();

      ctx.fillStyle = '#71717a';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('OPPONENT', 665, 282);
      ctx.fillStyle = '#fafafa';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText((opponentPlayer.name || 'Opponent').slice(0, 22), 665, 322);
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '18px monospace';
      const oppTests = `${opponentPlayer.testCasesPassed || 0}/${opponentPlayer.totalTestCases || 0} AC`;
      const oppTime = formatSeconds(opponentPlayer.solveTimeSeconds);
      ctx.fillText(`Tests: ${oppTests}   Time: ${oppTime}`, 665, 362);
      ctx.fillStyle = '#a1a1aa';
      ctx.font = 'bold 18px monospace';
      ctx.fillText(match.isAiRival ? 'AI Sparring Rival' : `${opponentPlayer.newRating || 1200} ELO`, 665, 398);

      // Bottom Footer Strip (Streak & Personalized Challenge Link)
      roundRectPath(ctx, 80, 460, 1040, 90, 14);
      ctx.fillStyle = '#121216';
      ctx.fill();
      ctx.strokeStyle = '#27272a';
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 20px monospace';
      const streakText = !isPractice && streakCount > 0 ? `RANKED WIN STREAK: ${streakCount}` : `MODE: ${formatMode(match.gameMode)}`;
      ctx.fillText(streakText, 105, 500);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px monospace';
      ctx.fillText(`CHALLENGE ME: ${challengeUrl}`, 105, 530);

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `flash-arena-${match.roomCode}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyChallenge = () => {
    navigator.clipboard.writeText(challengeUrl);
    setCopiedChallenge(true);
    setTimeout(() => setCopiedChallenge(false), 2000);
  };

  const handleCopyReview = () => {
    navigator.clipboard.writeText(reviewUrl);
    setCopiedReview(true);
    setTimeout(() => setCopiedReview(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const verdict = isDraw ? 'drew' : didPrimaryWin ? 'won' : 'played';
    const text = `I ${verdict} a ${formatMode(match.gameMode)} duel on Flash Arena (${primaryTests}, ${solveTimeText}, ${eloLabel}). Review match: ${reviewUrl} | Challenge me directly: ${challengeUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-4">
      {/* Live Card Preview */}
      <div className="rounded-xl bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 border border-zinc-800 p-4 space-y-3 relative overflow-hidden">
        <div
          className="h-1 w-full absolute top-0 left-0"
          style={{ backgroundColor: outcomeColor }}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono text-zinc-400">
          <span>FLASH ARENA RESULT CARD · {match.roomCode}</span>
          <span>{formatMode(match.gameMode)} · {match.problem?.category || match.category || 'DSA'}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4" style={{ color: outcomeColor }} />
            <span className="text-base font-black tracking-tight" style={{ color: outcomeColor }}>
              {outcomeLabel}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!isPractice && streakCount > 0 && (
              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[10px] font-mono font-bold flex items-center gap-1">
                <Flame className="w-3 h-3" /> {streakCount}W Streak
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-[10px] font-mono font-bold text-zinc-200 flex items-center gap-1">
              {!isPractice && (eloDelta > 0 ? <TrendingUp className="w-3 h-3 text-emerald-400" /> : eloDelta < 0 ? <TrendingDown className="w-3 h-3 text-rose-400" /> : null)}
              {eloLabel}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
          <div className="p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800 space-y-1">
            <div className="text-[10px] text-zinc-500 uppercase">You / P1</div>
            <div className="font-bold text-zinc-100 truncate">{primaryPlayer.name || 'Contender'}</div>
            <div className="text-[11px] text-zinc-400">
              {primaryTests} · Solve: {solveTimeText}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800 space-y-1">
            <div className="text-[10px] text-zinc-500 uppercase">Opponent</div>
            <div className="font-bold text-zinc-100 truncate">{opponentPlayer.name || 'Opponent'}</div>
            <div className="text-[11px] text-zinc-400">
              {opponentPlayer.testCasesPassed || 0}/{opponentPlayer.totalTestCases || 0} AC · {formatSeconds(opponentPlayer.solveTimeSeconds)}
            </div>
          </div>
        </div>

        <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-zinc-400 border-t border-zinc-800/80">
          <span className="truncate">Challenge Link: <strong className="text-zinc-200">{challengeUrl}</strong></span>
        </div>
      </div>

      {/* Share & Download Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{downloading ? 'Generating...' : 'Download PNG Card'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyChallenge}
          className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copiedChallenge ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Swords className="w-3.5 h-3.5" />}
          <span>{copiedChallenge ? 'Copied Challenge Link' : 'Copy Challenge Link'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyReview}
          className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copiedReview ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedReview ? 'Copied Summary URL' : 'Copy Summary URL'}</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share Result</span>
        </button>
      </div>
    </div>
  );
}

export default MatchResultCard;
