import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { CATEGORIES as DEFAULT_CATEGORIES, TOOLS_DATA as DEFAULT_TOOLS_DATA, PLATFORM_STATS } from '../../data/toolsData';
import { useTools } from '../../context/ToolsContext';
import { ToolItem, CategoryInfo } from '../../types';
import { ToolCard } from '../tools/ToolCard';
import { MultiplexAd } from '../ads/MultiplexAd';
import { InFeedAd } from '../ads/InFeedAd';
import { IconRenderer } from '../common/IconRenderer';
import { ProblemSolverBar } from '../common/ProblemSolverBar';
import { BrandLogo } from '../common/BrandLogo';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { HOMEPAGE_FAQS } from '../../utils/seoConfig';
import { 
  getMostPopularTools, 
  recordToolClick, 
  resetToolClickCounts, 
  TOOL_CLICK_EVENT 
} from '../../utils/toolAnalytics';
import { 
  Search, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  Flame, 
  Layers, 
  ArrowRight,
  Lock,
  Cpu,
  CheckCircle,
  HelpCircle,
  Compass,
  Palette,
  RotateCcw,
  TrendingUp,
  FolderTree,
  ChevronRight,
  Tag,
  ArrowUpDown,
  Clock,
  Heart,
  SlidersHorizontal
} from 'lucide-react';

