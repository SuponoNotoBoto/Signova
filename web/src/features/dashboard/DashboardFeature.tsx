'use client';

import Link from 'next/link';
import React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  GraduationCap,
  Loader2,
  MessageSquare,
  PlusCircle,
  Search,
  Users,
} from 'lucide-react';
import { useSignova } from '@/context/SignovaContext';

export const DashboardFeature: React.FC = () => {
  const {
    user,
    isLoadingData,
    dataError,
    vocabulary,
    bookmarks,
    lessons,
    reviewItems,
    contributions,
  } = useSignova();

  const todayReviews = reviewItems.filter((i) => i.group === 'today');
  const bookmarkedEntries = vocabulary.filter((v) => bookmarks.includes(v.id));
  const activeLesson = lessons[0];

  const greetingName = user.isAuthenticated
    ? user.isGuest
      ? 'Tamu'
      : user.name.split(' ')[0]
    : 'Pengunjung';

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E7E5E0]">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
            Ringkasan Ruang Kerja : {user.regionalPreference}
          </span>
          <h1 className="font-serif text-[34px] sm:text-[44px] leading-[1.06] text-[#141414] mt-1">
            Selamat beraktivitas, <span className="italic">{greetingName}.</span>
          </h1>
          <p className="text-sm text-[#595955] mt-1.5">
            Fokus saat ini: {user.purpose}. Pilih tindakan utama di bawah untuk memulai.
          </p>
        </div>

        <Link
          href="/communicate"
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-[#141414] text-white text-xs sm:text-sm font-medium hover:bg-[#2A2A28] transition self-start md:self-auto"
        >
          Mulai Berkomunikasi
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {dataError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#8A5205]/10 border border-[#8A5205]/35 text-xs text-[#8A5205]"
        >
          {dataError}
        </div>
      )}

      {isLoadingData ? (
        <div className="p-6 rounded-2xl bg-white border border-[#E7E5E0] flex items-center gap-2.5 text-sm text-[#595955]">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          Memuat data ruang kerja dari Supabase...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            <Link
              href="/communicate"
              className="text-left p-5 rounded-2xl bg-[#E5EAAE]/70 border border-[#D4DBA0] hover:bg-[#E5EAAE] transition flex flex-col justify-between min-h-[140px]"
            >
              <MessageSquare className="w-5 h-5 text-[#141414]" aria-hidden="true" />
              <div>
                <div className="text-base font-semibold text-[#141414]">Mulai Berkomunikasi</div>
                <div className="text-xs text-[#343432] mt-1">
                  Pengenalan isyarat langsung dan penyusun kalimat
                </div>
              </div>
            </Link>

            <Link
              href="/communicate?tab=room"
              className="text-left p-5 rounded-2xl bg-white border border-[#E7E5E0] hover:bg-[#FAFAF8] transition flex flex-col justify-between min-h-[140px]"
            >
              <Users className="w-5 h-5 text-[#141414]" aria-hidden="true" />
              <div>
                <div className="text-base font-semibold text-[#141414]">Buat / Gabung Percakapan</div>
                <div className="text-xs text-[#595955] mt-1">
                  Ruang percakapan satu atau dua perangkat secara real-time
                </div>
              </div>
            </Link>

            <Link
              href="/lens?tab=visual-search"
              className="text-left p-5 rounded-2xl bg-[#DCD3F4]/55 border border-[#CCC0EB] hover:bg-[#DCD3F4]/80 transition flex flex-col justify-between min-h-[140px]"
            >
              <Search className="w-5 h-5 text-[#141414]" aria-hidden="true" />
              <div>
                <div className="text-base font-semibold text-[#141414]">Cari Isyarat (Lens)</div>
                <div className="text-xs text-[#343432] mt-1">
                  Cari arti isyarat via kamera atau kamus kata
                </div>
              </div>
            </Link>

            <Link
              href="/coach"
              className="text-left p-5 rounded-2xl bg-[#F6D8BE]/60 border border-[#EBC6A6] hover:bg-[#F6D8BE]/90 transition flex flex-col justify-between min-h-[140px]"
            >
              <GraduationCap className="w-5 h-5 text-[#141414]" aria-hidden="true" />
              <div>
                <div className="text-base font-semibold text-[#141414]">Lanjutkan Belajar</div>
                <div className="text-xs text-[#343432] mt-1">
                  Latihan video terarah dan pengulangan berjarak
                </div>
              </div>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-6">
              {activeLesson && (
                <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
                      Materi Pembelajaran Tersedia
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F6D8BE] text-xs font-medium text-[#141414]">
                      {activeLesson.difficulty}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-[#141414]">{activeLesson.title}</h2>
                  <p className="text-sm text-[#595955] mt-1 leading-relaxed">
                    {activeLesson.objective}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs text-[#595955]">
                    <span>{activeLesson.vocabularyIds.length} kosakata target</span>
                    <span>Estimasi {activeLesson.durationMinutes} menit</span>
                  </div>
                  <Link
                    href="/coach"
                    className="mt-5 inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-[#141414] text-white text-xs font-medium hover:bg-[#2A2A28] transition"
                  >
                    Buka Materi di Coach
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </section>
              )}

              <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-[#141414]">
                    Jadwal Pengulangan Hari Ini
                  </h2>
                  <Link
                    href="/coach?tab=adaptive"
                    className="text-xs font-medium text-[#141414] underline"
                  >
                    Lihat Semua Jadwal
                  </Link>
                </div>

                {todayReviews.length === 0 ? (
                  <div className="p-5 rounded-xl bg-[#F8F7F4] border border-dashed border-[#858580] text-center">
                    <p className="text-sm font-medium text-[#141414]">
                      Belum ada jadwal pengulangan hari ini.
                    </p>
                    <p className="text-xs text-[#595955] mt-1">
                      Jadwal pengulangan adaptif akan dibuat otomatis setelah Anda masuk dan
                      menyelesaikan sesi latihan pertama di Signova Coach.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {todayReviews.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#141414]">{item.gloss}</div>
                          <div className="text-xs text-[#595955] mt-0.5">{item.reason}</div>
                        </div>
                        <Link
                          href={`/coach?vocab=${item.vocabId}`}
                          className="px-3.5 py-2 rounded-full bg-white border border-[#858580] text-xs font-medium text-[#141414] hover:bg-[#141414] hover:text-white transition"
                        >
                          Latih Ulang
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-[#141414]" aria-hidden="true" />
                    <h2 className="text-base font-semibold">Kosakata Tersimpan</h2>
                  </div>
                  <Link href="/lens" className="text-xs font-medium text-[#141414] underline">
                    Buka Kamus
                  </Link>
                </div>

                {bookmarkedEntries.length === 0 ? (
                  <div className="p-5 rounded-xl bg-[#F8F7F4] border border-dashed border-[#858580] text-center">
                    <BookOpen className="w-5 h-5 mx-auto text-[#595955] mb-2" aria-hidden="true" />
                    <p className="text-xs font-medium text-[#141414]">
                      Belum ada kosakata yang ditandai.
                    </p>
                    <p className="text-[11px] text-[#595955] mt-1">
                      Simpan entri dari Signova Lens untuk akses cepat saat berkomunikasi.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {bookmarkedEntries.map((entry) => (
                      <Link
                        key={entry.id}
                        href={`/lens/${entry.id}`}
                        className="w-full text-left p-3 rounded-xl bg-[#F8F7F4] hover:bg-[#DCD3F4]/40 border border-[#E7E5E0] transition flex items-center justify-between"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#141414]">{entry.title}</div>
                          <div className="text-[11px] text-[#595955]">
                            {entry.categoryLabel} : {entry.region}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#595955]" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                )}
              </section>

              <section className="bg-white border border-[#E7E5E0] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-semibold">Kontribusi Komunitas</h2>
                  <Link
                    href="/community"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#141414] underline"
                  >
                    <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Ajukan Kontribusi
                  </Link>
                </div>

                {contributions.length === 0 ? (
                  <p className="text-xs text-[#595955]">
                    {user.isAuthenticated && !user.isGuest
                      ? 'Anda belum mengirimkan kontribusi video referensi.'
                      : 'Masuk dengan akun terdaftar untuk melihat atau mengajukan kontribusi referensi BISINDO.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {contributions.slice(0, 3).map((c) => (
                      <div
                        key={c.id}
                        className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#141414]">{c.gloss}</div>
                          <div className="text-[11px] text-[#595955]">
                            {c.referenceCode} : {c.region}
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#D6E5F5] text-[#141414]">
                          {c.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
