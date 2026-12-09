import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { BrowserRouter, useNavigate, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToolsProvider, useTools } from './context/ToolsContext';
import { FloatingFeedbackButton } from './components/feedback/FloatingFeedbackButton';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './components/home/HomePage';
import { ToolView } from './components/tools/ToolView';
import { NotFoundPage } from './components/common/NotFoundPage';
import { SEOHead } from './components/seo/SEOHead';
import { SearchModal } from './components/common/SearchModal';
import { FavoritesDrawer } from './components/common/FavoritesDrawer';
import { AuthModal } from './components/common/AuthModal';
import { KeyboardCheatSheetModal } from './components/common/KeyboardCheatSheetModal';
import { CustomThemeModal } from './components/common/CustomThemeModal';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { AdminPanel } from './components/admin/AdminPanel';
import { UserProfileModal } from './components/user/UserProfileModal';
import { PrivacyPolicyPage } from './components/legal/PrivacyPolicyPage';
import { AboutPage } from './components/pages/AboutPage';
import { ContactPage } from './components/pages/ContactPage';
import { TermsPage } from './components/pages/TermsPage';
import { DisclaimerPage } from './components/pages/DisclaimerPage';
import { BlogListPage } from './components/blog/BlogListPage';
import { BlogPostPage } from './components/blog/BlogPostPage';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { getToolBySlug, TOOLS_DATA, CATEGORIES } from './data/toolsData';
import { getHomeSEOConfig, getCategorySEOConfig, getAdminSEOConfig, getPrivacyPolicySEOConfig } from './utils/seoConfig';
import { ToolItem } from './types';
import { recordToolClick } from './utils/toolAnalytics';
import { Sparkles, Shield, Lock, X, ArrowLeft, LogIn } from 'lucide-react';
import { PersonalDashboardModal } from './components/dashboard/PersonalDashboardModal';
import { GuestLoginPrompt } from './components/common/GuestLoginPrompt';

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isThemeModalOpen, closeThemeModal, openThemeModal } = useTheme();
  const { isAdmin, user, loading: authLoading } = useAuth();
  const { tools, categories, getToolBySlug: getToolBySlugDynamic, disabledTools } = useTools();
  const [activeTool, setActiveTool] = useState<ToolItem | null>(null);
  const [notFoundSlug, setNotFoundSlug] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [memberOnlyFilter, setMemberOnlyFilter] = useState<boolean>(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [favoritesDrawerOpen, setFavoritesDrawerOpen] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [userProfileModalOpen, setUserProfileModalOpen] = useState<boolean>(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState<boolean>(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState<boolean>(false);
  const [dashboardOpen, setDashboardOpen] = useState<boolean>(false);
  const [privacyPolicyOpen, setPrivacyPolicyOpen] = useState<boolean>(false);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  const [contactOpen, setContactOpen] = useState<boolean>(false);
  const [termsOpen, setTermsOpen] = useState<boolean>(false);
  const [disclaimerOpen, setDisclaimerOpen] = useState<boolean>(false);
  const [blogListOpen, setBlogListOpen] = useState<boolean>(false);
  const [activeBlogSlug, setActiveBlogSlug] = useState<string | null>(null);
  const [isAdsTxt, setIsAdsTxt] = useState<boolean>(false);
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
      const saved = localStorage.getItem('toolstack_dark_mode');
      if (saved !== null) return saved === 'true';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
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
    localStorage.setItem('toolstack_dark_mode', darkMode.toString());
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  // Helper to detect repository base path when hosted on GitHub Pages (e.g. /my-repo)
  const getBasePath = useCallback((): string => {
    if (typeof window === 'undefined') return '';
    const isGitHubPages = window.location.hostname.endsWith('github.io');
    if (isGitHubPages) {
      const segments = window.location.pathname.split('/').filter(Boolean);
      if (segments.length > 0) {
        const first = segments[0];
        if (first !== 'tools' && first !== 'calculators' && first !== 'admin') {
          return `/${first}`;
        }
      }
    }
    return '';
  }, []);

  // Route resolver: parses pathname, search params, direct tool slugs (e.g. /compress-pdf)
  const resolveRoute = useCallback(() => {
    const pathname = location.pathname;
    const searchParams = new URLSearchParams(location.search);
    const hash = window.location.hash.replace(/^#\/?/, '');

    // Check if redirected from GitHub Pages 404.html via ?p=...
    const pParam = searchParams.get('p');
    let toolSlug = searchParams.get('tool') || hash;

    if (!toolSlug && pParam) {
      const pMatch = pParam.match(/(?:tools|calculators)\/([^/?#]+)/);
      if (pMatch && pMatch[1]) {
        toolSlug = pMatch[1];
      }
    }

    if (!toolSlug) {
      // Check /tools/[slug] or /calculators/[slug] in pathname
      const toolMatch = pathname.match(/(?:tools|calculators)\/([^/?#]+)/);
      if (toolMatch && toolMatch[1]) {
        toolSlug = toolMatch[1];
      }
    }

    const resetAllViews = () => {
      setAboutOpen(false);
      setContactOpen(false);
      setTermsOpen(false);
      setDisclaimerOpen(false);
      setBlogListOpen(false);
      setActiveBlogSlug(null);
      setPrivacyPolicyOpen(false);
      setAdminPanelOpen(false);
      setDashboardOpen(false);
      setIsAdsTxt(false);
    };

    // Check compliance and informational pages
    if (pathname === '/about' || searchParams.get('page') === 'about' || hash === 'about') {
      resetAllViews();
      setAboutOpen(true);
      setActiveTool(null);
      setNotFoundSlug(null);
      setSelectedCategory(null);
      return;
    }

    if (pathname === '/contact' || searchParams.get('page') === 'contact' || hash === 'contact') {
      resetAllViews();
      setContactOpen(true);
      setActiveTool(null);
      setNotFoundSlug(null);
      setSelectedCategory(null);
      return;
    }

    if (pathname === '/terms' || searchParams.get('page') === 'terms' || hash === 'terms') {
      resetAllViews();
      setTermsOpen(true);
      setActiveTool(null);
      setNotFoundSlug(null);
      setSelectedCategory(null);
      return;
    }

    if (pathname === '/disclaimer' || searchParams.get('page') === 'disclaimer' || hash === 'disclaimer') {
      resetAllViews();
      setDisclaimerOpen(true);
      setActiveTool(null);
      setNotFoundSlug(null);
      setSelectedCategory(null);
      return;
    }

    // Check blog routes
    if (pathname.startsWith('/blog/') || searchParams.get('blog')) {
      const match = pathname.match(/\/blog\/([^/?#]+)/);
      const slug = match ? match[1] : searchParams.get('blog');
      if (slug) {
        resetAllViews();
        setActiveBlogSlug(slug);
        setActiveTool(null);
        setNotFoundSlug(null);
        setSelectedCategory(null);
        return;
      }
    }

    if (pathname === '/blog' || searchParams.get('page') === 'blog' || hash === 'blog') {
      resetAllViews();
      setBlogListOpen(true);
      setActiveTool(null);
      setNotFoundSlug(null);
      setSelectedCategory(null);
      return;
    }

    // Calculators hub shortcut
    if (pathname === '/calculators') {
      resetAllViews();
      setSelectedCategory('calculator');
      setActiveTool(null);
      setNotFoundSlug(null);
      return;
    }

    // Tools hub shortcut
    if (pathname === '/tools') {
      resetAllViews();
      setSelectedCategory(null);
      setActiveTool(null);
      setNotFoundSlug(null);
      return;
    }

    // Check category route: /category/[catId]
    const catMatch = pathname.match(/\/category\/([^/?#]+)/) || (pParam && pParam.match(/category\/([^/?#]+)/));
    if (catMatch && catMatch[1]) {
      const catId = catMatch[1];
      if (categories.some(c => c.id === catId)) {
        resetAllViews();
        setSelectedCategory(catId);
        setActiveTool(null);
        setNotFoundSlug(null);
        return;
      }
    }

    const isDashboardRoute = pathname.includes('/dashboard') || 
                             pathname.includes('/my-hub') || 
                             searchParams.get('tab') === 'dashboard' || 
                             searchParams.get('page') === 'dashboard' || 
                             hash === 'dashboard';
    if (isDashboardRoute) {
      resetAllViews();
      setDashboardOpen(true);
      setActiveTool(null);
      setNotFoundSlug(null);
      setSelectedCategory(null);
      return;
    }

    const isAdminRoute = pathname.includes('/admin') || 
                         searchParams.get('admin') === 'true' || 
                         (pParam && pParam.includes('admin'));
    if (isAdminRoute) {
      resetAllViews();
      setAdminPanelOpen(true);
      setActiveTool(null);
      setNotFoundSlug(null);
      setSelectedCategory(null);
      return;
    }

    const isPrivacyPolicy = pathname.includes('/privacy-policy') || 
                            pathname === '/privacy' ||
                            searchParams.get('page') === 'privacy-policy' || 
                            searchParams.get('page') === 'privacy' ||
                            hash === 'privacy-policy' ||
                            (pParam && pParam.includes('privacy-policy'));
    if (isPrivacyPolicy) {
      resetAllViews();
      setPrivacyPolicyOpen(true);
      setActiveTool(null);
      setNotFoundSlug(null);
      setSelectedCategory(null);
      return;
    }

    const isAdsTxtRoute = pathname.endsWith('/ads.txt') || 
                          pathname === '/ads.txt' ||
                          searchParams.get('p') === 'ads.txt' || 
                          hash === 'ads.txt';
    if (isAdsTxtRoute) {
      resetAllViews();
      setIsAdsTxt(true);
      setActiveTool(null);
      setNotFoundSlug(null);
      setSelectedCategory(null);
      return;
    }
    setIsAdsTxt(false);

    // Check direct real URL paths: e.g. /compress-pdf, /image-resizer, /pdf-merge
    if (!toolSlug) {
      const trimmed = pathname.replace(/^\/+|\/+$/g, '');
      if (trimmed && !trimmed.includes('/')) {
        toolSlug = trimmed;
      }
    }

    if (toolSlug) {
      const normalizedSlug = toolSlug === 'loan-emi' ? 'emi-calculator' : toolSlug;
      const found = getToolBySlugDynamic(normalizedSlug);
      if (found) {
        resetAllViews();
        setActiveTool(found);
        setNotFoundSlug(null);
        setSelectedCategory(null);
        return;
      } else {
        resetAllViews();
        setNotFoundSlug(toolSlug);
        setActiveTool(null);
        setSelectedCategory(null);
        return;
      }
    }

    // Default: home
    resetAllViews();
    setActiveTool(null);
    setNotFoundSlug(null);
    setSelectedCategory(null);
  }, [location.pathname, location.search, getToolBySlugDynamic, categories]);

  // Synchronize route whenever React Router location changes
  useEffect(() => {
    resolveRoute();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [resolveRoute]);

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

  // Sync active view with URL via React Router navigate
  useEffect(() => {
    if (activeTool) {
      const targetPath = activeTool.category === 'calculator'
        ? `/calculators/${activeTool.slug}`
        : `/tools/${activeTool.slug}`;
      if (location.pathname !== targetPath && location.pathname !== `/${activeTool.slug}`) {
        navigate(targetPath, { replace: true });
      }
    } else if (aboutOpen) {
      if (location.pathname !== '/about') {
        navigate('/about', { replace: true });
      }
    } else if (contactOpen) {
      if (location.pathname !== '/contact') {
        navigate('/contact', { replace: true });
      }
    } else if (termsOpen) {
      if (location.pathname !== '/terms') {
        navigate('/terms', { replace: true });
      }
    } else if (disclaimerOpen) {
      if (location.pathname !== '/disclaimer') {
        navigate('/disclaimer', { replace: true });
      }
    } else if (activeBlogSlug) {
      const blogPath = `/blog/${activeBlogSlug}`;
      if (location.pathname !== blogPath) {
        navigate(blogPath, { replace: true });
      }
    } else if (blogListOpen) {
      if (location.pathname !== '/blog') {
        navigate('/blog', { replace: true });
      }
    } else if (privacyPolicyOpen) {
      if (location.pathname !== '/privacy-policy') {
        navigate('/privacy-policy', { replace: true });
      }
    } else if (adminPanelOpen) {
      if (location.pathname !== '/admin') {
        navigate('/admin', { replace: true });
      }
    } else if (selectedCategory) {
      const catPath = `/category/${selectedCategory}`;
      if (location.pathname !== catPath) {
        navigate(catPath, { replace: true });
      }
    }
  }, [
    activeTool, 
    aboutOpen, 
    contactOpen, 
    termsOpen, 
    disclaimerOpen, 
    activeBlogSlug, 
    blogListOpen, 
    adminPanelOpen, 
    selectedCategory, 
    notFoundSlug, 
    privacyPolicyOpen, 
    location.pathname, 
    navigate
  ]);

  const handleGoHome = useCallback(() => {
    setActiveTool(null);
    setSelectedCategory(null);
    setNotFoundSlug(null);
    setMemberOnlyFilter(false);
    setAdminPanelOpen(false);
    setPrivacyPolicyOpen(false);
    setAboutOpen(false);
    setContactOpen(false);
    setTermsOpen(false);
    setDisclaimerOpen(false);
    setBlogListOpen(false);
    setActiveBlogSlug(null);
    navigate('/');
  }, [navigate]);

  const handleOpenPrivacyPolicy = useCallback(() => {
    setPrivacyPolicyOpen(true);
    setAboutOpen(false);
    setContactOpen(false);
    setTermsOpen(false);
    setDisclaimerOpen(false);
    setBlogListOpen(false);
    setActiveBlogSlug(null);
    setActiveTool(null);
    setSelectedCategory(null);
    setNotFoundSlug(null);
    setAdminPanelOpen(false);
    navigate('/privacy-policy');
  }, [navigate]);

  const handleOpenAbout = useCallback(() => {
    setAboutOpen(true);
    setPrivacyPolicyOpen(false);
    setContactOpen(false);
    setTermsOpen(false);
    setDisclaimerOpen(false);
    setBlogListOpen(false);
    setActiveBlogSlug(null);
    setActiveTool(null);
    setSelectedCategory(null);
    setNotFoundSlug(null);
    setAdminPanelOpen(false);
    navigate('/about');
  }, [navigate]);

  const handleOpenContact = useCallback(() => {
    setContactOpen(true);
    setAboutOpen(false);
    setPrivacyPolicyOpen(false);
    setTermsOpen(false);
    setDisclaimerOpen(false);
    setBlogListOpen(false);
    setActiveBlogSlug(null);
    setActiveTool(null);
    setSelectedCategory(null);
    setNotFoundSlug(null);
    setAdminPanelOpen(false);
    navigate('/contact');
  }, [navigate]);

  const handleOpenTerms = useCallback(() => {
    setTermsOpen(true);
    setAboutOpen(false);
    setContactOpen(false);
    setPrivacyPolicyOpen(false);
    setDisclaimerOpen(false);
    setBlogListOpen(false);
    setActiveBlogSlug(null);
    setActiveTool(null);
    setSelectedCategory(null);
    setNotFoundSlug(null);
    setAdminPanelOpen(false);
    navigate('/terms');
  }, [navigate]);

  const handleOpenDisclaimer = useCallback(() => {
    setDisclaimerOpen(true);
    setAboutOpen(false);
    setContactOpen(false);
    setPrivacyPolicyOpen(false);
    setTermsOpen(false);
    setBlogListOpen(false);
    setActiveBlogSlug(null);
    setActiveTool(null);
    setSelectedCategory(null);
    setNotFoundSlug(null);
    setAdminPanelOpen(false);
    navigate('/disclaimer');
  }, [navigate]);

  const handleOpenBlog = useCallback(() => {
    setBlogListOpen(true);
    setActiveBlogSlug(null);
    setAboutOpen(false);
    setContactOpen(false);
    setPrivacyPolicyOpen(false);
    setTermsOpen(false);
    setDisclaimerOpen(false);
    setActiveTool(null);
    setSelectedCategory(null);
    setNotFoundSlug(null);
    setAdminPanelOpen(false);
    navigate('/blog');
  }, [navigate]);

  const handleOpenAdmin = useCallback(() => {
    setAdminPanelOpen(true);
    setActiveTool(null);
    setSelectedCategory(null);
    setNotFoundSlug(null);
    setPrivacyPolicyOpen(false);
    navigate('/admin');
  }, [navigate]);

  const handleSelectTool = useCallback((tool: ToolItem) => {
    recordToolClick(tool.id);
    setActiveTool(tool);
    setNotFoundSlug(null);
    setAdminPanelOpen(false);
    setPrivacyPolicyOpen(false);
    navigate(`/${tool.slug}`);
  }, [navigate]);

  const handleSelectCategory = useCallback((catId: string | null) => {
    setSelectedCategory(catId);
    setActiveTool(null);
    setNotFoundSlug(null);
    setAdminPanelOpen(false);
    setPrivacyPolicyOpen(false);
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

      // Escape key closes open modals
      if (e.key === 'Escape') {
        setCheatSheetOpen(false);
        setSearchModalOpen(false);
        setFavoritesDrawerOpen(false);
        setAuthModalOpen(false);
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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100 font-sans transition-colors">
        {/* Dynamic SEO & Structured Data Head (for Home, Category & Admin views) */}
        {!activeTool && !notFoundSlug && <SEOHead config={activeSEOConfig} />}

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
          onOpenAdmin={() => setAdminPanelOpen(true)}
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
                  <AboutPage
                    onGoHome={handleGoHome}
                    onOpenContact={handleOpenContact}
                  />
                </div>
              ) : contactOpen ? (
                <div key="contact-page" className="w-full animate-in fade-in duration-200">
                  <ContactPage
                    onGoHome={handleGoHome}
                  />
                </div>
              ) : termsOpen ? (
                <div key="terms-page" className="w-full animate-in fade-in duration-200">
                  <TermsPage
                    onGoHome={handleGoHome}
                    onOpenContact={handleOpenContact}
                  />
                </div>
              ) : disclaimerOpen ? (
                <div key="disclaimer-page" className="w-full animate-in fade-in duration-200">
                  <DisclaimerPage
                    onGoHome={handleGoHome}
                  />
                </div>
              ) : activeBlogSlug ? (
                <div key={`blog-${activeBlogSlug}`} className="w-full animate-in fade-in duration-200">
                  <BlogPostPage
                    slug={activeBlogSlug}
                    onGoHome={handleGoHome}
                    onGoToBlogList={handleOpenBlog}
                    onSelectArticle={(slug) => navigate(`/blog/${slug}`)}
                    onSelectTool={handleSelectTool}
                  />
                </div>
              ) : blogListOpen ? (
                <div key="blog-list" className="w-full animate-in fade-in duration-200">
                  <BlogListPage
                    onGoHome={handleGoHome}
                    onSelectArticle={(slug) => navigate(`/blog/${slug}`)}
                  />
                </div>
              ) : privacyPolicyOpen ? (
                <div
                  key="privacy-policy"
                  className="w-full animate-in fade-in duration-200"
                >
                  <PrivacyPolicyPage
                    onGoHome={handleGoHome}
                    onSelectCategory={handleSelectCategory}
                    onOpenContact={handleOpenContact}
                  />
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
                    <AdminPanel
                      onClose={handleGoHome}
                      onSelectTool={handleSelectTool}
                    />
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
              onOpenAdmin={() => setAdminPanelOpen(true)}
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

        <FavoritesDrawer
          isOpen={favoritesDrawerOpen}
          onClose={() => setFavoritesDrawerOpen(false)}
          onSelectTool={handleSelectTool}
        />

        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
        />

        <UserProfileModal
          isOpen={userProfileModalOpen}
          onClose={() => setUserProfileModalOpen(false)}
          onSelectTool={handleSelectTool}
          onOpenAdmin={() => setAdminPanelOpen(true)}
        />

        {/* Personal Dashboard Hub & Cloud Stack Modal */}
        <PersonalDashboardModal
          isOpen={dashboardOpen}
          onClose={() => setDashboardOpen(false)}
          onSelectTool={handleSelectTool}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        {/* Gentle Guest Login Cloud Sync Prompt */}
        <GuestLoginPrompt
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <KeyboardCheatSheetModal
          isOpen={cheatSheetOpen}
          onClose={() => setCheatSheetOpen(false)}
          onOpenSearch={() => {
            setCheatSheetOpen(false);
            setSearchModalOpen(true);
          }}
          onToggleDarkMode={toggleDarkMode}
        />

        {/* Custom Tools Theme Designer Modal */}
        <CustomThemeModal
          isOpen={isThemeModalOpen}
          onClose={closeThemeModal}
        />

        {/* Floating Tool Feedback & Bug Report Button (Bottom-Right) */}
        <FloatingFeedbackButton currentTool={activeTool} />

        {/* Real-time Offline Connectivity Status */}
        <OfflineIndicator />
      </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <ThemeProvider>
            <ToolsProvider>
              <AppContent />
            </ToolsProvider>
          </ThemeProvider>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  );
}
