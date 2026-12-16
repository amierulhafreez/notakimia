import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ExternalLink,
  Home,
  ChevronRight,
  Sparkles,
  Send,
  MessageCircle,
  Trophy,
  User,
  LogOut,
  KeyRound,
  ShieldCheck,
  ChevronDown,
  Compass,
  MessageSquareQuote,
} from 'lucide-react';
import { Chapter } from '../types/nota';
import { GoogleUser } from '../types/auth';
import { isAdminEmail } from '../utils/auth';

interface Props {
  currentView: 'dashboard' | 'reader';
  activeChapter?: Chapter;
  activeSubtopicTitle?: string;
  onGoHome: () => void;
  onOpenSearch: () => void;
  onOpenExamMode?: () => void;
  onOpenUserGuide?: () => void;
  onOpenFeedback?: () => void;
  currentUser: GoogleUser | null;
  onOpenLoginModal: () => void;
  onOpenAccessModal: () => void;
  onOpenAdminDashboard?: () => void;
  onSignOut: () => void;
}

export const TopBar: React.FC<Props> = ({
  currentView,
  activeChapter,
  activeSubtopicTitle,
  onGoHome,
  onOpenSearch,
  onOpenExamMode,
  onOpenUserGuide,
  onOpenFeedback,
  currentUser,
  onOpenLoginModal,
  onOpenAccessModal,
  onOpenAdminDashboard,
  onSignOut,
}) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isAdmin = !!(currentUser && isAdminEmail(currentUser.email));

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isReader = currentView === 'reader';

  return (
    <header className="sticky top-0 z-40 apple-glass border-b border-slate-200/80 transition-all overflow-x-clip">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Left: Brand & Navigation */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onGoHome}
            className="flex items-center gap-2 sm:gap-2.5 text-left group focus:outline-none shrink-0 cursor-pointer"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl overflow-hidden shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform shrink-0 border border-amber-400/40 bg-slate-900">
              <img
                src="/logo-notakimia.png"
                alt="Logo Nota Kimia SPM Cikgu Hafreez"
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-black text-slate-900 tracking-tight text-base sm:text-xl leading-none whitespace-nowrap">
                Nota Kimia
              </span>
              {!isReader && (
                <span className="hidden xl:inline text-xs font-bold text-slate-500 tracking-tight whitespace-nowrap">
                  by Cikgu Hafreez
                </span>
              )}
            </div>
          </button>

          {/* Compact Breadcrumb in Reader view */}
          {isReader && activeChapter && (
            <div className="hidden md:flex items-center gap-1.5 pl-2.5 border-l border-slate-200 text-xs text-slate-500 shrink-0">
              <button
                onClick={onGoHome}
                className="hover:text-slate-900 flex items-center gap-1 px-2 py-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                title="Kembali ke Dashboard"
              >
                <Home className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Dashboard</span>
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <span className="font-bold text-slate-700 whitespace-nowrap">
                {activeChapter.form} Bab {activeChapter.chapterNumber}
              </span>
            </div>
          )}
        </div>

        {/* Center: Global Search Bar */}
        <div className={`flex-1 min-w-[88px] mx-1 ${isReader ? 'max-w-[220px] xl:max-w-xs' : 'max-w-sm'}`}>
          <button
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-3 py-1.5 sm:py-2 text-xs text-slate-500 hover:text-slate-800 rounded-full liquid-glass-capsule hover:bg-white/90 transition-all group cursor-pointer"
            title="Cari topik, warna mendakan, formula, ion (⌘K)"
          >
            <div className="flex items-center gap-1.5 truncate">
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 group-hover:text-sky-600 transition-colors shrink-0" />
              <span className="truncate hidden sm:inline">Cari topik, ion, formula...</span>
              <span className="truncate sm:hidden">Cari...</span>
            </div>
            <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 bg-white/80 rounded-full border border-slate-200/80 shadow-2xs shrink-0 ml-1">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right: Ecosystem, Feedback & User Authentication */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Panduan Penggunaan Liquid Glass Pill */}
          {onOpenUserGuide && (
            <button
              type="button"
              onClick={onOpenUserGuide}
              className="liquid-glass-pill flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap"
              title="Panduan Navigasi & Penggunaan Web App"
            >
              <Compass className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span className={isReader ? 'hidden 2xl:inline' : 'hidden lg:inline'}>Panduan</span>
            </button>
          )}

          {/* Maklum Balas Liquid Glass Pill */}
          {onOpenFeedback && (
            <button
              type="button"
              onClick={onOpenFeedback}
              className="liquid-glass-pill flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap"
              title="Hantar Maklum Balas ke Google Sheet & Telegram Cikgu Hafreez"
            >
              <MessageSquareQuote className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className={isReader ? 'hidden 2xl:inline' : 'hidden md:inline'}>Maklum Balas</span>
            </button>
          )}

          {onOpenExamMode && (
            <button
              type="button"
              onClick={onOpenExamMode}
              className="liquid-glass-pill-amber flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-black cursor-pointer select-none whitespace-nowrap"
              title="Uji Kefahaman dalam Mod Peperiksaan (10 Soalan Rawak)"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-100 shrink-0" />
              <span className={isReader ? 'hidden xl:inline' : 'hidden sm:inline'}>Exam Mode</span>
            </button>
          )}

          <a
            href="https://simulasikimia.cikguhafreez.my/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full liquid-glass-pill-sky text-white text-xs font-bold transition-all whitespace-nowrap"
            title="Buka Portal Simulasi Kimia Maya"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse shrink-0" />
            <span className={isReader ? 'hidden xl:inline' : 'hidden lg:inline'}>Simulasi Kimia</span>
            <ExternalLink className="w-3 h-3 text-white/80 shrink-0" />
          </a>

          {/* Admin Dashboard Quick Button */}
          {isAdmin && onOpenAdminDashboard && (
            <button
              type="button"
              onClick={onOpenAdminDashboard}
              className="liquid-glass-pill-purple flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-black cursor-pointer whitespace-nowrap"
              title="Buka Panel Kawalan Pentadbir Cikgu Hafreez"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}

          {/* User Account / Google Sign In Section */}
          {currentUser ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="liquid-glass-pill flex items-center gap-2 p-1 sm:px-3 sm:py-1 rounded-full cursor-pointer"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover border border-white/80 shadow-2xs"
                />
                <div className="hidden md:flex flex-col text-left leading-tight">
                  <span className="text-xs font-bold text-slate-800 truncate max-w-[100px]">
                    {currentUser.name}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                    {isAdmin ? (
                      <span className="text-purple-600 font-black flex items-center gap-0.5">
                        👑 Admin
                      </span>
                    ) : currentUser.isPremium ? (
                      <span className="text-amber-600 font-extrabold flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                        VIP
                      </span>
                    ) : (
                      <span className="text-slate-500">Percuma</span>
                    )}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* User Dropdown Menu */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-50 space-y-2.5 animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-xs font-extrabold text-slate-900 truncate flex items-center justify-between">
                      <span>{currentUser.name}</span>
                      {isAdmin && (
                        <span className="text-[10px] font-black bg-purple-100 text-purple-700 px-1.5 py-0.2 rounded-md border border-purple-200">
                          👑 Pentadbir
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate font-mono">
                      {currentUser.email}
                    </div>
                    {currentUser.school && (
                      <div className="text-[10px] text-indigo-700 font-semibold truncate mt-1 flex items-center gap-1">
                        <span>🏫</span>
                        <span className="truncate">{currentUser.school}</span>
                        {currentUser.state && <span className="text-slate-400">({currentUser.state})</span>}
                      </div>
                    )}
                    <div className="mt-2 pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Status Akses:</span>
                      {isAdmin ? (
                        <span className="font-black text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full border border-purple-300">
                          👑 Pentadbir Penuh
                        </span>
                      ) : currentUser.isPremium ? (
                        <span className="font-extrabold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                          ⭐ Akses Penuh (VIP)
                        </span>
                      ) : (
                        <span className="font-bold text-slate-700 bg-slate-200 px-2 py-0.5 rounded-full">
                          Percuma (4 Bab)
                        </span>
                      )}
                    </div>
                  </div>

                  {isAdmin && onOpenAdminDashboard && (
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenAdminDashboard();
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 hover:opacity-95 text-white font-extrabold text-xs shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Buka Dashboard Pentadbir</span>
                    </button>
                  )}

                  {!currentUser.isPremium && !isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenAccessModal();
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold text-xs shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Tebus Kod Akses Khas</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full py-2 px-3 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-slate-400" />
                    <span>Log Keluar</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLoginModal}
              className="liquid-glass-pill flex items-center gap-2 px-3.5 py-1.5 rounded-full text-slate-800 text-xs font-extrabold cursor-pointer"
            >
              {/* Google G logo */}
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Log Masuk</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
