import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Timer, ArrowRight, ArrowLeft, Loader2, AlertCircle, CheckCircle2, Lock, ListChecks } from 'lucide-react';
import { arenaApi } from '../api/arenaApi';
import { useAuth } from '../context/AuthContext';

export function ContestQuizPage() {
  const { slug, stageId } = useParams();
  const { isAuthenticated, openAuthModal } = useAuth();

  const [meta, setMeta] = useState({ contestTitle: '', stageTitle: '' });
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(900);
  const [initialDuration, setInitialDuration] = useState(900);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    async function loadQuiz() {
      try {
        setLoading(true);
        setLoadError(null);
        const res = await arenaApi.getContestStageQuiz(slug, stageId);
        if (res.success && Array.isArray(res.questions) && res.questions.length > 0) {
          setMeta({
            contestTitle: res.contestTitle || 'Contest',
            stageTitle: res.stageTitle || 'MCQ Quiz Stage'
          });
          setQuestions(res.questions);
          const dur = res.durationSeconds || 900;
          setTimeLeft(dur);
          setInitialDuration(dur);
        } else {
          setLoadError('No MCQ questions are configured for this stage yet.');
        }
      } catch (err) {
        setLoadError(err.message || 'Failed to load stage quiz.');
      } finally {
        setLoading(false);
      }
    }

    loadQuiz();
  }, [slug, stageId, isAuthenticated]);

  useEffect(() => {
    if (loading || submitted || timeLeft <= 0 || questions.length === 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, submitted, timeLeft, questions.length]);

  const handleSelectOption = (questionId, optionId) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId
    }));
  };

  const handleSubmit = async () => {
    if (submitting || submitted) return;
    setSubmitting(true);
    const timeTaken = Math.max(0, initialDuration - timeLeft);

    try {
      const res = await arenaApi.submitContestStageQuiz(slug, stageId, {
        answers: selectedAnswers,
        timeTakenSeconds: timeTaken
      });
      if (res.success) {
        setResult({
          score: res.score,
          correctCount: res.correctCount,
          totalQuestions: res.totalQuestions || questions.length,
          timeTaken,
          breakdown: res.breakdown || []
        });
        setSubmitted(true);
      }
    } catch (err) {
      setLoadError(err.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-3">
        <Loader2 className="w-6 h-6 mx-auto text-zinc-400 animate-spin" />
        <p className="text-xs font-mono text-zinc-400">Loading Stage Quiz...</p>
      </div>
    );
  }

  if (loadError) {
    const isAuthError = !isAuthenticated || loadError.toLowerCase().includes('auth');
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-10 h-10 mx-auto rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-amber-400">
          {isAuthError ? <Lock className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
        </div>
        <div>
          <h2 className="text-sm font-bold text-zinc-100">
            {isAuthError ? 'Sign In Required' : 'Stage Quiz Unavailable'}
          </h2>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{loadError}</p>
        </div>
        <div className="pt-2 flex items-center justify-center gap-2">
          {isAuthError && (
            <button
              onClick={() =>
                openAuthModal({
                  mode: 'signin',
                  title: 'Sign In to Attempt Stage Quiz',
                  message: 'Sign in with your account to submit your answers.'
                })
              }
              className="px-4 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold cursor-pointer"
            >
              Sign In
            </button>
          )}
          <Link
            to={`/contest/${slug}`}
            className="px-3.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700"
          >
            Back to Contest
          </Link>
        </div>
      </div>
    );
  }

  if (submitted && result) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 space-y-6 animate-fade-in">
        <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase text-zinc-400">{meta.contestTitle}</span>
            <h1 className="text-2xl font-bold text-white mt-0.5">Stage Quiz Submitted</h1>
            <p className="text-xs text-zinc-400 mt-1">{meta.stageTitle}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="text-[10px] font-mono text-zinc-500 uppercase">Score</div>
              <div className="text-xl font-black text-amber-400">{result.score}%</div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="text-[10px] font-mono text-zinc-500 uppercase">Correct</div>
              <div className="text-xl font-black text-emerald-400">
                {result.correctCount}/{result.totalQuestions}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="text-[10px] font-mono text-zinc-500 uppercase">Time</div>
              <div className="text-xl font-black text-zinc-200">
                {Math.floor(result.timeTaken / 60)}m {result.timeTaken % 60}s
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Link
              to={`/contest/${slug}`}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-bold"
            >
              <span>View Live Standings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const currentQ = questions[currentIdx];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-zinc-900 border border-zinc-800">
        <div>
          <div className="text-[10px] font-mono text-amber-400 uppercase font-bold flex items-center gap-1.5">
            <ListChecks className="w-3.5 h-3.5" />
            <span>{meta.contestTitle}</span>
          </div>
          <h1 className="text-base font-bold text-white">{meta.stageTitle}</h1>
        </div>

        <div className={`px-3 py-1.5 rounded-lg border font-mono text-sm font-bold flex items-center gap-2 ${
          timeLeft < 60
            ? 'bg-rose-950/60 border-rose-500/40 text-rose-300'
            : 'bg-zinc-950 border-zinc-800 text-zinc-200'
        }`}>
          <Timer className="w-4 h-4 text-amber-400" />
          <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
        </div>
      </div>

      {/* Question Navigator Dots */}
      <div className="flex flex-wrap gap-1.5">
        {questions.map((q, idx) => {
          const answered = selectedAnswers[q.id] !== undefined;
          return (
            <button
              key={q.id}
              onClick={() => setCurrentIdx(idx)}
              className={`w-8 h-8 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                currentIdx === idx
                  ? 'bg-amber-500 border-amber-400 text-zinc-950'
                  : answered
                  ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {currentQ && (
        <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-5">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span>Question {currentIdx + 1} of {questions.length}</span>
            <span>{currentQ.category || 'MCQ'} · {currentQ.difficulty || 'MEDIUM'}</span>
          </div>

          <div className="space-y-2">
            {currentQ.title && currentQ.title !== currentQ.statement && (
              <h2 className="text-sm font-bold text-zinc-100">{currentQ.title}</h2>
            )}
            <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
              {currentQ.statement}
            </p>
          </div>

          <div className="space-y-2.5">
            {(currentQ.options || []).map((opt, idx) => {
              const optId = opt.id !== undefined ? opt.id : String(idx);
              const isSelected = selectedAnswers[currentQ.id] === optId;
              return (
                <button
                  key={optId}
                  onClick={() => handleSelectOption(currentQ.id, optId)}
                  className={`w-full p-3.5 rounded-xl border text-left text-xs flex items-center gap-3 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500 text-white font-semibold'
                      : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-lg border flex items-center justify-center font-mono text-[11px] shrink-0 ${
                    isSelected
                      ? 'bg-amber-500 border-amber-400 text-zinc-950 font-bold'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
            <button
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              disabled={currentIdx === 0}
              className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-bold cursor-pointer flex items-center gap-1.5"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Submit Quiz'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ContestQuizPage;
