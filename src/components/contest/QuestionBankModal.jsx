import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  Check,
  Plus,
  Loader2,
  BookOpen,
  Shuffle,
  Trash2,
  ListChecks,
  FilePlus2
} from 'lucide-react';
import arenaApi from '../../api/arenaApi';

const DIFFICULTIES = ['ALL', 'EASY', 'MEDIUM', 'HARD'];

const CODING_CATEGORIES = [
  'ALL',
  'Arrays',
  'Greedy',
  'Strings',
  'Dynamic Programming',
  'Trees & Graphs',
  'Math',
  'Binary Search',
  'SQL'
];

const MCQ_CATEGORIES = [
  'ALL',
  'Aptitude',
  'Algorithms',
  'Data Structures',
  'Operating Systems',
  'DBMS',
  'Computer Networks',
  'Java',
  'Python',
  'C++',
  'SQL'
];

export function QuestionBankModal({
  isOpen,
  onClose,
  selectedIds = [],
  selectedMcqIds = [],
  customMcqs = [],
  onSave,
  stageTitle = 'Stage',
  stageType = 'SPEED_DSA_1V1'
}) {
  const isMcqStage = stageType === 'MCQ_QUIZ';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [currentSelected, setCurrentSelected] = useState(selectedIds || []);
  const [currentMcqSelected, setCurrentMcqSelected] = useState(selectedMcqIds || []);
  const [inlineMcqs, setInlineMcqs] = useState(customMcqs || []);
  const [activeTab, setActiveTab] = useState('BROWSE'); // 'BROWSE' | 'CUSTOM_MCQ'

  // Custom MCQ authoring form
  const [newQuestion, setNewQuestion] = useState('');
  const [newOptions, setNewOptions] = useState(['', '', '', '']);
  const [correctIdx, setCorrectIdx] = useState(0);
  const [newExplanation, setNewExplanation] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCurrentSelected(selectedIds || []);
      setCurrentMcqSelected(selectedMcqIds || []);
      setInlineMcqs(customMcqs || []);
      setActiveTab('BROWSE');
      setSelectedCategory('ALL');
      setSelectedDifficulty('ALL');
      setSearchQuery('');
      loadProblems({ query: '', diff: 'ALL', cat: 'ALL' });
    }
  }, [isOpen, stageType]);

  const loadProblems = async (overrides = {}) => {
    try {
      setLoading(true);
      const q = overrides.query !== undefined ? overrides.query : searchQuery;
      const diff = overrides.diff !== undefined ? overrides.diff : selectedDifficulty;
      const cat = overrides.cat !== undefined ? overrides.cat : selectedCategory;

      const params = {
        type: isMcqStage ? 'MCQ' : 'CODING'
      };
      if (q && q.trim()) params.q = q.trim();
      if (diff !== 'ALL') params.difficulty = diff;
      if (cat !== 'ALL') params.category = cat;

      const res = await arenaApi.searchQuestions(params);
      if (res && res.success) {
        setProblems(res.questions || res.problems || []);
      }
    } catch (err) {
      if (!isMcqStage) {
        try {
          const catRes = await arenaApi.getProblemCatalog();
          if (catRes && catRes.success) {
            setProblems(catRes.problems || []);
          }
        } catch (e) { }
      } else {
        setProblems([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleToggleItem = (id) => {
    if (isMcqStage) {
      if (currentMcqSelected.includes(id)) {
        setCurrentMcqSelected(currentMcqSelected.filter((item) => item !== id));
      } else {
        setCurrentMcqSelected([...currentMcqSelected, id]);
      }
    } else {
      if (currentSelected.includes(id)) {
        setCurrentSelected(currentSelected.filter((item) => item !== id));
      } else {
        setCurrentSelected([...currentSelected, id]);
      }
    }
  };

  const handleSelectRandom = (count = 3) => {
    if (problems.length === 0) return;
    const shuffled = [...problems].sort(() => 0.5 - Math.random());
    const picked = shuffled.slice(0, count).map((p) => p.id);
    if (isMcqStage) {
      setCurrentMcqSelected(Array.from(new Set([...currentMcqSelected, ...picked])));
    } else {
      setCurrentSelected(Array.from(new Set([...currentSelected, ...picked])));
    }
  };

  const handleAddCustomMcq = (e) => {
    e.preventDefault();
    setFormError('');
    if (!newQuestion.trim()) {
      setFormError('Question prompt is required.');
      return;
    }
    const cleanOpts = newOptions.map((o) => o.trim()).filter(Boolean);
    if (cleanOpts.length < 2) {
      setFormError('Please fill at least 2 answer options.');
      return;
    }
    if (!newOptions[correctIdx]?.trim()) {
      setFormError('The selected correct option cannot be empty.');
      return;
    }

    const paddedOpts = newOptions.map((o) => o.trim()).filter(Boolean);
    const chosenText = newOptions[correctIdx].trim();
    const mappedCorrectIdx = paddedOpts.findIndex((o) => o === chosenText);

    const created = {
      id: `inline_${Date.now()}`,
      question: newQuestion.trim(),
      options: paddedOpts,
      correctOptionIndex: mappedCorrectIdx >= 0 ? mappedCorrectIdx : 0,
      explanation: newExplanation.trim()
    };

    setInlineMcqs([...inlineMcqs, created]);
    setNewQuestion('');
    setNewOptions(['', '', '', '']);
    setCorrectIdx(0);
    setNewExplanation('');
  };

  const handleRemoveInlineMcq = (idx) => {
    setInlineMcqs(inlineMcqs.filter((_, i) => i !== idx));
  };

  const handleSaveAndClose = () => {
    if (onSave) {
      if (isMcqStage) {
        onSave({
          curatedMcqIds: currentMcqSelected,
          mcqQuestions: inlineMcqs
        });
      } else {
        onSave({
          curatedProblemIds: currentSelected
        });
      }
    }
    onClose();
  };

  if (!isOpen) return null;

  const difficultyColors = {
    EASY: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/60',
    MEDIUM: 'text-amber-400 bg-amber-950/40 border-amber-800/60',
    HARD: 'text-rose-400 bg-rose-950/40 border-rose-800/60'
  };

  const activeCategories = isMcqStage ? MCQ_CATEGORIES : CODING_CATEGORIES;
  const totalSelectedCount = isMcqStage
    ? currentMcqSelected.length + inlineMcqs.length
    : currentSelected.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-4xl max-h-[90vh] rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-300">
                {isMcqStage ? <ListChecks className="w-4 h-4 text-blue-400" /> : <BookOpen className="w-4 h-4 text-amber-400" />}
              </span>
              <h2 className="text-base font-bold text-zinc-100">
                {isMcqStage ? 'Select Quiz Questions' : 'Select Coding Problems'}
              </h2>
            </div>
            <p className="text-xs text-zinc-400">
              {isMcqStage
                ? `Choose Aptitude & CS multiple-choice questions or add your own for ${stageTitle}.`
                : `Choose coding challenges for ${stageTitle}.`}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs for MCQ Stages */}
        {isMcqStage && (
          <div className="px-4 pt-3 bg-zinc-950/60 border-b border-zinc-800 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('BROWSE')}
              className={`px-3 py-2 text-xs font-mono font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${activeTab === 'BROWSE'
                  ? 'border-blue-400 text-blue-300'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
                }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Question Bank MCQs ({currentMcqSelected.length} Selected)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('CUSTOM_MCQ')}
              className={`px-3 py-2 text-xs font-mono font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${activeTab === 'CUSTOM_MCQ'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
                }`}
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Custom Inline MCQs ({inlineMcqs.length})</span>
            </button>
          </div>
        )}

        {/* Tab 1: Question Bank Browse */}
        {activeTab === 'BROWSE' && (
          <>
            <div className="p-4 bg-zinc-950/50 border-b border-zinc-800 space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    placeholder={isMcqStage ? 'Search MCQs by topic or keyword (e.g. Deadlock, Binary Search, Time)...' : 'Search by title, topic, or keyword...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadProblems()}
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => loadProblems()}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Search
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectRandom(isMcqStage ? 5 : 3)}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Random {isMcqStage ? 5 : 3}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-mono text-zinc-500 mr-1">Tier:</span>
                    {DIFFICULTIES.map((diff) => (
                      <button
                        type="button"
                        key={diff}
                        onClick={() => {
                          setSelectedDifficulty(diff);
                          loadProblems({ diff });
                        }}
                        className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${selectedDifficulty === diff
                            ? 'bg-zinc-800 text-zinc-100 font-bold border border-zinc-700'
                            : 'text-zinc-500 hover:text-zinc-300'
                          }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>

                  <select
                    value={selectedCategory}
                    onChange={(e) => {
                      const cat = e.target.value;
                      setSelectedCategory(cat);
                      loadProblems({ cat });
                    }}
                    className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-[11px] font-mono text-zinc-300 focus:outline-none"
                  >
                    {activeCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === 'ALL' ? 'All Categories' : cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-xs font-mono text-zinc-400">
                  Selected: <strong className="text-amber-400">{totalSelectedCount}</strong> total
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {loading ? (
                <div className="py-20 text-center space-y-2">
                  <Loader2 className="w-6 h-6 text-zinc-500 animate-spin mx-auto" />
                  <p className="text-xs font-mono text-zinc-500">Querying question bank repository...</p>
                </div>
              ) : problems.length === 0 ? (
                <div className="py-20 text-center space-y-2">
                  <p className="text-xs font-mono text-zinc-500">No items found matching this search criteria.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedDifficulty('ALL');
                      setSelectedCategory('ALL');
                      loadProblems({ query: '', diff: 'ALL', cat: 'ALL' });
                    }}
                    className="text-xs font-mono text-zinc-400 hover:text-zinc-200 underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                problems.map((p) => {
                  const isSelected = isMcqStage
                    ? currentMcqSelected.includes(p.id)
                    : currentSelected.includes(p.id);
                  const diffClass = difficultyColors[p.difficulty?.toUpperCase()] || 'text-zinc-400 bg-zinc-800 border-zinc-700';

                  return (
                    <div
                      key={p.id}
                      onClick={() => handleToggleItem(p.id)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${isSelected
                          ? 'bg-zinc-800/80 border-amber-500/70 shadow-sm'
                          : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/40'
                        }`}
                    >
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border ${diffClass}`}>
                            {p.difficulty}
                          </span>
                          <span className="text-xs font-mono text-zinc-400">
                            {p.category || (isMcqStage ? 'MCQ' : 'DSA')}
                          </span>
                          {!isMcqStage && Array.isArray(p.tags) && p.tags
                            .filter((t) => !['dsa', 'algorithms', 'apps-benchmark', 'easy', 'medium', 'hard', 'dev'].includes(String(t).toLowerCase()))
                            .slice(0, 3)
                            .map((t) => (
                              <span key={t} className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-900 text-zinc-300 border border-zinc-800">
                                {t}
                              </span>
                            ))}
                          {!isMcqStage && p.testCasesCount > 0 && (
                            <span className="text-[11px] font-mono text-zinc-500">
                              ({p.testCasesCount} test cases)
                            </span>
                          )}
                          {isMcqStage && p.type && (
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-950/60 text-blue-300 border border-blue-800/50">
                              {p.type}
                            </span>
                          )}
                        </div>

                        <h4 className="text-xs font-bold text-zinc-100">
                          {p.title || p.statement}
                        </h4>
                        <p className="text-[11px] text-zinc-400 line-clamp-2">
                          {(p.statement || p.description || '').replace(/[#*`_]/g, '')}
                        </p>

                        {isMcqStage && Array.isArray(p.options) && p.options.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1.5">
                            {p.options.slice(0, 4).map((opt, idx) => (
                              <div
                                key={opt.id || idx}
                                className="px-2 py-1 rounded bg-zinc-950/70 border border-zinc-800/80 text-[10px] font-mono text-zinc-400 truncate"
                              >
                                <span className="text-zinc-500 font-bold mr-1">{opt.id || String.fromCharCode(65 + idx)}.</span>
                                {opt.text}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="shrink-0 pt-0.5">
                        <button
                          type="button"
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors ${isSelected
                              ? 'bg-amber-500 border-amber-400 text-zinc-950 font-bold'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                            }`}
                        >
                          {isSelected ? <Check className="w-4 h-4 stroke-[3]" /> : <Plus className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* Tab 2: Author Custom Inline MCQs */}
        {isMcqStage && activeTab === 'CUSTOM_MCQ' && (
          <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Author Form */}
            <form onSubmit={handleAddCustomMcq} className="space-y-3 p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 h-fit">
              <h3 className="text-xs font-mono font-bold uppercase text-amber-400">
                Create Custom MCQ Question
              </h3>

              {formError && (
                <div className="p-2 rounded bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-400 font-mono">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">Question Prompt</label>
                <textarea
                  rows={3}
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Enter your MCQ prompt here..."
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[11px] font-mono text-zinc-400">Options (Select Correct Answer)</label>
                {newOptions.map((optVal, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctMcqOpt"
                      checked={correctIdx === idx}
                      onChange={() => setCorrectIdx(idx)}
                      className="cursor-pointer accent-emerald-500"
                      title="Mark as correct option"
                    />
                    <span className="text-xs font-mono text-zinc-500 w-4">{String.fromCharCode(65 + idx)}.</span>
                    <input
                      type="text"
                      value={optVal}
                      onChange={(e) => {
                        const updated = [...newOptions];
                        updated[idx] = e.target.value;
                        setNewOptions(updated);
                      }}
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-mono text-zinc-400 mb-1">Explanation (Optional)</label>
                <input
                  type="text"
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  placeholder="Shown in post-quiz breakdown..."
                  className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom MCQ to Stage</span>
              </button>
            </form>

            {/* Added Inline MCQs List */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase text-zinc-400">
                Custom MCQs Added ({inlineMcqs.length})
              </h3>
              {inlineMcqs.length === 0 ? (
                <div className="p-8 rounded-xl bg-zinc-950/40 border border-zinc-800 text-center text-xs text-zinc-500 font-mono">
                  No custom inline MCQs added yet. Use the form on the left to add one.
                </div>
              ) : (
                inlineMcqs.map((q, idx) => (
                  <div key={q.id || idx} className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-bold text-zinc-100">
                        <span className="text-amber-400 font-mono mr-1.5">Q{idx + 1}.</span>
                        {q.question}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveInlineMcq(idx)}
                        className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-1">
                      {(q.options || []).map((opt, optIdx) => (
                        <div
                          key={optIdx}
                          className={`px-2 py-1 rounded text-[11px] font-mono ${optIdx === q.correctOptionIndex
                              ? 'bg-emerald-950/50 border border-emerald-700/60 text-emerald-300'
                              : 'bg-zinc-900 border border-zinc-800 text-zinc-400'
                            }`}
                        >
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 bg-zinc-950/80 border-t border-zinc-800 flex items-center justify-between">
          <div className="text-xs font-mono text-zinc-400">
            {totalSelectedCount === 0 ? (
              <span className="text-zinc-500">
                {isMcqStage
                  ? 'No MCQs selected (10 random MCQs will be auto-picked on stage launch)'
                  : 'No problems selected (random medium will be used by default)'}
              </span>
            ) : (
              <span>
                <strong className="text-amber-400">{totalSelectedCount}</strong> {isMcqStage ? 'MCQ(s)' : 'problem(s)'} locked for this stage
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAndClose}
              className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold transition-colors cursor-pointer"
            >
              Lock In Selection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
export default QuestionBankModal;
