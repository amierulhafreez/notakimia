import React, { useState, useEffect } from 'react';
import {
  X,
  MessageSquareQuote,
  Star,
  Send,
  CheckCircle2,
  Sparkles,
  School,
  User,
  GraduationCap,
  BookOpen,
  AlertCircle,
  Mail,
} from 'lucide-react';
import { GoogleUser } from '../../types/auth';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: GoogleUser | null;
}

type UserRole = 'pelajar' | 'guru';

const FEEDBACK_CATEGORIES = [
  'Cadangan Penambahbaikan',
  'Laporan Ralat / Masalah Teknikal',
  'Nota & Soalan SPM KSSM',
  'Pujian & Penghargaan',
];

const CHAPTER_OPTIONS = [
  'Umum (Keseluruhan Web App)',
  'Tingkatan 4 — Bab 1 hingga Bab 4',
  'Tingkatan 4 — Bab 5 hingga Bab 8',
  'Tingkatan 5 — Bab 1 hingga Bab 5',
  'Mod Peperiksaan SPM (Exam Mode)',
  'Ranking & Lencana Pencapaian',
];

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  const [nama, setNama] = useState('');
  const [role, setRole] = useState<UserRole>('pelajar');
  const [tingkatan, setTingkatan] = useState<'4' | '5'>('5');
  const [sekolah, setSekolah] = useState('');
  const [kategori, setKategori] = useState(FEEDBACK_CATEGORIES[0]);
  const [topik, setTopik] = useState(CHAPTER_OPTIONS[0]);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [mesej, setMesej] = useState('');
  const [hubungan, setHubungan] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && currentUser) {
      setNama((prev) => prev || currentUser.name || '');
      setSekolah((prev) => prev || currentUser.school || '');
      setHubungan((prev) => prev || currentUser.email || '');
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!nama.trim()) {
      setErrorMessage('Sila masukkan nama anda.');
      return;
    }
    if (!sekolah.trim()) {
      setErrorMessage('Sila masukkan nama sekolah atau institusi.');
      return;
    }
    if (!mesej.trim()) {
      setErrorMessage('Sila kongsikan maklum balas atau cadangan anda.');
      return;
    }

    setIsSubmitting(true);

    const trimmedNama = nama.trim();
    const trimmedSekolah = sekolah.trim();
    const trimmedMesej = mesej.trim();
    const trimmedHubungan = hubungan.trim();

    const combinedMessage = trimmedHubungan
      ? `${trimmedMesej}\n\nHubungan (Emel/Tel): ${trimmedHubungan}`
      : trimmedMesej;

    // Backup locally
    try {
      const existing = JSON.parse(localStorage.getItem('nota_kimia_feedback_submissions') || '[]');
      existing.unshift({
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        nama: trimmedNama,
        role,
        tingkatan: role === 'pelajar' ? `Tingkatan ${tingkatan}` : 'Guru Kimia',
        sekolah: trimmedSekolah,
        kategori,
        topik,
        rating,
        mesej: trimmedMesej,
        hubungan: trimmedHubungan,
      });
      localStorage.setItem('nota_kimia_feedback_submissions', JSON.stringify(existing.slice(0, 50)));
    } catch {
      // ignore local storage error
    }

    const feedbackEndpoint =
      ((import.meta as any).env?.VITE_FEEDBACK_WEBHOOK_URL || '').trim() ||
      'https://mytutorkimia.cikguhafreez.my/api/feedback';

    try {
      const res = await fetch(feedbackEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName: 'Nota Kimia SPM',
          category: kategori,
          senderName: trimmedNama,
          school: trimmedSekolah,
          formLevel: role === 'guru' ? 'Guru Kimia' : `Tingkatan ${tingkatan}`,
          rating,
          chapterLabel: topik,
          message: combinedMessage,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.ok === false || data?.success === false) {
        setErrorMessage(
          data?.error || 'Gagal menghantar maklum balas ke pelayan. Sila cuba sebentar lagi.'
        );
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      setIsSubmitted(true);
    } catch (err) {
      console.warn('Feedback submission error:', err);
      setErrorMessage('Ralat rangkaian semasa menghantar maklum balas. Sila pastikan sambungan internet aktif.');
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setMesej('');
    setRating(5);
    setKategori(FEEDBACK_CATEGORIES[0]);
    setTopik(CHAPTER_OPTIONS[0]);
    setErrorMessage(null);
    setIsSubmitted(false);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] border border-slate-200/90 shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 sm:p-6 text-white flex items-center justify-between gap-4 shrink-0 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center gap-3.5 relative z-10">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-sky-500/25 shrink-0">
              <MessageSquareQuote className="w-6 h-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold text-sky-300 mb-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Direkod ke Google Sheet & Telegram Cikgu Hafreez</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-white leading-tight">
                Borang Maklum Balas Nota Kimia SPM
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0 relative z-10"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {isSubmitted ? (
            <div className="py-8 text-center space-y-4 animate-in fade-in duration-200">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl font-black text-slate-900">
                  Terima Kasih atas Maklum Balas Anda!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Maklum balas anda telah berjaya direkodkan ke dalam <b>Google Sheet</b> dan salinan turut dihantar terus ke <b>Telegram Cikgu Hafreez</b> untuk tindakan penambahbaikan.
                </p>
              </div>
              <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-full liquid-glass-pill text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Hantar Maklum Balas Lain
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer shadow-md"
                >
                  Kembali ke Nota Kimia
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Role & Form Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                    Peranan Pengguna:
                  </label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setRole('pelajar')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        role === 'pelajar'
                          ? 'bg-white text-sky-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5 text-sky-600" />
                      <span>Pelajar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('guru')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        role === 'guru'
                          ? 'bg-white text-indigo-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Guru Kimia</span>
                    </button>
                  </div>
                </div>

                {role === 'pelajar' ? (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                      Tingkatan:
                    </label>
                    <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                      {(['4', '5'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTingkatan(t)}
                          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            tingkatan === t
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Tingkatan {t}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                      Kategori Maklum Balas:
                    </label>
                    <select
                      value={kategori}
                      onChange={(e) => setKategori(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                    >
                      {FEEDBACK_CATEGORIES.map((kat) => (
                        <option key={kat} value={kat}>
                          {kat}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Name & School */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Nama Penuh <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Contoh: Ahmad Danial"
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Nama Sekolah / Institusi <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <School className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={sekolah}
                      onChange={(e) => setSekolah(e.target.value)}
                      placeholder="Contoh: SMK Sultan Abdul Samad"
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Category (for student) & Related Topic */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {role === 'pelajar' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Kategori Maklum Balas:
                    </label>
                    <select
                      value={kategori}
                      onChange={(e) => setKategori(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                    >
                      {FEEDBACK_CATEGORIES.map((kat) => (
                        <option key={kat} value={kat}>
                          {kat}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className={role === 'guru' ? 'sm:col-span-2' : ''}>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Bahagian / Topik Berkaitan:
                  </label>
                  <select
                    value={topik}
                    onChange={(e) => setTopik(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                  >
                    {CHAPTER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Star Rating */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-amber-950 block">
                    Penilaian Anda Terhadap Nota Kimia SPM
                  </span>
                  <span className="text-[11px] text-amber-800">
                    Pilih 1 hingga 5 bintang berdasarkan pengalaman anda
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating || rating) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 transition-transform hover:scale-110 cursor-pointer"
                        title={`${star} Bintang`}
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            active ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Maklum Balas / Cadangan / Laporan <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={mesej}
                  onChange={(e) => setMesej(e.target.value)}
                  rows={3}
                  placeholder="Kongsikan pendapat anda, topik yang perlu ditambah, atau sebarang ralat yang ditemui..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
                  required
                />
              </div>

              {/* Optional Contact */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  E-mel / No. Telefon / Telegram (Pilihan untuk maklum balas susulan)
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={hubungan}
                    onChange={(e) => setHubungan(e.target.value)}
                    placeholder="cth: nama@gmail.com atau @telegram_anda"
                    className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-sky-600 via-indigo-600 to-indigo-700 hover:opacity-95 text-white text-xs font-extrabold shadow-md shadow-sky-500/25 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Menghantar...' : 'Hantar Maklum Balas'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
