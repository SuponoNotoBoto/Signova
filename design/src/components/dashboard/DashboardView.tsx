import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  GraduationCap,
  MessageSquare,
  PlusCircle,
  Search,
  Users,
} from 'lucide-react';
import { useSignova } from '../../context/SignovaContext';

export const DashboardView: React.FC = () => {
  const {
    user,
    setActiveModule,
    setCommunicateTab,
    setRoomInitialMode,
    setLensTab,
    setCoachTab,
    vocabulary,
    bookmarks,
    lessons,
    reviewItems,
    contributions,
    openVocabDetail,
    startPracticeForVocab,
  } = useSignova();

  const [previewFirstTimeEmpty, setPreviewFirstTimeEmpty] = useState(false);

  const todayReviews = previewFirstTimeEmpty
    ? []
    : reviewItems.filter((i) => i.group === 'today');
  const bookmarkedEntries = previewFirstTimeEmpty
    ? []
    : vocabulary.filter((v) => bookmarks.includes(v.id));
  const activeLesson = lessons.find((l) => l.progressPercent > 0 && l.progressPercent < 100) || lessons[0];

  return (
    <div className="space-y-8">
      {/* Editorial Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E7E5E0]">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
            Ringkasan Ruang Kerja • {user.regionalPreference}
          </span>
          <h1 className="font-serif text-[36px] sm:text-[44px] leading-[1.06] text-[#141414] mt-1">
            Selamat beraktivitas,{' '}
            <span className="italic">{user.isGuest ? 'Tamu' : user.name.split(' ')[0]}.</span>
          </h1>
          <p className="text-sm text-[#747470] mt-1.5">
            Fokus saat ini: {user.purpose}. Pilih tindakan utama di bawah untuk memulai.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewFirstTimeEmpty((v) => !v)}
            className="px-3 py-1.5 rounded-full bg-white border border-[#E7E5E0] text-xs text-[#747470] hover:text-[#141414] transition"
          >
            {previewFirstTimeEmpty ? 'Tampilkan Data Aktif' : 'Uji Tampilan Pengguna Baru'}
          </button>
          <button
            type="button"
            onClick={() => {
              setCommunicateTab('translator');
              setActiveModule('communicate');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs sm:text-sm font-medium hover:bg-[#2A2A28] transition"
          >
            Mulai Berkomunikasi
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Compact Task Action Strip (Not a generic card grid) */}
      <section aria-label="Tindakan Cepat Percakapan dan Pencarian">
        <div className="bg-white border border-[#E7E5E0] rounded-2xl divide-y sm:divide-y-0 sm:divide-x divide-[#E7E5E0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => {
              setCommunicateTab('translator');
              setActiveModule('communicate');
            }}
            className="p-4 text-left hover:bg-[#FAFAF8] transition flex items-start gap-3"
          >
            <span className="w-8 h-8 rounded-lg bg-[#E5EAAE] text-[#141414] inline-flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4" />
            </span>
            <div>
              <div className="text-sm font-semibold text-[#141414]">Mulai Berkomunikasi</div>
              <div className="text-xs text-[#747470] mt-0.5">Penerjemah isyarat & suara langsung</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRoomInitialMode('create');
              setCommunicateTab('room');
              setActiveModule('communicate');
            }}
            className="p-4 text-left hover:bg-[#FAFAF8] transition flex items-start gap-3"
          >
            <span className="w-8 h-8 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0] text-[#141414] inline-flex items-center justify-center shrink-0">
              <PlusCircle className="w-4 h-4" />
            </span>
            <div>
              <div className="text-sm font-semibold text-[#141414]">Buat Percakapan</div>
              <div className="text-xs text-[#747470] mt-0.5">Kode ruang & sesi 1/2 perangkat</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRoomInitialMode('join');
              setCommunicateTab('room');
              setActiveModule('communicate');
            }}
            className="p-4 text-left hover:bg-[#FAFAF8] transition flex items-start gap-3"
          >
            <span className="w-8 h-8 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0] text-[#141414] inline-flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
            <div>
              <div className="text-sm font-semibold text-[#141414]">Gabung Percakapan</div>
              <div className="text-xs text-[#747470] mt-0.5">Masukkan kode ruang mitra bicara</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setLensTab('visual-search');
              setActiveModule('lens');
            }}
            className="p-4 text-left hover:bg-[#FAFAF8] transition flex items-start gap-3"
          >
            <span className="w-8 h-8 rounded-lg bg-[#DCD3F4] text-[#141414] inline-flex items-center justify-center shrink-0">
              <Search className="w-4 h-4" />
            </span>
            <div>
              <div className="text-sm font-semibold text-[#141414]">Cari Isyarat</div>
              <div className="text-xs text-[#747470] mt-0.5">Pencarian visual kamera & kata</div>
            </div>
          </button>
        </div>
      </section>

      {/* Structured Two-Column Workspace Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Learning Continuation & Spaced Repetition */}
        <div className="lg:col-span-7 space-y-6">
          {/* Lanjutkan Belajar */}
          <section className="bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-[#F6D8BE] inline-flex items-center justify-center">
                  <GraduationCap className="w-3.5 h-3.5 text-[#141414]" />
                </span>
                <h2 className="text-base font-semibold text-[#141414]">Lanjutkan Belajar</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('coach')}
                className="text-xs font-semibold text-[#343432] hover:text-[#141414]"
              >
                Buka Signova Coach →
              </button>
            </div>

            {previewFirstTimeEmpty ? (
              <div className="p-5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                <div className="text-sm font-semibold text-[#141414]">
                  Belum ada sesi pembelajaran dimulai
                </div>
                <p className="text-xs text-[#747470] mt-1">
                  Mulai dari modul pengantar sapaan dasar BISINDO dengan panduan video referensi bertahap.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveModule('coach')}
                  className="mt-3 px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-medium"
                >
                  Pilih Pelajaran Pertama
                </button>
              </div>
            ) : (
              <div className="p-4 sm:p-5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono text-[#747470]">
                    {activeLesson.category} • {activeLesson.difficulty}
                  </span>
                  <h3 className="text-base font-semibold text-[#141414] mt-0.5">
                    {activeLesson.title}
                  </h3>
                  <p className="text-xs text-[#747470] mt-1 line-clamp-2">
                    {activeLesson.objective}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCoachTab('lesson');
                    setActiveModule('coach');
                  }}
                  className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-medium shrink-0 self-start sm:self-center"
                >
                  Lanjutkan
                </button>
              </div>
            )}
          </section>

          {/* Kosakata untuk Diulang */}
          <section className="bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[#141414]">Kosakata untuk Diulang</h2>
              <button
                type="button"
                onClick={() => {
                  setCoachTab('adaptive');
                  setActiveModule('coach');
                }}
                className="text-xs font-medium text-[#747470] hover:text-[#141414]"
              >
                Jadwal Adaptif
              </button>
            </div>

            {todayReviews.length === 0 ? (
              <p className="text-xs text-[#747470] py-3">
                Tidak ada jadwal pengulangan jatuh tempo hari ini. Kosakata yang Anda pelajari akan dijadwalkan secara otomatis di sini.
              </p>
            ) : (
              <div className="divide-y divide-[#E7E5E0]">
                {todayReviews.map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#141414]">{item.gloss}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-[#F6D8BE]/60 text-[#141414]">
                          {item.dueDateLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[#747470] mt-0.5">{item.reason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startPracticeForVocab(item.vocabId)}
                      className="px-3 py-1.5 rounded-full border border-[#E7E5E0] text-xs font-medium text-[#141414] hover:bg-[#F8F7F4] shrink-0"
                    >
                      Latih
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Bookmarks & Community Contributions */}
        <div className="lg:col-span-5 space-y-6">
          {/* Bookmark Referensi */}
          <section className="bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#141414]" />
                <h2 className="text-base font-semibold text-[#141414]">Bookmark Kamus</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLensTab('dictionary');
                  setActiveModule('lens');
                }}
                className="text-xs font-medium text-[#747470] hover:text-[#141414]"
              >
                Semua Kamus
              </button>
            </div>

            {bookmarkedEntries.length === 0 ? (
              <div className="text-xs text-[#747470] py-3">
                Belum ada kosakata tersimpan. Tandai kosakata penting di Signova Lens untuk akses cepat.
              </div>
            ) : (
              <div className="space-y-2">
                {bookmarkedEntries.slice(0, 4).map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => openVocabDetail(entry.id)}
                    className="w-full p-3 rounded-xl bg-[#F8F7F4] hover:bg-[#EFECE6] border border-[#E7E5E0] flex items-center justify-between text-left transition"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#141414]">{entry.title}</div>
                      <div className="text-[11px] text-[#747470]">{entry.categoryLabel}</div>
                    </div>
                    <BookOpen className="w-3.5 h-3.5 text-[#747470]" />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Kontribusi Komunitas */}
          <section className="bg-white border border-[#E7E5E0] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-[#141414]">Kontribusi Komunitas</h2>
              <span className="px-2 py-0.5 rounded-full bg-[#D6E5F5] text-[#141414] text-[11px] font-medium">
                Community
              </span>
            </div>
            <p className="text-xs text-[#747470] leading-relaxed">
              Bantu memperkaya dokumentasi kosakata dan variasi daerah BISINDO melalui pengajuan video terverifikasi manusia.
            </p>

            {!previewFirstTimeEmpty && contributions.length > 0 && (
              <div className="mt-3 p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs">
                <div className="font-medium text-[#141414]">
                  Pengajuan Terbaru: {contributions[0].gloss}
                </div>
                <div className="text-[#747470] mt-0.5">
                  Status: {contributions[0].status}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveModule('community')}
              className="mt-4 w-full py-2.5 rounded-full border border-[#141414] text-xs font-semibold text-[#141414] hover:bg-[#141414] hover:text-white transition"
            >
              Kelola & Tambah Kontribusi
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
