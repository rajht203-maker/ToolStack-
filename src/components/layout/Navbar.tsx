import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  Wrench, 
  Search, 
  Heart, 
  Moon, 
  Sun, 
  User, 
  LogOut, 
  Shield, 
  Sparkles, 
  Layers, 
  ChevronDown,
  Menu,
  PanelLeft,
  HelpCircle,
  Palette,
  Eye,
  EyeOff
} from 'lucide-react';
import { maskName, maskEmail, isPrivacyModeEnabled, setPrivacyMode } from '../../utils/privacy';
import { CATEGORIES as DEFAULT_CATEGORIES, TOOLS_DATA as DEFAULT_TOOLS_DATA } from '../../data/toolsData';
import { useTools } from '../../context/ToolsContext';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { BrandLogo } from '../common/BrandLogo';

interface NavbarProps {
  onOpenSearch: () => void;
  onOpenFavorites: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onOpenDashboard?: () => void;
  onOpenProfile?: () => void;
  onOpenHelp?: () => void;
  onOpenBlog?: () => void;
  onOpenAbout?: () => void;
  onOpenContact?: () => void;
  onSelectCategory: (catId: string | null) => void;
  onGoHome: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  onOpenFavorites,
  onOpenAuth,
  onOpenAdmin,
  onOpenDashboard,
  onOpenProfile,
  onOpenHelp,
  onOpenBlog,
  onOpenAbout,
  onOpenContact,
  onSelectCategory,
  onGoHome,
  darkMode,
  onToggleDarkMode,
  onToggleSidebar
}) => {
  const { user, profile, isAdmin, signOutUser, favorites } = useAuth();
  const { openThemeModal, activeColors } = useTheme();
  const { tools, categories, disabledTools } = useTools();
  const activeTools = React.useMemo(() => {
    return tools.filter(t => !disabledTools.includes(t.id));
  }, [tools, disabledTools]);

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [categoriesDropdownOpen, setCategoriesDropdownOpen] = useState(false);
  const [privacyMasked, setPrivacyMasked] = useState<boolean>(isPrivacyModeEnabled);

  React.useEffect(() => {
    const handlePrivacyChange = () => {
      setPrivacyMasked(isPrivacyModeEnabled());
    };
    window.addEventListener('toolstack_privacy_change', handlePrivacyChange);
    return () => {
      window.removeEventListener('toolstack_privacy_change', handlePrivacyChange);
    };
  }, []);

  const togglePrivacy = () => {
    const next = !privacyMasked;
    setPrivacyMasked(next);
    setPrivacyMode(next);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/90 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo & Sidebar Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Toggle sidebar navigation"
              aria-label="Toggle sidebar"
            >
              <PanelLeft className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={onGoHome}
            className="flex items-center gap-2 group focus:outline-none min-h-[44px]"
          >
            <BrandLogo className="w-9 h-9 rounded-xl shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform border border-indigo-400/30" />
            <div className="text-left hidden xs:block">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-white">
                  Tool<span className="text-indigo-600 dark:text-indigo-400">Stack</span>
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium tracking-tight block tabular-nums">
                {activeTools.length} Web Utilities
              </span>
            </div>
          </button>

          {/* Main Desktop Header Navigation Menu (AdSense Compliance) */}
          <nav className="hidden xl:flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <button
              onClick={onGoHome}
              className="px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Home
            </button>
            <button
              onClick={() => onSelectCategory(null)}
              className="px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Tools
            </button>
            <button
              onClick={() => onSelectCategory('calculator')}
              className="px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Calculators
            </button>
            {onOpenBlog && (
              <button
                onClick={onOpenBlog}
                className="px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                Blog
              </button>
            )}
            {onOpenAbout && (
              <button
                onClick={onOpenAbout}
                className="px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                About
              </button>
            )}
            {onOpenContact && (
              <button
                onClick={onOpenContact}
                className="px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                Contact
              </button>
            )}
          </nav>

          {/* Category Dropdown Navigation */}
          <div className="relative hidden lg:block">
            <button
              onClick={() => setCategoriesDropdownOpen(!categoriesDropdownOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
            >
              <Layers className="w-4 h-4" />
              <span>Explore Categories</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {categoriesDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setCategoriesDropdownOpen(false)}
                />
                <div className="absolute left-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl p-2 z-40 grid grid-cols-1 gap-1">
                  <button
                    onClick={() => {
                      onSelectCategory(null);
                      setCategoriesDropdownOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between"
                  >
                    <span>All {activeTools.length}+ Tools</span>
                    <span className="text-indigo-600 font-bold">{activeTools.length}+</span>
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        onSelectCategory(cat.id);
                        setCategoriesDropdownOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700/60 text-xs text-slate-700 dark:text-slate-300 flex items-center justify-between"
                    >
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Center Search Bar Trigger */}
        <div className="flex-1 max-w-md mx-1 sm:mx-4 min-w-0">
          <button
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-3 sm:px-4 py-2 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-full text-xs text-slate-500 dark:text-slate-400 transition-colors shadow-2xs group"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Search className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors shrink-0" />
              <span className="font-medium truncate text-left">
                <span className="inline md:hidden">Search {activeTools.length}+ tools...</span>
                <span className="hidden md:inline">Search {activeTools.length}+ tools (PDF, JSON, Image...)...</span>
              </span>
            </div>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-full text-[10px] font-mono text-slate-400 shrink-0">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Favorites Button */}
          <button
            onClick={onOpenFavorites}
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center p-2 text-slate-600 dark:text-slate-300 hover:text-rose-500 dark:hover:text-rose-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Your Favorites & History"
            aria-label="Your Favorites and History"
          >
            <Heart className="w-5 h-5" />
            {favorites.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {favorites.length}
              </span>
            )}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Custom Tools Theme Customizer Button */}
          <button
            onClick={openThemeModal}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
            title={`Custom Tools Theme: ${activeColors.name}`}
            aria-label="Customize Tools Theme"
          >
            <Palette className="w-5 h-5" style={{ color: activeColors.textColor }} />
          </button>

          {/* Help & Keyboard Shortcuts Button (Desktop/Tablet with keyboard) */}
          {onOpenHelp && (
            <button
              id="navbar-help-button"
              onClick={onOpenHelp}
              className="hidden sm:flex min-w-[44px] min-h-[44px] items-center justify-center p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
              title="Keyboard Shortcuts Cheat Sheet (Press ?)"
              aria-label="Keyboard Shortcuts Cheat Sheet"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          )}

          {/* PWA Install Button */}
          <div className="hidden sm:block">
            <PWAInstallButton />
          </div>

          {/* My Dashboard Personal Hub Button */}
          {onOpenDashboard && (
            <button
              onClick={onOpenDashboard}
              className="hidden xs:flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/60 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer whitespace-nowrap"
              title="Open Personal Hub (My Stack & Cloud Sync)"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="hidden sm:inline">My Hub</span>
            </button>
          )}

          {/* Admin Panel Button (if admin) */}
          {isAdmin && (
            <button
              onClick={onOpenAdmin}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 rounded-xl text-xs font-semibold hover:bg-amber-500/20 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          )}

          {/* User Auth Profile / Login */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none"
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center overflow-hidden">
                  {user.photoURL && !privacyMasked ? (
                    <img src={user.photoURL} alt="Avatar" width="32" height="32" className="w-full h-full object-cover" />
                  ) : (
                    (user.displayName || user.email || 'U').charAt(0).toUpperCase()
                  )}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {profileDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setProfileDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl p-2 z-40 space-y-1">
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                      <div className="min-w-0 pr-2">
                        <div className="font-semibold text-xs text-slate-800 dark:text-slate-100 truncate">
                          {privacyMasked ? maskName(user.displayName) : (user.displayName || 'ToolStack User')}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono truncate">
                          {privacyMasked ? maskEmail(user.email) : user.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={togglePrivacy}
                        className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0"
                        title={privacyMasked ? "Reveal full email on screen" : "Mask email address"}
                      >
                        {privacyMasked ? <EyeOff className="w-3.5 h-3.5 text-indigo-500" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {onOpenDashboard && (
                      <button
                        onClick={() => {
                          onOpenDashboard();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-2"
                      >
                        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>My Dashboard &amp; Stack</span>
                      </button>
                    )}

                    {onOpenProfile && (
                      <button
                        onClick={() => {
                          onOpenProfile();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2"
                      >
                        <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>My Account & Profile</span>
                      </button>
                    )}

                    {isAdmin && (
                      <button
                        onClick={() => {
                          onOpenAdmin();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/40 text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-2"
                      >
                        <Shield className="w-4 h-4" />
                        <span>Admin Dashboard</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        onOpenFavorites();
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2"
                    >
                      <Heart className="w-4 h-4" />
                      <span>Favorites & History</span>
                    </button>

                    {onOpenHelp && (
                      <button
                        onClick={() => {
                          onOpenHelp();
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-300 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                          <span>Keyboard Shortcuts</span>
                        </div>
                        <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-400 border border-slate-200 dark:border-slate-700">?</kbd>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        signOutUser();
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="min-h-[44px] px-4 sm:px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-full shadow-md shadow-indigo-200 dark:shadow-none transition-all whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
