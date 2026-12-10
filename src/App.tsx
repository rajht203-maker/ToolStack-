import React, { useState, useEffect, useCallback, useMemo, Suspense } from 'react';
import { BrowserRouter, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToolsProvider, useTools } from './context/ToolsContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './components/home/HomePage';
import { ToolView } from './components/tools/ToolView';
import { ToolWorkspaceErrorBoundary } from './components/tools/ToolWorkspaceErrorBoundary';
import { NotFoundPage } from './components/common/NotFoundPage';
import { SEOHead } from './components/seo/SEOHead';
import { SearchModal } from './components/common/SearchModal';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { CATEGORIES } from './data/toolsData';
import { getHomeSEOConfig, getCategorySEOConfig, getAdminSEOConfig, getPrivacyPolicySEOConfig } from './utils/seoConfig';
import { ToolItem } from './types';
import { recordToolClick } from './utils/toolAnalytics';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { Sparkles, Lock, X, ArrowLeft, LogIn } from 'lucide-react';
import { GuestLoginPrompt } from './components/common/GuestLoginPrompt';
import { CookieConsentBanner } from './components/common/CookieConsentBanner';

// Lazy-load secondary pages and heavy modals with automatic retry
const AdminPanel = lazyWithRetry(() => import('./components/admin/AdminPanel').then(m => ({ default: m.AdminPanel })));
const PrivacyPolicyPage = lazyWithRetry(() => import('./components/legal/PrivacyPolicyPage').then(m => ({ default: m.PrivacyPolicyPage })));
const AboutPage = lazyWithRetry(() => import('./components/pages/AboutPage').then(m => ({ default: m.AboutPage })));
const ContactPage = lazyWithRetry(() => import('./components/pages/ContactPage').then(m => ({ default: m.ContactPage })));
const TermsPage = lazyWithRetry(() => import('./components/pages/TermsPage').then(m => ({ default: m.TermsPage })));
const DisclaimerPage = lazyWithRetry(() => import('./components/pages/DisclaimerPage').then(m => ({ default: m.DisclaimerPage })));
const BlogListPage = lazyWithRetry(() => import('./components/blog/BlogListPage').then(m => ({ default: m.BlogListPage })));
const BlogPostPage = lazyWithRetry(() => import('./components/blog/BlogPostPage').then(m => ({ default: m.BlogPostPage })));
const PersonalDashboardModal = lazyWithRetry(() => import('./components/dashboard/PersonalDashboardModal').then(m => ({ default: m.PersonalDashboardModal })));
const UserProfileModal = lazyWithRetry(() => import('./components/user/UserProfileModal').then(m => ({ default: m.UserProfileModal })));
const FavoritesDrawer = lazyWithRetry(() => import('./components/common/FavoritesDrawer').then(m => ({ default: m.FavoritesDrawer })));
const AuthModal = lazyWithRetry(() => import('./components/common/AuthModal').then(m => ({ default: m.AuthModal })));
const KeyboardCheatSheetModal = lazyWithRetry(() => import('./components/common/KeyboardCheatSheetModal').then(m => ({ default: m.KeyboardCheatSheetModal })));
const CustomThemeModal = lazyWithRetry(() => import('./components/common/CustomThemeModal').then(m => ({ default: m.CustomThemeModal })));
const FloatingFeedbackButton = lazyWithRetry(() => import('./components/feedback/FloatingFeedbackButton').then(m => ({ default: m.FloatingFeedbackButton })));

