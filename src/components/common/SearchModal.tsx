import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, X, ArrowRight, Sparkles, CheckCircle2, Lock, HelpCircle, Clock, CornerDownLeft } from 'lucide-react';
import { useTools } from '../../context/ToolsContext';
import { useAuth } from '../../context/AuthContext';
import { ToolItem } from '../../types';
import { IconRenderer } from './IconRenderer';
import { findToolsForProblem, POPULAR_PROBLEMS } from '../../utils/problemMatcher';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTool: (tool: ToolItem) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectTool
}) => {
  const { tools, disabledTools } = useTools();
  const { history } = useAuth();

  const activeTools = useMemo(() => {
    return tools.filter(t => !disabledTools.includes(t.id));
  }, [tools, disabledTools]);

  const recentTools = useMemo(() => {
    if (!history || history.length === 0) return [];
    const seen = new Set<string>();
    const list: ToolItem[] = [];
    for (const entry of history) {
      if (seen.has(entry.toolId)) continue;
      const matched = activeTools.find(t => t.id === entry.toolId);
      if (matched) {
        seen.add(entry.toolId);
        list.push(matched);
      }
      if (list.length >= 4) break;
    }
    return list;
  }, [history, activeTools]);

  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'problem' | 'keyword'>('problem');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setHighlightedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  // Keyword search matches
  const keywordFilteredTools = useMemo(() => {
    if (!query.trim()) return activeTools.filter(t => t.popular).slice(0, 10);
    const q = query.toLowerCase().trim();
    return activeTools.filter(t => {
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }).slice(0, 12);
  }, [query, activeTools]);

  // Problem solver matches
  const problemMatchedTools = useMemo(() => {
    if (!query.trim()) return [];
    return findToolsForProblem(query);
  }, [query]);

  const currentToolsList: ToolItem[] = useMemo(() => {
    if (activeTab === 'problem') {
      return problemMatchedTools.map(item => item.tool);
    }
    return keywordFilteredTools;
  }, [activeTab, problemMatchedTools, keywordFilteredTools]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, activeTab]);

  useEffect(() => {
    const activeEl = itemRefs.current[highlightedIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      setActiveTab(prev => (prev === 'problem' ? 'keyword' : 'problem'));
      return;
    }

    if (currentToolsList.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev + 1) % currentToolsList.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev - 1 + currentToolsList.length) % currentToolsList.length);
    } else if (e.key === 'Enter') {
      const target = currentToolsList[highlightedIndex];
      if (target) {
        e.preventDefault();
        onSelectTool(target);
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-10 sm:pt-16 px-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette and tool search"
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tab switcher */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-4 pt-3 bg-slate-50/60 dark:bg-slate-900/60">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('problem')}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === 'problem'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              Problem Solver (English &amp; Hi-English)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('keyword')}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === 'keyword'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              Direct Keyword Search
            </button>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-slate-400 font-medium pb-2">
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono">Tab</kbd>
            <span>switch mode</span>
          </span>
        </div>

        {/* Search Input */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 gap-2">
          {activeTab === 'problem' ? (
            <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          ) : (
            <Search className="w-5 h-5 text-slate-400 shrink-0" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              activeTab === 'problem'
                ? 'Describe your goal (e.g. merge pdf, compress photo, calculate emi, format json)...'
                : `Search ${activeTools.length} tools by name, category, or tag...`
            }
            aria-label="Search tools"
            className="w-full px-1 bg-transparent text-slate-800 dark:text-slate-100 text-sm focus:outline-none placeholder:text-slate-400 font-medium"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Recently Used Quick Jumps */}
        {!query && recentTools.length > 0 && (
          <div className="px-4 py-2.5 bg-indigo-50/40 dark:bg-indigo-950/20 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1 shrink-0">
              <Clock className="w-3 h-3 text-indigo-500" />
              Recent:
            </span>
            {recentTools.map((rt) => (
              <button
                key={`recent-cmd-${rt.id}`}
                type="button"
                onClick={() => {
                  onSelectTool(rt);
                  onClose();
                }}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-[11px] font-semibold text-slate-700 dark:text-slate-200 shrink-0 transition-colors"
              >
                {rt.name}
              </button>
            ))}
          </div>
        )}

        {/* Quick Problem Suggestions if Problem tab & query empty */}
        {activeTab === 'problem' && !query && (
          <div className="p-4 bg-slate-50/70 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-500" /> Click a common problem to solve:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_PROBLEMS.slice(0, 6).map((item, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setQuery(item.problem)}
                  className="px-2.5 py-1 text-xs rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-500 hover:text-indigo-600 font-medium transition-colors"
                >
                  {item.problem}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results List */}
        <div
          className="flex-1 overflow-y-auto p-3 divide-y divide-slate-100 dark:divide-slate-800/60"
          role="listbox"
          aria-label="Search results"
        >
          {activeTab === 'problem' ? (
            query.trim() ? (
              problemMatchedTools.length === 0 ? (
                <div className="p-8 text-center space-y-3 text-slate-400 text-xs">
                  <p>
                    No problem matches found for &quot;{query}&quot;. Switch to Direct Keyword Search to scan all {activeTools.length} utilities.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('keyword')}
                    className="px-4 py-1.5 rounded-full bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
                  >
                    Search All {activeTools.length} Tools
                  </button>
                </div>
              ) : (
                <div className="space-y-2 pt-1">
                  <div className="px-2 py-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center justify-between">
                    <span>Matched {problemMatchedTools.length} tools</span>
                    <span className="text-slate-400 font-normal">Ranked by relevance</span>
                  </div>
                  {problemMatchedTools.map(({ tool, reason, isHiEnglish }, idx) => {
                    const isHighlighted = idx === highlightedIndex;
                    return (
                      <button
                        key={tool.id}
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isHighlighted}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => {
                          onSelectTool(tool);
                          onClose();
                        }}
                        className={`w-full p-3 rounded-2xl border transition-all flex flex-col gap-2 text-left group ${
                          isHighlighted
                            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                            : 'border-slate-100 dark:border-slate-800 hover:border-indigo-500/80 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                              <IconRenderer iconName={tool.icon} className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900 dark:text-white text-xs group-hover:text-indigo-600 transition-colors">
                                  {tool.name}
                                </span>
                                {isHiEnglish && (
                                  <span className="px-1.5 py-0.2 bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-400 text-[10px] font-bold rounded">
                                    Hi-English
                                  </span>
                                )}
                                {tool.requiresAuth && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 text-[10px] font-bold rounded">
                                    <Lock className="w-2.5 h-2.5" /> Members
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400 capitalize">{tool.category}</span>
                            </div>
                          </div>
                          <ArrowRight className={`w-4 h-4 transition-all ${isHighlighted ? 'text-indigo-600 translate-x-0.5' : 'text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5'}`} />
                        </div>

                        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-[11px] text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span className="leading-snug">{reason}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                Type your goal or problem above to see which tools solve it.
              </div>
            )
          ) : (
            <div className="space-y-1">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>{query ? `Search Results (${keywordFilteredTools.length})` : 'Popular Utilities'}</span>
                {!query && (
                  <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="w-3 h-3" /> Popular
                  </span>
                )}
              </div>

              {keywordFilteredTools.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No matching tools found for &quot;{query}&quot;.
                </div>
              ) : (
                keywordFilteredTools.map((tool, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  return (
                    <button
                      key={tool.id}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={isHighlighted}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => {
                        onSelectTool(tool);
                        onClose();
                      }}
                      className={`w-full p-2.5 rounded-xl transition-colors flex items-center justify-between gap-3 text-left group ${
                        isHighlighted
                          ? 'bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                          <IconRenderer iconName={tool.icon} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`font-semibold text-xs transition-colors ${isHighlighted ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400'}`}>
                              {tool.name}
                            </span>
                            {tool.requiresAuth && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 rounded text-[10px] font-bold">
                                <Lock className="w-2.5 h-2.5" /> Members
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {tool.description}
                          </p>
                        </div>
                      </div>

                      <ArrowRight className={`w-4 h-4 transition-all shrink-0 ${isHighlighted ? 'text-indigo-600 translate-x-0.5' : 'text-slate-300 dark:text-slate-600 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5'}`} />
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Keyboard navigation footer hint */}
        <div className="hidden sm:flex items-center justify-between px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">↓</kbd>
              navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3" />
              open tool
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">Esc</kbd>
              close
            </span>
          </div>
          <span className="tabular-nums font-medium">{activeTools.length} tools indexed</span>
        </div>
      </div>
    </div>
  );
};
