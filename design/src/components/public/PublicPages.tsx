import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TopLevelView, useSignova } from '../../context/SignovaContext';
import { SignovaLogo } from '../shared/SignovaLogo';

export const PublicPages: React.FC = () => {
  const { view, setView, openAppModule } = useSignova();

  const tabs: Array<{ id: TopLevelView; label: string }> = [
    { id: 'about', label: 'Tentang Signova' },
    { id: 'help', label: 'Pusat Bantuan' },
    { id: 'ai-limitations', label: 'Keterbatasan AI' },
    { id: 'privacy', label: 'Kebijakan Privasi' },
    { id: 'terms', label: 'Ketentuan Layanan' },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#141414]">
      <header className="border-b border-[#E7E5E0] bg-[#F8F7F4]/95 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <SignovaLogo size="sm" onClick={() => setView('landing')} />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setView('landing')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#343432] hover:text-[#141414]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Beranda
            </button>
            <button
              type="button"
              onClick={() => openAppModule('communicate')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-medium"
            >
              Buka Aplikasi
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1000px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <nav aria-label="Halaman Informasi" className="flex flex-wrap gap-2 pb-8 border-b border-[#E7E5E0]">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setView(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-medium transition ${
                view === t.id
                  ? 'bg-[#141414] text-white'
                  : 'bg-white border border-[#E7E5E0] text-[#343432] hover:bg-[#F1EFEA]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {view === 'about' && (
          <article className="mt-10 space-y-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
              Tentang Produk • Signova v1.2
            </span>
            <h1 className="font-serif text-[44px] sm:text-[56px] leading-[1.04]">
              Teknologi komunikasi inklusif yang menempatkan manusia di pusatnya.
            </h1>
            <p className="text-base text-[#343432] leading-relaxed">
              Signova adalah platform web responsif untuk komunikasi dua arah, penemuan kosakata visual, pembelajaran adaptif, dan pengelolaan referensi Bahasa Isyarat Indonesia (BISINDO) bersama komunitas.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="p-6 bg-white rounded-2xl border border-[#E7E5E0]">
                <h2 className="text-base font-semibold">Fokus BISINDO Lintas Wilayah</h2>
                <p className="text-sm text-[#747470] mt-2 leading-relaxed">
                  Signova berfokus pada Bahasa Isyarat Indonesia (BISINDO) secara umum di seluruh Indonesia tanpa menjadikan satu daerah tertentu sebagai standar tunggal. Variasi wilayah disajikan sebagai informasi referensi opsional.
                </p>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-[#E7E5E0]">
                <h2 className="text-base font-semibold">Alat Bantu, Bukan Pengganti Juru Bahasa</h2>
                <p className="text-sm text-[#747470] mt-2 leading-relaxed">
                  Untuk situasi hukum, medis kritis, maupun konferensi resmi, peran juru bahasa isyarat profesional dan penutur asli tetap tak tergantikan. Signova membantu menjembatani interaksi harian secara mandiri.
                </p>
              </div>
            </div>
          </article>
        )}

        {view === 'help' && (
          <article className="mt-10 space-y-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
              Pusat Bantuan
            </span>
            <h1 className="font-serif text-[42px] sm:text-[52px] leading-tight">
              Panduan penggunaan & pemecahan kendala.
            </h1>
            <div className="space-y-4 pt-2">
              {[
                {
                  q: 'Bagaimana cara mengizinkan akses kamera di peramban?',
                  a: 'Klik tombol "Aktifkan Kamera" pada Communicate, Coach, atau Lens, lalu pilih "Izinkan" pada dialog peramban. Jika kamera tidak tersedia, Anda tetap dapat mengetik teks manual atau memakai Mode Simulasi Prototipe.',
                },
                {
                  q: 'Mengapa pengenalan dilakukan satu isyarat per tangkapan (isolated sign)?',
                  a: 'Pengenalan per satu isyarat terisolasi memastikan Anda dapat memeriksa dan mengonfirmasi setiap kata secara akurat sebelum dirangkai pada Smart Sentence Builder.',
                },
                {
                  q: 'Apa yang harus dilakukan bila hasil pengenalan tidak sesuai?',
                  a: 'Gunakan tombol "Koreksi", pilih kandidat alternatif, ulangi peragaan dengan pencahayaan depan yang merata, atau gunakan input teks manual yang selalu tersedia di panel kanan.',
                },
                {
                  q: 'Bagaimana validasi kontribusi komunitas bekerja?',
                  a: 'Setiap video melewati pemeriksaan teknis otomatis (resolusi, pencahayaan, keterbacaan landmark), kemudian wajib ditinjau oleh Validator Bahasa manusia sebelum diterbitkan sebagai referensi kamus.',
                },
              ].map((faq) => (
                <div key={faq.q} className="p-5 bg-white border border-[#E7E5E0] rounded-2xl">
                  <h2 className="text-base font-semibold text-[#141414]">{faq.q}</h2>
                  <p className="text-sm text-[#747470] mt-2 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </article>
        )}

        {view === 'ai-limitations' && (
          <article className="mt-10 space-y-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
              Transparansi & Keterbatasan AI
            </span>
            <h1 className="font-serif text-[42px] sm:text-[52px] leading-tight">
              Batasan kemampuan sistem secara jujur.
            </h1>
            <div className="bg-white border border-[#E7E5E0] rounded-2xl divide-y divide-[#E7E5E0]">
              {[
                ['Cakupan Kosakata Terbatas', 'Model pengenalan hanya mengenali kosakata terisolasi yang telah dilatihkan pada versi dataset aktif, bukan seluruh kosakata atau percakapan kontinu BISINDO.'],
                ['Variasi Daerah & Individu', 'Gaya gerak individu dan kekayaan variasi wilayah di Indonesia dapat menghasilkan kandidat berkepercayaan rendah atau tidak dikenali.'],
                ['Keterbatasan Skor Keyakinan', 'Skor kandidat mencerminkan kemiripan matematis pola gerak, bukan kebenaran linguistik mutlak.'],
                ['Wajib Konfirmasi Pengguna', 'AI Smart Sentence Builder tidak pernah mengirim atau menyuarakan pesan tanpa konfirmasi eksplisit dari pengguna.'],
                ['Bukan Penilai Kebenaran Bahasa', 'Pada Signova Coach, umpan balik gerak bersifat panduan teknis visual terhadap video referensi, bukan penilaian kelulusan berbahasa seseorang.'],
              ].map(([title, desc]) => (
                <div key={title} className="p-5">
                  <h2 className="text-sm font-semibold text-[#141414]">{title}</h2>
                  <p className="text-sm text-[#747470] mt-1 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </article>
        )}

        {view === 'privacy' && (
          <article className="mt-10 space-y-5">
            <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
              Kebijakan Privasi
            </span>
            <h1 className="font-serif text-[42px] sm:text-[52px] leading-tight">
              Privasi kamera, percakapan, dan persetujuan data.
            </h1>
            <div className="p-6 bg-white border border-[#E7E5E0] rounded-2xl space-y-4 text-sm text-[#343432] leading-relaxed">
              <p>
                <strong>1. Tanpa Rekaman Default & Tanpa Identifikasi Wajah:</strong> Umpan kamera digunakan semata-mata untuk pemrosesan gerakan isyarat saat sesi aktif. Signova tidak melakukan pengenalan biometrik wajah dan tidak merekam video pengguna secara diam-diam.
              </p>
              <p>
                <strong>2. Riwayat Percakapan Tidak Disimpan Permanen Secara Otomatis:</strong> Pesan dalam Ruang Percakapan bersifat sementara selama sesi berlangsung kecuali peserta memberikan persetujuan penyimpanan riwayat secara eksplisit.
              </p>
              <p>
                <strong>3. Pemisahan Izin Publikasi dan Dataset Pelatihan:</strong> Pada Signova Community, izin menayangkan video sebagai referensi kamus terpisah dari izin opsional penggunaan video untuk pelatihan model AI. Izin dataset pelatihan tidak pernah dicentang otomatis.
              </p>
              <p>
                <strong>4. Tanpa Pelacakan Lokasi GPS:</strong> Preferensi wilayah bersifat opsional dan dipilih secara manual oleh pengguna.
              </p>
            </div>
          </article>
        )}

        {view === 'terms' && (
          <article className="mt-10 space-y-5">
            <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
              Ketentuan Penggunaan
            </span>
            <h1 className="font-serif text-[42px] sm:text-[52px] leading-tight">
              Prinsip penggunaan bertanggung jawab.
            </h1>
            <div className="p-6 bg-white border border-[#E7E5E0] rounded-2xl space-y-4 text-sm text-[#343432] leading-relaxed">
              <p>
                Signova disediakan sebagai sarana bantu komunikasi, penemuan referensi, dan pembelajaran BISINDO. Pengguna bertanggung jawab memeriksa setiap pesan sebelum dikirimkan atau dibacakan.
              </p>
              <p>
                Kontributor pada Signova Community menjamin bahwa video yang diunggah merupakan rekaman asli dengan persetujuan peraga, serta menghormati proses peninjauan linguistik oleh validator komunitas.
              </p>
              <p>
                Persetujuan sebuah kontribusi pada kamus referensi tidak secara otomatis memperbarui model AI aktif tanpa melalui siklus kurasi dan evaluasi terpisah.
              </p>
            </div>
          </article>
        )}
      </main>
    </div>
  );
};