const PageLoadingFallback = () => (
  <div className="max-w-5xl mx-auto px-4 py-12 space-y-5 animate-pulse" aria-busy="true" aria-label="Loading page">
    <div className="h-7 w-64 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
    <div className="h-4 w-96 max-w-full rounded-lg bg-slate-200/70 dark:bg-slate-800/80" />
    <div className="h-64 w-full rounded-2xl bg-white/80 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
  </div>
);

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isThemeModalOpen, closeThemeModal, openThemeModal } = useTheme();
  const { isAdmin, user, loading: authLoading } = useAuth();
  const { tools, categories, getToolBySlug: getToolBySlugDynamic } = useTools();
  const [memberOnlyFilter, setMemberOnlyFilter] = useState<boolean>(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [favoritesDrawerOpen, setFavoritesDrawerOpen] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [userProfileModalOpen, setUserProfileModalOpen] = useState<boolean>(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState<boolean>(false);
  const [dashboardOpen, setDashboardOpen] = useState<boolean>(false);
  const [showBanner, setShowBanner] = useState<boolean>(true);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('toolstack_theme_preference') === 'dark';
    }
    return false;
  });

  // Close mobile drawer when resizing up to tablet/desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Apply dark mode class to html element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('toolstack_theme_preference', next ? 'dark' : 'light');
      }
      return next;
    });
  };

  type RouteView =
    | { type: 'home'; selectedCategory: string | null; canonicalPath?: string }
    | { type: 'tool'; tool: ToolItem; canonicalPath: string }
    | { type: 'notFound'; slug: string; canonicalPath?: string }
    | { type: 'about'; canonicalPath?: string }
    | { type: 'contact'; canonicalPath?: string }
    | { type: 'terms'; canonicalPath?: string }
    | { type: 'disclaimer'; canonicalPath?: string }
    | { type: 'blogList'; canonicalPath?: string }
    | { type: 'blogPost'; slug: string; canonicalPath?: string }
    | { type: 'privacy'; canonicalPath?: string }
    | { type: 'admin'; canonicalPath?: string }
    | { type: 'adsTxt'; canonicalPath?: string };

  // Single source of truth: derive current view strictly from React Router location
  const routeView = useMemo<RouteView>(() => {
    const pathname = location.pathname;
    const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    const searchParams = new URLSearchParams(location.search);
    const hash = location.hash.replace(/^#\/?/, '');
    const pParam = searchParams.get('p');

    if (cleanPath === '/ads.txt' || searchParams.get('p') === 'ads.txt' || (cleanPath === '/' && hash === 'ads.txt')) {
      return { type: 'adsTxt' };
    }

    if (cleanPath === '/about' || searchParams.get('page') === 'about' || (cleanPath === '/' && hash === 'about')) {
      return { type: 'about', canonicalPath: '/about' };
    }

    if (cleanPath === '/contact' || searchParams.get('page') === 'contact' || (cleanPath === '/' && hash === 'contact')) {
      return { type: 'contact', canonicalPath: '/contact' };
    }

    if (cleanPath === '/terms' || searchParams.get('page') === 'terms' || (cleanPath === '/' && hash === 'terms')) {
      return { type: 'terms', canonicalPath: '/terms' };
    }

    if (cleanPath === '/disclaimer' || searchParams.get('page') === 'disclaimer' || (cleanPath === '/' && hash === 'disclaimer')) {
      return { type: 'disclaimer', canonicalPath: '/disclaimer' };
    }

    if (cleanPath.startsWith('/blog/') || searchParams.get('blog')) {
      const match = cleanPath.match(/\/blog\/([^/?#]+)/);
      const slug = match ? match[1] : searchParams.get('blog');
      if (slug) {
        return { type: 'blogPost', slug, canonicalPath: `/blog/${slug}` };
      }
    }

    if (cleanPath === '/blog' || searchParams.get('page') === 'blog' || (cleanPath === '/' && hash === 'blog')) {
      return { type: 'blogList', canonicalPath: '/blog' };
    }

    if (cleanPath === '/calculators') {
      return { type: 'home', selectedCategory: 'calculator' };
    }

    if (cleanPath === '/tools') {
      return { type: 'home', selectedCategory: null };
    }

    const catMatch = cleanPath.match(/\/category\/([^/?#]+)/) || (pParam && pParam.match(/category\/([^/?#]+)/));
    if (catMatch && catMatch[1]) {
      const catId = catMatch[1];
      if (categories.some(c => c.id === catId)) {
        return { type: 'home', selectedCategory: catId, canonicalPath: `/category/${catId}` };
      }
    }

    if (cleanPath.includes('/admin') || searchParams.get('admin') === 'true' || (pParam && pParam.includes('admin'))) {
      return { type: 'admin', canonicalPath: '/admin' };
    }

    if (
      cleanPath.includes('/privacy-policy') ||
      cleanPath === '/privacy' ||
      searchParams.get('page') === 'privacy-policy' ||
      searchParams.get('page') === 'privacy' ||
      (cleanPath === '/' && hash === 'privacy-policy') ||
      (pParam && pParam.includes('privacy-policy'))
    ) {
      return { type: 'privacy', canonicalPath: '/privacy-policy' };
    }

    const isDashboardPath =
      cleanPath.includes('/dashboard') ||
      cleanPath.includes('/my-hub');
    if (isDashboardPath) {
      return { type: 'home', selectedCategory: null };
    }

    let toolSlug = searchParams.get('tool') || '';
    if (!toolSlug && pParam) {
      const pMatch = pParam.match(/(?:tools|calculators)\/([^/?#]+)/);
      if (pMatch && pMatch[1]) {
        toolSlug = pMatch[1];
      }
    }
    if (!toolSlug) {
      const toolMatch = cleanPath.match(/(?:tools|calculators)\/([^/?#]+)/);
      if (toolMatch && toolMatch[1]) {
        toolSlug = toolMatch[1];
      }
    }
    if (!toolSlug) {
      const trimmed = cleanPath.replace(/^\/+|\/+$/g, '');
      if (trimmed && !trimmed.includes('/')) {
        toolSlug = trimmed;
      }
    }
    if (!toolSlug && cleanPath === '/' && hash && hash !== 'dashboard') {
      toolSlug = hash;
    }

    if (toolSlug) {
      const normalizedSlug = toolSlug === 'loan-emi' ? 'emi-calculator' : toolSlug;
      const found = getToolBySlugDynamic(normalizedSlug);
      if (found) {
        const canonicalPath = found.category === 'calculator'
          ? `/calculators/${found.slug}`
          : `/tools/${found.slug}`;
        return { type: 'tool', tool: found, canonicalPath };
      }
      return { type: 'notFound', slug: toolSlug };
    }

    return { type: 'home', selectedCategory: null };
  }, [location.pathname, location.search, location.hash, getToolBySlugDynamic, categories]);

  const activeTool = routeView.type === 'tool' ? routeView.tool : null;
  const notFoundSlug = routeView.type === 'notFound' ? routeView.slug : null;
  const selectedCategory = routeView.type === 'home' ? routeView.selectedCategory : null;
  const adminPanelOpen = routeView.type === 'admin';
  const privacyPolicyOpen = routeView.type === 'privacy';
  const aboutOpen = routeView.type === 'about';
  const contactOpen = routeView.type === 'contact';
  const termsOpen = routeView.type === 'terms';
  const disclaimerOpen = routeView.type === 'disclaimer';
  const blogListOpen = routeView.type === 'blogList';
  const activeBlogSlug = routeView.type === 'blogPost' ? routeView.slug : null;
  const isAdsTxt = routeView.type === 'adsTxt';

  // Open dashboard drawer when dashboard route/query is visited directly
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const hash = location.hash.replace(/^#\/?/, '');
    if (
      location.pathname.includes('/dashboard') ||
      location.pathname.includes('/my-hub') ||
      searchParams.get('tab') === 'dashboard' ||
      searchParams.get('page') === 'dashboard' ||
      hash === 'dashboard'
    ) {
      setDashboardOpen(true);
    }
  }, [location.pathname, location.search, location.hash]);

  // One-way canonical URL normalization (only normalizes aliases/casing/trailing slashes, never fights Back/Forward)
  useEffect(() => {
    if (routeView.canonicalPath && location.pathname !== routeView.canonicalPath) {
      navigate(routeView.canonicalPath, { replace: true });
    }
  }, [routeView.canonicalPath, location.pathname, navigate]);

  // Smooth scroll to top when switching pages/routes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  // Derive SEO metadata for the current view when not in an active tool (ToolView provides its own)
  const activeSEOConfig = useMemo(() => {
    if (privacyPolicyOpen) {
      return getPrivacyPolicySEOConfig();
    }
    if (adminPanelOpen) {
      return getAdminSEOConfig();
    }
    if (selectedCategory) {
      const cat = CATEGORIES.find(c => c.id === selectedCategory);
      if (cat) {
        return getCategorySEOConfig(cat);
      }
    }
    return getHomeSEOConfig();
  }, [adminPanelOpen, selectedCategory, privacyPolicyOpen]);

  const handleGoHome = useCallback(() => {
    setMemberOnlyFilter(false);
    setDashboardOpen(false);
    navigate('/');
  }, [navigate]);

  const handleOpenPrivacyPolicy = useCallback(() => {
    setDashboardOpen(false);
    navigate('/privacy-policy');
  }, [navigate]);

  const handleOpenAbout = useCallback(() => {
    setDashboardOpen(false);
    navigate('/about');
  }, [navigate]);

  const handleOpenContact = useCallback(() => {
    setDashboardOpen(false);
    navigate('/contact');
  }, [navigate]);

  const handleOpenTerms = useCallback(() => {
    setDashboardOpen(false);
    navigate('/terms');
  }, [navigate]);

  const handleOpenDisclaimer = useCallback(() => {
    setDashboardOpen(false);
    navigate('/disclaimer');
  }, [navigate]);

  const handleOpenBlog = useCallback(() => {
    setDashboardOpen(false);
    navigate('/blog');
  }, [navigate]);

  const handleOpenAdmin = useCallback(() => {
    setDashboardOpen(false);
    navigate('/admin');
  }, [navigate]);

  const handleSelectTool = useCallback((tool: ToolItem) => {
    recordToolClick(tool.id);
    setDashboardOpen(false);
    const canonicalPath = tool.category === 'calculator' ? `/calculators/${tool.slug}` : `/tools/${tool.slug}`;
    navigate(canonicalPath);
  }, [navigate]);

  const handleSelectCategory = useCallback((catId: string | null) => {
    setDashboardOpen(false);
    if (catId) {
      navigate(`/category/${catId}`);
    } else {
      navigate('/');
    }
  }, [navigate]);

  // Global Keyboard Shortcuts (Cmd+K or Ctrl+K for search, ? for cheat sheet, Esc to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      // Cmd+K or Ctrl+K for search modal
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(prev => !prev);
        return;
      }

      // ? or Shift+/ or Ctrl+/ for Cheat Sheet modal
      if (!isInput && (e.key === '?' || (e.shiftKey && e.key === '/'))) {
        e.preventDefault();
        setCheatSheetOpen(prev => !prev);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        e.preventDefault();
        setCheatSheetOpen(prev => !prev);
        return;
      }

      // Quick slash / for search (if not typing in input)
      if (!isInput && e.key === '/' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setSearchModalOpen(true);
        return;
      }

      // Alt+H -> Home
      if (e.altKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        handleGoHome();
        return;
      }

      // Alt+F -> Favorites
      if (e.altKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFavoritesDrawerOpen(prev => !prev);
        return;
      }

      // Alt+T -> Theme Toggle
      if (e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        toggleDarkMode();
        return;
      }

      // Alt+P -> Custom Tools Theme Designer
      if (e.altKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        openThemeModal();
        return;
      }

      // Alt+B -> Sidebar Toggle
      if (e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarOpen(prev => !prev);
        return;
      }

      // Escape key closes open modals and mobile drawer
      if (e.key === 'Escape') {
        setCheatSheetOpen(false);
        setSearchModalOpen(false);
        setFavoritesDrawerOpen(false);
        setAuthModalOpen(false);
        setUserProfileModalOpen(false);
        setDashboardOpen(false);
        setMobileSidebarOpen(false);
        closeThemeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleGoHome, openThemeModal, closeThemeModal]);

  if (isAdsTxt) {
    return (
      <pre className="m-0 p-4 font-mono text-sm text-black dark:text-white bg-white dark:bg-black whitespace-pre-wrap select-all">
        google.com, pub-9951412841260181, DIRECT, f08c47fec0942fa0
      </pre>
    );
  }

  return (
    <div className="min-h-screen flex flex-col toolstack-app-bg dark:bg-slate-950 text-[#0F172A] dark:text-slate-100 font-sans transition-colors">
        {/* Dynamic SEO & Structured Data Head (for Home, Category, Privacy Policy & Admin views only) */}
        {!activeTool &&
          !notFoundSlug &&
          !aboutOpen &&
          !contactOpen &&
          !termsOpen &&
          !disclaimerOpen &&
          !blogListOpen &&
          !activeBlogSlug && <SEOHead config={activeSEOConfig} />}

        {/* Top Announcement Banner (hidden on mobile to preserve above-the-fold viewport) */}
        {showBanner && (
          <div className="hidden sm:flex bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 text-white text-xs py-2 px-4 items-center justify-between shadow-xs">
            <div className="flex-1 flex items-center justify-center gap-2 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>
                <strong>ToolStack:</strong> Browser-first utilities for PDFs, images, code formatting, calculators, and network checks.
              </span>
            </div>
            <button
              onClick={() => setShowBanner(false)}
              className="p-1 text-white/80 hover:text-white rounded-md transition-colors"
              title="Dismiss announcement"
              aria-label="Dismiss announcement"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Navigation Bar */}
        <Navbar
          onOpenSearch={() => setSearchModalOpen(true)}
          onOpenFavorites={() => setFavoritesDrawerOpen(true)}
          onOpenAuth={() => setAuthModalOpen(true)}
          onOpenAdmin={handleOpenAdmin}
          onOpenDashboard={() => setDashboardOpen(true)}
          onOpenProfile={() => setUserProfileModalOpen(true)}
          onOpenHelp={() => setCheatSheetOpen(true)}
          onOpenBlog={handleOpenBlog}
          onOpenAbout={handleOpenAbout}
          onOpenContact={handleOpenContact}
          onSelectCategory={handleSelectCategory}
          onGoHome={handleGoHome}
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
          onToggleSidebar={() => {
            if (window.innerWidth < 768) {
              setMobileSidebarOpen(prev => !prev);
            } else {
              setSidebarOpen(prev => !prev);
            }
          }}
        />

        {/* Main Body with Sidebar Layout */}
        <div className="flex-1 flex w-full">
          <Sidebar
            isOpen={sidebarOpen}
            onToggle={() => setSidebarOpen(prev => !prev)}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            onGoHome={handleGoHome}
            onOpenSearch={() => setSearchModalOpen(true)}
            onOpenFavorites={() => setFavoritesDrawerOpen(true)}
            onOpenAuth={() => setAuthModalOpen(true)}
            onOpenDashboard={() => setDashboardOpen(true)}
            onOpenHelp={() => setCheatSheetOpen(true)}
            onSelectTool={handleSelectTool}
            darkMode={darkMode}
            onToggleDarkMode={toggleDarkMode}
            isMobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />

          <div className="flex-1 min-w-0 flex flex-col pb-20 md:pb-0">
            {/* Main Content Area */}
            <main className="flex-1 overflow-x-hidden">
              {notFoundSlug ? (
                <div key="not-found" className="w-full animate-in fade-in duration-200">
                  <NotFoundPage
                    requestedSlug={notFoundSlug}
                    onGoHome={handleGoHome}
                    onSelectTool={handleSelectTool}
                  />
                </div>
              ) : aboutOpen ? (
                <div key="about-page" className="w-full animate-in fade-in duration-200">
                  <ToolWorkspaceErrorBoundary contextLabel="About Page" resetKey="about" onBackHome={handleGoHome}>
                    <Suspense fallback={<PageLoadingFallback />}>
                      <AboutPage
                        onGoHome={handleGoHome}
                        onOpenContact={handleOpenContact}
                      />
                    </Suspense>
                  </ToolWorkspaceErrorBoundary>
                </div>
              ) : contactOpen ? (
                <div key="contact-page" className="w-full animate-in fade-in duration-200">
                  <ToolWorkspaceErrorBoundary contextLabel="Contact Page" resetKey="contact" onBackHome={handleGoHome}>
                    <Suspense fallback={<PageLoadingFallback />}>
                      <ContactPage
                        onGoHome={handleGoHome}
                      />
                    </Suspense>
                  </ToolWorkspaceErrorBoundary>
                </div>
              ) : termsOpen ? (
                <div key="terms-page" className="w-full animate-in fade-in duration-200">
                  <ToolWorkspaceErrorBoundary contextLabel="Terms Page" resetKey="terms" onBackHome={handleGoHome}>
                    <Suspense fallback={<PageLoadingFallback />}>
                      <TermsPage
                        onGoHome={handleGoHome}
                        onOpenContact={handleOpenContact}
                      />
                    </Suspense>
                  </ToolWorkspaceErrorBoundary>
                </div>
              ) : disclaimerOpen ? (
                <div key="disclaimer-page" className="w-full animate-in fade-in duration-200">
                  <ToolWorkspaceErrorBoundary contextLabel="Disclaimer Page" resetKey="disclaimer" onBackHome={handleGoHome}>
                    <Suspense fallback={<PageLoadingFallback />}>
                      <DisclaimerPage
                        onGoHome={handleGoHome}
                      />
                    </Suspense>
                  </ToolWorkspaceErrorBoundary>
                </div>
              ) : activeBlogSlug ? (
                <div key={`blog-${activeBlogSlug}`} className="w-full animate-in fade-in duration-200">
                  <ToolWorkspaceErrorBoundary contextLabel="Blog Article" resetKey={activeBlogSlug} onBackHome={handleGoHome}>
                    <Suspense fallback={<PageLoadingFallback />}>
                      <BlogPostPage
                        slug={activeBlogSlug}
                        onGoHome={handleGoHome}
                        onGoToBlogList={handleOpenBlog}
                        onSelectArticle={(slug) => navigate(`/blog/${slug}`)}
                        onSelectTool={handleSelectTool}
                      />
                    </Suspense>
                  </ToolWorkspaceErrorBoundary>
                </div>
              ) : blogListOpen ? (
                <div key="blog-list" className="w-full animate-in fade-in duration-200">
                  <ToolWorkspaceErrorBoundary contextLabel="Blog" resetKey="blog-list" onBackHome={handleGoHome}>
                    <Suspense fallback={<PageLoadingFallback />}>
                      <BlogListPage
                        onGoHome={handleGoHome}
                        onSelectArticle={(slug) => navigate(`/blog/${slug}`)}
                      />
                    </Suspense>
                  </ToolWorkspaceErrorBoundary>
                </div>
              ) : privacyPolicyOpen ? (
                <div
                  key="privacy-policy"
                  className="w-full animate-in fade-in duration-200"
                >
                  <ToolWorkspaceErrorBoundary contextLabel="Privacy Policy" resetKey="privacy" onBackHome={handleGoHome}>
                    <Suspense fallback={<PageLoadingFallback />}>
                      <PrivacyPolicyPage
                        onGoHome={handleGoHome}
                        onSelectCategory={handleSelectCategory}
                        onOpenContact={handleOpenContact}
                      />
                    </Suspense>
                  </ToolWorkspaceErrorBoundary>
                </div>
              ) : adminPanelOpen ? (
                authLoading ? (
                  <div className="w-full min-h-[60vh] flex flex-col items-center justify-center space-y-3">
                    <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs text-slate-500">Verifying administrator authorization...</p>
                  </div>
                ) : isAdmin ? (
                  <div
                    key="admin-panel"
                    className="w-full animate-admin-fade-in"
                  >
                    <ToolWorkspaceErrorBoundary contextLabel="Admin Panel" resetKey="admin" onBackHome={handleGoHome}>
                      <Suspense fallback={<PageLoadingFallback />}>
                        <AdminPanel
                          onClose={handleGoHome}
                          onSelectTool={handleSelectTool}
                        />
                      </Suspense>
                    </ToolWorkspaceErrorBoundary>
                  </div>
                ) : (
                  <div
                    key="admin-access-denied"
                    className="max-w-xl mx-auto my-16 px-6 py-10 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-3xl text-center space-y-5 shadow-2xl animate-in zoom-in-95 duration-200"
                  >
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-inner">
                      <Lock className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <span className="px-3 py-1 bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[10px] font-black uppercase rounded-full tracking-wider border border-rose-200 dark:border-rose-900">
                        Restricted Access
                      </span>
                      <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                        Administrator Access Only
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                        Normal users and visitors are not allowed to access or join the admin panel. Access to this management console is strictly restricted to verified site administrators.
                      </p>
                      {user && (
                        <div className="pt-2">
                          <span className="inline-block px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-medium">
                            Signed in as: <strong className="text-slate-900 dark:text-white">{user.email}</strong> (Standard Member)
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                      {!user && (
                        <button
                          onClick={() => setAuthModalOpen(true)}
                          className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 shadow-sm"
                        >
                          <LogIn className="w-4 h-4" />
                          <span>Sign In with Admin Account</span>
                        </button>
                      )}
                      <button
                        onClick={handleGoHome}
                        className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Return to Homepage</span>
                      </button>
                    </div>
                  </div>
                )
              ) : activeTool ? (
                <div
                  key={`tool-${activeTool.id}`}
                  className="w-full animate-tool-slide-in"
                >
                  <ToolView
                    tool={activeTool}
                    onBack={handleGoHome}
                    onSelectTool={handleSelectTool}
                    onSelectCategory={(catId) => handleSelectCategory(catId)}
                    onOpenAuth={() => setAuthModalOpen(true)}
                  />
                </div>
              ) : (
                <div
                  key={`home-${selectedCategory || 'all'}`}
                  className="w-full animate-home-slide-in"
                >
                  <HomePage
                    onSelectTool={handleSelectTool}
                    selectedCategory={selectedCategory}
                    onSelectCategory={handleSelectCategory}
                    onOpenSearch={() => setSearchModalOpen(true)}
                    memberOnlyFilter={memberOnlyFilter}
                    onToggleMemberFilter={() => setMemberOnlyFilter(prev => !prev)}
                  />
                </div>
              )}
            </main>

            {/* Footer */}
            <Footer
              onSelectCategory={handleSelectCategory}
              onOpenAdmin={handleOpenAdmin}
              onOpenHelp={() => setCheatSheetOpen(true)}
              onOpenPrivacyPolicy={handleOpenPrivacyPolicy}
              onOpenAbout={handleOpenAbout}
              onOpenContact={handleOpenContact}
              onOpenTerms={handleOpenTerms}
              onOpenDisclaimer={handleOpenDisclaimer}
              onOpenBlog={handleOpenBlog}
            />
          </div>
        </div>

        {/* Mobile Bottom Navigation Bar (Smartphones & mobile screens) */}
        <MobileBottomNav
          onGoHome={handleGoHome}
          onOpenSearch={() => setSearchModalOpen(true)}
          onOpenCategories={() => setMobileSidebarOpen(true)}
          onOpenFavorites={() => setFavoritesDrawerOpen(true)}
          onToggleMemberFilter={() => {
            if (activeTool || adminPanelOpen) {
              handleGoHome();
            }
            setMemberOnlyFilter(prev => !prev);
          }}
          isHomeActive={!activeTool && !adminPanelOpen && !selectedCategory}
          isMemberFilterActive={memberOnlyFilter}
        />

        {/* Global Modals & Drawers */}
        <SearchModal
          isOpen={searchModalOpen}
          onClose={() => setSearchModalOpen(false)}
          onSelectTool={handleSelectTool}
        />

        {favoritesDrawerOpen && (
          <Suspense fallback={null}>
            <FavoritesDrawer
              isOpen={favoritesDrawerOpen}
              onClose={() => setFavoritesDrawerOpen(false)}
              onSelectTool={handleSelectTool}
            />
          </Suspense>
        )}

        {authModalOpen && (
          <Suspense fallback={null}>
            <AuthModal
              isOpen={authModalOpen}
              onClose={() => setAuthModalOpen(false)}
            />
          </Suspense>
        )}

        {userProfileModalOpen && (
          <Suspense fallback={null}>
            <UserProfileModal
              isOpen={userProfileModalOpen}
              onClose={() => setUserProfileModalOpen(false)}
              onSelectTool={handleSelectTool}
              onOpenAdmin={handleOpenAdmin}
            />
          </Suspense>
        )}

        {/* Personal Dashboard Hub & Cloud Stack Modal */}
        {dashboardOpen && (
          <Suspense fallback={null}>
            <PersonalDashboardModal
              isOpen={dashboardOpen}
              onClose={() => setDashboardOpen(false)}
              onSelectTool={handleSelectTool}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          </Suspense>
        )}

        {/* Gentle Guest Login Cloud Sync Prompt */}
        <GuestLoginPrompt
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        {cheatSheetOpen && (
          <Suspense fallback={null}>
            <KeyboardCheatSheetModal
              isOpen={cheatSheetOpen}
              onClose={() => setCheatSheetOpen(false)}
              onOpenSearch={() => {
                setCheatSheetOpen(false);
                setSearchModalOpen(true);
              }}
              onToggleDarkMode={toggleDarkMode}
            />
          </Suspense>
        )}

        {/* Custom Tools Theme Designer Modal */}
        {isThemeModalOpen && (
          <Suspense fallback={null}>
            <CustomThemeModal
              isOpen={isThemeModalOpen}
              onClose={closeThemeModal}
            />
          </Suspense>
        )}

        {/* Floating Tool Feedback & Bug Report Button (Bottom-Right) */}
        <Suspense fallback={null}>
          <FloatingFeedbackButton currentTool={activeTool} />
        </Suspense>

        {/* Real-time Offline Connectivity Status */}
        <OfflineIndicator />

        {/* Cookie & Privacy Consent Banner */}
        <CookieConsentBanner onOpenPrivacyPolicy={handleOpenPrivacyPolicy} />
      </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <ToolsProvider>
            <AppContent />
          </ToolsProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
