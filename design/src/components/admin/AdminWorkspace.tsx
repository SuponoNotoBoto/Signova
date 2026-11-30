import React, { useState } from 'react';
import { useSignova } from '../../context/SignovaContext';
import {
  DICTIONARY_CATEGORY_TREE,
  REGION_FILTERS,
  ROLE_LABELS,
  UserRole,
} from '../../data/signovaData';
import { flattenCategoryTree } from '../../lib/dataStructures';

type AdminTab =
  | 'users'
  | 'roles'
  | 'vocabulary'
  | 'variants'
  | 'regions'
  | 'categories'
  | 'sources'
  | 'datasets'
  | 'models'
  | 'coach-refs'
  | 'reports'
  | 'audit';

export const AdminWorkspace: React.FC = () => {
  const { vocabulary, lessons, contributions, auditLogs, addAuditLog } = useSignova();
  const [tab, setTab] = useState<AdminTab>('models');

  const [mockUsers, setMockUsers] = useState<
    Array<{ id: string; name: string; email: string; role: UserRole; status: string }>
  >([
    { id: 'USR-01', name: 'Raka Pratama', email: 'raka.pratama@contoh.id', role: 'contributor', status: 'Aktif' },
    { id: 'USR-02', name: 'Sinta Wulandari', email: 'sinta.val@contoh.id', role: 'validator', status: 'Aktif' },
    { id: 'USR-03', name: 'Dina Maharani', email: 'dina.loket@contoh.id', role: 'officer', status: 'Aktif' },
    { id: 'USR-04', name: 'Bimo Adi', email: 'bimo.admin@contoh.id', role: 'admin', status: 'Aktif' },
  ]);

  const adminTabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'models', label: 'Model AI' },
    { id: 'datasets', label: 'Dataset' },
    { id: 'sources', label: 'Sumber Dataset' },
    { id: 'vocabulary', label: 'Kosakata' },
    { id: 'variants', label: 'Variasi Isyarat' },
    { id: 'regions', label: 'Wilayah' },
    { id: 'categories', label: 'Kategori' },
    { id: 'coach-refs', label: 'Referensi Coach' },
    { id: 'users', label: 'Pengguna' },
    { id: 'roles', label: 'Peran' },
    { id: 'reports', label: 'Laporan' },
    { id: 'audit', label: 'Log Audit' },
  ];

  const flattenedCats = flattenCategoryTree(DICTIONARY_CATEGORY_TREE);
  const allVariants = vocabulary.flatMap((v) =>
    v.variants.map((vr) => ({ ...vr, parentGloss: v.gloss }))
  );

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#E7E5E0]">
        <span className="text-xs font-mono uppercase tracking-wider text-[#747470]">
          Administrasi Sistem & Tata Kelola Data
        </span>
        <h1 className="text-[28px] font-semibold tracking-tight text-[#141414] mt-1">
          Ruang Kerja Administrator
        </h1>
        <p className="text-sm text-[#747470]">
          Pengelolaan terstruktur pengguna, taksonomi kamus, sumber dataset berlisensi, registri model AI, dan jejak audit tanpa metrik rekayasa.
        </p>
      </div>

      {/* Structured Flat Sub-Navigation */}
      <div className="flex flex-wrap gap-1.5">
        {adminTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              tab === t.id
                ? 'bg-[#141414] text-white border-[#141414]'
                : 'bg-white text-[#343432] border-[#E7E5E0] hover:bg-[#F8F7F4]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. AI MODEL MANAGEMENT (Honest Metadata, No Fabricated Accuracy!) */}
      {tab === 'models' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#141414]">
              Registri Model AI & Status Cakupan
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F8F7F4] border border-[#E7E5E0] text-xs font-mono">
              Lingkungan Prototipe
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2">
              <div className="font-mono text-[#747470]">MODEL PENGENALAN UTAMA (RENCANA PRODUKSI)</div>
              <div className="text-base font-bold text-[#141414]">signova-bisindo-gru-v0.1-spec</div>
              <div className="space-y-1 text-[#343432]">
                <div><strong>Versi Dataset:</strong> DS-BISINDO-2025.05-curated</div>
                <div><strong>Kosakata Didukung (Katalog Prototipe):</strong> {vocabulary.length} entri terisolasi</div>
                <div><strong>Cakupan Variasi Tercatat:</strong> {allVariants.length} variasi regional terdokumentasi</div>
                <div><strong>Status Model Saat Ini:</strong> Simulasi Prototipe (Bobot terlatih belum dimuat)</div>
                <div><strong>Status Evaluasi:</strong> Tidak Tersedia di Prototipe (Menunggu pelatihan produksi)</div>
                <div><strong>Sumber Dataset:</strong> Kontribusi komunitas dengan izin pelatihan eksplisit</div>
                <div><strong>Lisensi & Persetujuan:</strong> Terverifikasi opt-in terpisah dari publikasi kamus</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] space-y-2">
              <div className="font-mono text-[#747470]">INDEKS PENCARIAN VISUAL LENS</div>
              <div className="text-base font-bold text-[#141414]">signova-lens-embedding-spec</div>
              <div className="space-y-1 text-[#343432]">
                <div><strong>Arsitektur Target:</strong> Top-k GRU + Cosine Similarity / DTW</div>
                <div><strong>Versi Dataset:</strong> DS-BISINDO-2025.05-ref</div>
                <div><strong>Status Model Saat Ini:</strong> Mode Demonstrasi Kandidat Referensi</div>
                <div><strong>Status Evaluasi:</strong> Belum Tersedia (Tidak menampilkan klaim akurasi fiktif)</div>
                <div><strong>Kebijakan Pembaruan:</strong> Kontribusi disetujui tidak melatih ulang model secara otomatis</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. DATASET MANAGEMENT */}
      {tab === 'datasets' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold">Manajemen Versi Dataset</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E7E5E0] font-mono text-[#747470]">
                  <th className="py-2.5 pr-4">Versi Dataset</th>
                  <th className="py-2.5 pr-4">Peruntukan</th>
                  <th className="py-2.5 pr-4">Filter Persetujuan</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E0]">
                <tr>
                  <td className="py-3 pr-4 font-mono font-semibold">DS-BISINDO-2025.05-ref</td>
                  <td className="py-3 pr-4">Pustaka Video Kamus Lens & Coach</td>
                  <td className="py-3 pr-4">Izin Publikasi = Ya</td>
                  <td className="py-3">Aktif (Referensi Terverifikasi)</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono font-semibold">DS-BISINDO-2025.05-train</td>
                  <td className="py-3 pr-4">Kandidat Pelatihan Model Pengenalan</td>
                  <td className="py-3 pr-4">Izin Pelatihan AI = Ya ({contributions.filter((c) => c.trainingDatasetConsent).length} item memenuhi syarat)</td>
                  <td className="py-3">Kurasi Terjadwal</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. DATASET SOURCES */}
      {tab === 'sources' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="text-base font-semibold text-sm">Manajemen Sumber Dataset & Atribusi</h2>
          <div className="divide-y divide-[#E7E5E0]">
            {[
              ['SRC-01', 'Korpus Referensi Terbuka BISINDO', 'Dokumentasi Terbuka Berlisensi Atribusi'],
              ['SRC-02', 'Kontribusi Komunitas Tervalidasi Signova', 'Persetujuan Eksplisit Per Kontributor'],
              ['SRC-03', 'Seri Aksesibilitas Pelayanan Publik', 'Dokumentasi Edukasi Publik'],
            ].map(([id, name, license]) => (
              <div key={id} className="py-3 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono text-[#747470] mr-2">{id}</span>
                  <strong className="text-[#141414]">{name}</strong>
                </div>
                <span className="text-[#747470]">{license}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. VOCABULARY MANAGEMENT */}
      {tab === 'vocabulary' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold">Manajemen Kosakata ({vocabulary.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E7E5E0] font-mono text-[#747470]">
                  <th className="py-2.5 pr-4">Gloss</th>
                  <th className="py-2.5 pr-4">Judul</th>
                  <th className="py-2.5 pr-4">Kategori</th>
                  <th className="py-2.5 pr-4">Wilayah</th>
                  <th className="py-2.5">Status Validasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E0]">
                {vocabulary.map((v) => (
                  <tr key={v.id}>
                    <td className="py-2.5 pr-4 font-mono font-semibold">{v.gloss}</td>
                    <td className="py-2.5 pr-4">{v.title}</td>
                    <td className="py-2.5 pr-4">{v.categoryLabel}</td>
                    <td className="py-2.5 pr-4">{v.region}</td>
                    <td className="py-2.5">{v.validationStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. SIGN VARIANTS MANAGEMENT */}
      {tab === 'variants' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="text-base font-semibold">Manajemen Variasi Isyarat ({allVariants.length})</h2>
          <div className="divide-y divide-[#E7E5E0]">
            {allVariants.map((vr) => (
              <div key={vr.id} className="py-3 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono font-semibold text-[#141414]">{vr.parentGloss}</span> — {vr.label} ({vr.region})
                </div>
                <span className="text-[#747470]">{vr.validationStatus}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. REGIONS MANAGEMENT */}
      {tab === 'regions' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="text-base font-semibold">Manajemen Label Wilayah Opsional</h2>
          <p className="text-[#747470]">
            Label wilayah hanya berfungsi sebagai metadata referensi opsional tanpa mengutamakan satu daerah sebagai standar tunggal BISINDO.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {REGION_FILTERS.map((r) => (
              <span
                key={r}
                className="px-3 py-1.5 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0] font-medium"
              >
                {r}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 7. CATEGORIES MANAGEMENT */}
      {tab === 'categories' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="text-base font-semibold">Hierarki Pohon Kategori Kamus</h2>
          <div className="space-y-1.5">
            {flattenedCats.map((c) => (
              <div
                key={c.id}
                style={{ marginLeft: `${c.depth * 18}px` }}
                className="p-2.5 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0] flex justify-between"
              >
                <span className="font-medium text-[#141414]">{c.label}</span>
                <span className="font-mono text-[#747470]">{c.id}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. COACH REFERENCE MANAGEMENT */}
      {tab === 'coach-refs' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="text-base font-semibold">Manajemen Kurikulum & Referensi Coach</h2>
          <div className="divide-y divide-[#E7E5E0]">
            {lessons.map((l) => (
              <div key={l.id} className="py-3 flex flex-wrap justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm text-[#141414]">{l.title}</div>
                  <div className="text-[#747470]">
                    {l.category} • {l.difficulty} • {l.vocabularyIds.length} kosakata terhubung
                  </div>
                </div>
                <span className="font-mono text-[#747470]">{l.id}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. USER MANAGEMENT */}
      {tab === 'users' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold">Manajemen Pengguna</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E7E5E0] font-mono text-[#747470]">
                  <th className="py-2.5 pr-4">Nama</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Peran</th>
                  <th className="py-2.5">Ubah Peran</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5E0]">
                {mockUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4 font-semibold">{u.name}</td>
                    <td className="py-3 pr-4 text-[#747470]">{u.email}</td>
                    <td className="py-3 pr-4">{ROLE_LABELS[u.role]}</td>
                    <td className="py-3">
                      <select
                        aria-label={`Ubah peran ${u.name}`}
                        value={u.role}
                        onChange={(e) => {
                          const next = e.target.value as UserRole;
                          setMockUsers((prev) =>
                            prev.map((item) => (item.id === u.id ? { ...item, role: next } : item))
                          );
                          addAuditLog(`Mengubah peran pengguna menjadi ${ROLE_LABELS[next]}`, u.name);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0]"
                      >
                        {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 10. ROLE MANAGEMENT */}
      {tab === 'roles' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="text-base font-semibold">Matriks Otorisasi Peran Signova</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              ['Tamu (Guest)', 'Komunikasi dasar, pencarian kamus Lens, tanpa kewajiban akun.'],
              ['Pengguna Terdaftar', 'Menyimpan bookmark, jadwal Spaced Repetition Coach, dan pengaturan.'],
              ['Petugas Layanan', 'Preset konteks pelayanan publik, kesehatan, administrasi, dan transportasi.'],
              ['Kontributor', 'Mengunggah kosakata/variasi video dan mengelola izin publikasi & pelatihan.'],
              ['Validator Bahasa', 'Meninjau antrean kontribusi secara linguistik & mengesampingkan peringatan teknis.'],
              ['Administrator', 'Mengelola taksonomi, sumber dataset, registri model AI, pengguna, dan log audit.'],
            ].map(([roleTitle, desc]) => (
              <div key={roleTitle} className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                <div className="font-semibold text-[#141414]">{roleTitle}</div>
                <p className="text-[#747470] mt-1">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 11. REPORTS */}
      {tab === 'reports' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="text-base font-semibold">Laporan Kualitas Referensi</h2>
          <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
            <div className="font-semibold text-[#141414]">
              RPT-01 • Entri TIKET (Metadata Wilayah Belum Tercatat)
            </div>
            <p className="text-[#747470] mt-1">
              Dilaporkan untuk kelengkapan atribusi asal variasi wilayah. Status: Dalam Penelusuran Dokumentasi.
            </p>
          </div>
        </div>
      )}

      {/* 12. AUDIT LOGS */}
      {tab === 'audit' && (
        <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold">Log Audit Aktivitas Sistem</h2>
          <div className="divide-y divide-[#E7E5E0] text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[#747470] mr-2">{log.id}</span>
                  <strong className="text-[#141414]">{log.actor}</strong> ({log.role}) — {log.action}:{' '}
                  <span className="font-medium">{log.target}</span>
                </div>
                <span className="font-mono text-[#747470]">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