interface HomePageProps {
  onSelectTool: (tool: ToolItem) => void;
  selectedCategory: string | null;
  onSelectCategory: (catId: string | null) => void;
  onOpenSearch: () => void;
  memberOnlyFilter?: boolean;
  onToggleMemberFilter?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onSelectTool,
  selectedCategory,
  onSelectCategory,
  onOpenSearch,
  memberOnlyFilter: externalMemberOnlyFilter,
  onToggleMemberFilter: externalOnToggleMemberFilter
}) => {
  const { activeColors, openThemeModal, themeSettings } = useTheme();
  const { tools, categories, disabledTools } = useTools();
  const { favorites, history } = useAuth();

  const activeTools = useMemo(() => {
    return tools.filter(t => !disabledTools.includes(t.id));
  }, [tools, disabledTools]);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchMode, setSearchMode] = useState<'problem' | 'standard'>('problem');
  const [internalMemberOnlyFilter, setInternalMemberOnlyFilter] = useState(false);
  const [popularityLimit, setPopularityLimit] = useState<number>(8);
  const [clickEventCounter, setClickEventCounter] = useState<number>(0);
  const [resetConfirmToast, setResetConfirmToast] = useState<boolean>(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'popular' | 'name-asc' | 'name-desc' | 'category' | 'newest'>('popular');
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [visibleLimit, setVisibleLimit] = useState<number>(24);

  const POPULAR_TAGS = useMemo(() => [
    'pdf',
    'compress',
    'image',
    'calculator',
    'converter',
    'developer',
    'json',
    'security',
    'text',
    'qr',
    'finance',
    'seo'
  ], []);

  // Subscribe to live tool click events so popular ranking updates immediately
  useEffect(() => {
    const handleToolClickEvent = () => {
      setClickEventCounter((prev) => prev + 1);
    };
    window.addEventListener(TOOL_CLICK_EVENT, handleToolClickEvent);
    return () => window.removeEventListener(TOOL_CLICK_EVENT, handleToolClickEvent);
  }, []);

  const memberOnlyFilter = externalMemberOnlyFilter !== undefined ? externalMemberOnlyFilter : internalMemberOnlyFilter;
  const setMemberOnlyFilter = (val: boolean) => {
    if (externalOnToggleMemberFilter) {
      if (val !== memberOnlyFilter) {
        externalOnToggleMemberFilter();
      }
    } else {
      setInternalMemberOnlyFilter(val);
    }
  };

  useEffect(() => {
    setVisibleLimit(24);
  }, [selectedCategory, searchQuery, memberOnlyFilter, favoritesOnly, selectedTag, sortBy]);

  // Rank tools based strictly on click-frequency stored in localStorage
  const popularRankedTools = useMemo(() => {
    return getMostPopularTools(activeTools, popularityLimit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTools, popularityLimit, clickEventCounter]);

  const handleToolSelection = useCallback(
    (tool: ToolItem) => {
      recordToolClick(tool.id);
      onSelectTool(tool);
    },
    [onSelectTool]
  );

  const handleResetPopularity = () => {
    resetToolClickCounts();
    setResetConfirmToast(true);
    setTimeout(() => setResetConfirmToast(false), 2500);
  };

  // Filter tools with category, tags, member-only, favorites-only, search and sorting
  const filteredTools = useMemo(() => {
    const filtered = activeTools.filter((tool) => {
      if (memberOnlyFilter && !tool.requiresAuth) return false;
      if (favoritesOnly && !favorites.some(f => f.toolId === tool.id)) return false;
      if (selectedCategory && tool.category !== selectedCategory) return false;
      if (selectedTag && !tool.tags.some(t => t.toLowerCase() === selectedTag.toLowerCase())) return false;

      const q = searchQuery.toLowerCase().trim();
      if (q) {
        const matchesSearch =
          tool.name.toLowerCase().includes(q) ||
          tool.description.toLowerCase().includes(q) ||
          tool.tags.some(t => t.toLowerCase().includes(q));
        if (!matchesSearch) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'name-desc') {
        return b.name.localeCompare(a.name);
      }
      if (sortBy === 'category') {
        return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
      }
      if (sortBy === 'newest') {
        return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || a.name.localeCompare(b.name);
      }
      return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
    });
  }, [activeTools, selectedCategory, searchQuery, memberOnlyFilter, favoritesOnly, selectedTag, sortBy, favorites]);

  const visibleTools = useMemo(
    () => filteredTools.slice(0, visibleLimit),
    [filteredTools, visibleLimit]
  );

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section with Search */}
      <section className="relative overflow-hidden pt-10 sm:pt-14 pb-8 text-center px-4">
        {/* Soft blue & pink ambient glow on white-blue-pink surface */}
        <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[28rem] h-[28rem] bg-sky-400/20 dark:bg-sky-500/10 blur-3xl rounded-full pointer-events-none" />
        <div className="absolute top-1/2 left-2/3 -translate-x-1/2 -translate-y-1/2 w-[28rem] h-[28rem] bg-pink-400/20 dark:bg-pink-500/10 blur-3xl rounded-full pointer-events-none" />

        <div className="relative max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col items-center gap-3">
            <BrandLogo className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl shadow-xl shadow-indigo-500/20 border-2 border-indigo-400/30" />
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-widest shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Free Web Utilities • Browser-First Execution</span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-tight text-slate-900 dark:text-white text-balance">
            ToolStack – Free Online PDF, Image, Text &amp; Calculator Tools
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-slate-500 dark:text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed">
            Fast, browser-first web utilities. Merge PDFs, compress images, calculate loan EMIs, format JSON, generate QR codes, and convert files directly in your browser without file uploads.
          </p>

          {/* Quick Popular Tool Shortcuts (Internal Crawlable Links) */}
          <div className="pt-1 flex items-center justify-center gap-2 flex-wrap text-xs">
            <span className="text-slate-400 dark:text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
              Popular Tools:
            </span>
            {[
              { name: 'PDF Merge', slug: 'pdf-merge', category: 'pdf' },
              { name: 'Image Compressor', slug: 'image-compressor', category: 'image' },
              { name: 'Loan EMI', slug: 'emi-calculator', category: 'calculator' },
              { name: 'QR Code Generator', slug: 'qr-generator', category: 'image' },
              { name: 'JSON Formatter', slug: 'json-formatter', category: 'developer' },
              { name: 'Word Counter', slug: 'word-counter', category: 'text' }
            ].map((t) => {
              const href = t.category === 'calculator' ? `/calculators/${t.slug}` : `/tools/${t.slug}`;
              return (
                <a
                  key={t.slug}
                  href={href}
                  onClick={(e) => {
                    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                      e.preventDefault();
                      const found = activeTools.find(x => x.slug === t.slug || x.id === t.slug);
                      if (found) handleToolSelection(found);
                    }
                  }}
                  className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium transition-colors border border-slate-200/60 dark:border-slate-700/60"
                >
                  {t.name}
                </a>
              );
            })}
          </div>

          {/* Search Mode Switcher Tabs */}
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              onClick={() => setSearchMode('standard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                searchMode === 'standard'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Standard Tool Search</span>
            </button>
            <button
              onClick={() => setSearchMode('problem')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                searchMode === 'problem'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Problem Solver Search</span>
            </button>
          </div>

          {/* Dynamic Search Interface */}
          {searchMode === 'problem' ? (
            <div className="pt-2">
              <ProblemSolverBar onSelectTool={handleToolSelection} />
            </div>
          ) : (
            <div className="max-w-xl mx-auto pt-2">
              <div className="relative flex items-center">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && searchQuery) {
                      setSearchQuery('');
                    }
                  }}
                  placeholder={`Search ${activeTools.length} tools (PDF, Image, JSON, Calculators, Base64...)`}
                  aria-label="Filter tools on homepage"
                  className="w-full pl-12 pr-36 py-3.5 rounded-full bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear filter"
                    className="absolute right-24 px-2 py-1 text-xs font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="absolute right-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-xs font-bold shadow-md shadow-indigo-200 dark:shadow-none transition-all cursor-pointer"
                >
                  Search
                </button>
              </div>
            </div>
          )}

          {/* Value Badges & Theme Customizer Trigger */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-2 text-xs font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Browser-First Processing
            </span>
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Lock className="w-4 h-4 text-emerald-500" />
              No Stored Uploads
            </span>
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Zap className="w-4 h-4 text-amber-500" />
              Free Online Tools
            </span>
            {/* Custom Tools Theme Pill */}
            <button
              type="button"
              onClick={openThemeModal}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xs hover:border-slate-400 dark:hover:border-slate-500 transition-all text-slate-700 dark:text-slate-200 normal-case tracking-normal"
              title="Change tools theme color, density, and font"
            >
              <Palette className="w-3.5 h-3.5" style={{ color: activeColors.textColor }} />
              <span className="text-[11px] font-bold">Theme: {activeColors.name}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Most Popular Section (Ranks tools based on click-frequency tracked in local storage) */}
      {!searchQuery && !selectedCategory && !memberOnlyFilter && searchMode !== 'problem' && (
        <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-md shrink-0"
                style={{ backgroundColor: activeColors.primary }}
              >
                <Flame className="w-5 h-5 fill-current" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                    Most Popular Tools
                  </h2>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1"
                    style={{
                      backgroundColor: activeColors.lightBg,
                      color: activeColors.textColor,
                    }}
                  >
                    <TrendingUp className="w-3 h-3" />
                    Local Storage Ranked
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ranked live by your click frequency & local browser usage habits.
                </p>
              </div>
            </div>

            {/* Popularity Controls & Custom Theme Shortcut */}
            <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
              <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-slate-900 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setPopularityLimit(8)}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    popularityLimit === 8
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  Top 8
                </button>
                <button
                  type="button"
                  onClick={() => setPopularityLimit(16)}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    popularityLimit === 16
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  Top 16
                </button>
              </div>

              <button
                type="button"
                onClick={openThemeModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-2xs transition-colors"
                title="Customize tools theme"
              >
                <Palette className="w-3.5 h-3.5" style={{ color: activeColors.textColor }} />
                <span>Custom Theme</span>
              </button>

              <button
                type="button"
                onClick={handleResetPopularity}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
                title="Reset popularity stats in local storage"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>

          {/* Reset Confirmation Toast */}
          {resetConfirmToast && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-between animate-in fade-in duration-150">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Popularity click counts have been reset to baseline defaults!
              </span>
            </div>
          )}

          {/* Ranked Tool Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {popularRankedTools.map(({ tool, clicks, rank }) => (
              <ToolCard
                key={`popular-${tool.id}`}
                tool={tool}
                onSelect={handleToolSelection}
                popularityRank={rank}
                clickCount={clicks}
              />
            ))}
          </div>
        </section>
      )}

      {/* Category Pills Navigation */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              {memberOnlyFilter 
                ? 'Members-Exclusive Pro Suite' 
                : selectedCategory 
                  ? `${categories.find(c => c.id === selectedCategory)?.name || 'Category'} Tools` 
                  : 'Browse by Category'}
            </h2>
          </div>
          {(selectedCategory || memberOnlyFilter) && (
            <button
              onClick={() => {
                onSelectCategory(null);
                setMemberOnlyFilter(false);
              }}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold uppercase tracking-wider"
            >
              Show All Tools
            </button>
          )}
        </div>

        {/* Category Horizontal Filter Pills */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => {
              onSelectCategory(null);
              setMemberOnlyFilter(false);
            }}
            className={`min-h-[44px] sm:min-h-[36px] px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all tabular-nums ${
              selectedCategory === null && !memberOnlyFilter
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-500'
            }`}
          >
            All Tools ({activeTools.length})
          </button>
          <button
            onClick={() => setMemberOnlyFilter(!memberOnlyFilter)}
            className={`min-h-[44px] sm:min-h-[36px] px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all tabular-nums ${
              memberOnlyFilter
                ? 'bg-amber-600 text-white shadow-md shadow-amber-200 dark:shadow-none'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-400 dark:hover:border-amber-500'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-amber-500" />
            <span>Members Suite ({activeTools.filter(t => t.requiresAuth).length})</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                onSelectCategory(cat.id);
                setMemberOnlyFilter(false);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
                selectedCategory === cat.id && !memberOnlyFilter
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-500'
              }`}
            >
              <IconRenderer name={cat.icon} className="w-3.5 h-3.5" />
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Recently Used Tools Bar (if history exists) */}
        {history && history.length > 0 && (
          <div className="mt-4 p-3 bg-slate-100/70 dark:bg-slate-800/50 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center gap-3 overflow-x-auto scrollbar-none text-xs">
            <span className="font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 shrink-0 uppercase tracking-wider text-[10px]">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              Recent:
            </span>
            <div className="flex items-center gap-2">
              {history.slice(0, 4).map((h) => {
                const matchedTool = activeTools.find(t => t.id === h.toolId);
                return (
                  <button
                    key={h.id}
                    onClick={() => {
                      if (matchedTool) handleToolSelection(matchedTool);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-700 dark:text-slate-200 text-xs font-semibold shrink-0 transition-colors flex items-center gap-1 shadow-2xs"
                  >
                    <span>{h.toolName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tag Discovery Bar */}
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          <span className="font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1 shrink-0 uppercase tracking-wider text-[10px] pr-1">
            <Tag className="w-3 h-3 text-indigo-500" />
            Tags:
          </span>
          {POPULAR_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                selectedTag === tag
                  ? 'bg-indigo-600 text-white shadow-xs font-bold'
                  : 'bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-transparent'
              }`}
            >
              #{tag}
            </button>
          ))}
          {selectedTag && (
            <button
              onClick={() => setSelectedTag(null)}
              className="text-xs text-rose-500 hover:underline font-semibold ml-1 shrink-0"
            >
              Clear Tag
            </button>
          )}
        </div>

        {/* Filter & Sort Toolbar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFavoritesOnly(!favoritesOnly)}
              className={`min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                favoritesOnly
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-rose-300'
              }`}
              title="Show only bookmarked favorite tools"
            >
              <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-current' : 'text-rose-500'}`} />
              <span>Favorites Only</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${favoritesOnly ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800'}`}>
                {favorites.length}
              </span>
            </button>

            {(selectedTag || favoritesOnly || selectedCategory || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedTag(null);
                  setFavoritesOnly(false);
                  onSelectCategory(null);
                  setSearchQuery('');
                  setMemberOnlyFilter(false);
                }}
                className="min-h-[44px] sm:min-h-[36px] px-2 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 underline font-medium"
              >
                Reset all filters
              </button>
            )}
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort:</span>
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Sort tools by"
              className="min-h-[44px] sm:min-h-[36px] px-3 py-1 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="popular">Most Popular</option>
              <option value="name-asc">Name (A – Z)</option>
              <option value="name-desc">Name (Z – A)</option>
              <option value="category">Category</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        {/* Tools Grid */}
        <div className="mt-6">
          {filteredTools.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
              <Search className="w-8 h-8 mx-auto text-slate-400" />
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                No tools match &quot;{searchQuery}&quot;
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Try describing your problem in the Problem Solver or search for terms like &quot;compress&quot;, &quot;format&quot;, &quot;webhook&quot;, or &quot;loan&quot;.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  onSelectCategory(null);
                }}
                className="px-5 py-2 bg-indigo-600 text-white text-xs font-bold rounded-full shadow-md shadow-indigo-200 dark:shadow-none"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3.5 sm:gap-4">
                {visibleTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} onSelect={handleToolSelection} />
                ))}
              </div>

              {filteredTools.length > visibleTools.length && (
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((prev) => prev + 24)}
                    className="px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-200 dark:shadow-none transition-all cursor-pointer"
                  >
                    Load 24 More ({filteredTools.length - visibleTools.length} remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleLimit(filteredTools.length)}
                    className="px-5 py-2.5 rounded-full bg-white/85 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all cursor-pointer"
                  >
                    Show All ({filteredTools.length})
                  </button>
                </div>
              )}
            </>
          )}

          {/* Multiplex native recommendation ad unit (only when matching tools exist) */}
          {filteredTools.length > 0 && <MultiplexAd className="mt-8 mb-2" />}
        </div>
      </section>

      {/* Feature Highlights Banner: Privacy & Architecture */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="bg-slate-900 dark:bg-slate-900/90 rounded-3xl p-6 sm:p-12 text-white border border-slate-800 shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Architecture &amp; Data Handling</p>

            <h3 className="text-2xl sm:text-4xl font-black tracking-tighter leading-tight">
              Browser-First Processing for Your Files.
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
              Core PDF, image, formatting, hashing, and calculator utilities compute inside your web browser using PDF-Lib, HTML5 Canvas, and Web Crypto APIs—so your files remain on your device. Tools marked as AI or live network diagnostics (SSL, DNS, HTTP headers) perform on-demand requests via encrypted endpoints without archiving uploaded files.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>In-browser execution for file &amp; media tools</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Optional account sync for favorites &amp; history</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Clear disclosure for AI &amp; network lookups</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Instant local hardware execution</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Explainer Section: About ToolStack, Privacy & Usage */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
          <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-5">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Comprehensive Utility Suite
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              About ToolStack – Free Online PDF, Image, Text &amp; Calculator Tools
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              ToolStack is an all-in-one suite of web utilities built for professionals, students, creators, and everyday internet users. Designed with a browser-first architecture, ToolStack lets you merge PDFs, compress images, format JSON code, calculate loan EMIs, convert units, and generate cryptographic hashes without installation or forced watermarks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Browser-First &amp; Transparent
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Document and media conversions, code formatters, and calculators execute directly inside your browser using PDF-Lib, HTML5 Canvas, and Web Crypto APIs. When you explicitly use AI writing tools or live DNS/TLS/HTTP header diagnostics, only the query or hostname you enter is checked in real time.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {categories.length} Specialized Tool Categories
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Our catalog spans {categories.length} categories across {activeTools.length} utilities: PDF tools, Image utilities, Text &amp; Writing, Developer tools, Calculators, Unit Converters, Security helpers, SEO &amp; Webmaster diagnostics, Social Media creators, and AI Utilities.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Instant Execution in 3 Steps
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Using ToolStack is effortless: (1) Pick your desired utility from the top tools list or category directory, (2) Drag and drop your file or enter your data into the workspace, and (3) Click process to receive your output instantly. There are no wait times, queue delays, file size paywalls, or forced email signups.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Category Directory (Internal Linking & Natural Navigation) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center gap-2 pb-1">
          <FolderTree className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Explore All Tool Categories
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {categories.map((cat) => {
            const count = activeTools.filter(t => t.category === cat.id).length;
            return (
              <a
                key={cat.id}
                href={`/category/${cat.id}`}
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onSelectCategory(cat.id);
                  }
                }}
                className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all group flex flex-col justify-between min-h-[64px]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <IconRenderer name={cat.icon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium tabular-nums">
                      {count} utilities
                    </p>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Visible Frequently Asked Questions (Matches FAQPage JSON-LD Schema) */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Frequently Asked Questions About ToolStack
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HOMEPAGE_FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2 shadow-xs"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {faq.question}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
