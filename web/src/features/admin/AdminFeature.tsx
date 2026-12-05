'use client';

import Link from 'next/link';
import React, { useEffect, useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { flattenCategoryTree } from '@/algorithms/recursive-traversal';
import { useSignova } from '@/context/SignovaContext';
import { REGION_FILTERS } from '@/data/fallbackData';
import { createClient } from '@/lib/supabase/client';

type AdminTab =
  | 'models'
  | 'sources'
  | 'vocabulary'
  | 'variants'
  | 'categories'
  | 'regions'
  | 'reports'
  | 'audit';

export const AdminFeature: React.FC = () => {
  const supabase = useMemo(() => createClient(), []);
  const { user, aiModels, datasetSources, vocabulary, categoryTree, auditLogs } = useSignova();

  const [tab, setTab] = useState<AdminTab>('models');
  const [reports, setReports] = useState<
    Array<{ id: string; vocabulary_id: string | null; reason: string; status: string; created_at: string }>
  >([]);

  const isAuthorized = user.role === 'admin';

  useEffect(() => {
    if (!isAuthorized) return;
    void supabase
      .from('user_reports')
      .select('id, vocabulary_id, reason, status, created_at')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setReports(data);
      });
  }, [isAuthorized, supabase]);

  if (!isAuthorized) {
    return (
      <div className="bg-white border border-[#E7E5E0] rounded-2xl p-8 max-w-2xl space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase text-[#8A5205]">
          <ShieldAlert className="w-4 h-4" aria-hidden="true" />
          Otorisasi Administrator Diperlukan
        </div>
        <h1 className="text-2xl font-semibold text-[#141414]">
          Ruang Kerja Khusus Administrator
        </h1>
        <p className="text-sm text-[#343432] leading-relaxed">
          Pengelolaan taksonomi kamus, sumber dataset, versi model AI, dan log audit dilindungi di
          tingkat server menggunakan kebijakan RLS Supabase.
        </p>
        <Link
          href="/ringkasan"
          className="signova-btn-luminous inline-flex items-center px-5 py-2.5 rounded-full bg-[#141414] text-white text-xs font-medium"
        >
          Kembali ke Ringkasan
        </Link>
      </div>
    );
  }

  const flattenedCats = flattenCategoryTree(categoryTree);
  const allVariants = vocabulary.flatMap((v) =>
    v.variants.map((vr) => ({ ...vr, parentGloss: v.gloss }))
  );

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-[#E7E5E0]">
        <span className="text-xs font-mono uppercase tracking-wider text-[#595955]">
          Administrasi Sistem & Tata Kelola Data
        </span>
        <h1 className="text-[28px] font-semibold tracking-tight text-[#141414] mt-1">
          Ruang Kerja Administrator
        </h1>
        <p className="text-sm text-[#595955]">
          Registri model AI, sumber dataset berlisensi, taksonomi kamus, laporan pengguna, dan
          jejak audit tanpa metrik rekayasa.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'models', label: 'Model AI' },
            { id: 'sources', label: 'Sumber Dataset' },
            { id: 'vocabulary', label: 'Kosakata' },
            { id: 'variants', label: 'Variasi Isyarat' },
            { id: 'categories', label: 'Kategori' },
            { id: 'regions', label: 'Wilayah' },
            { id: 'reports', label: 'Laporan Pengguna' },
            { id: 'audit', label: 'Log Audit' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition ${
              tab === t.id
                ? 'bg-[#141414] text-white border-[#141414]'
                : 'bg-white border-[#E7E5E0] text-[#343432]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#E7E5E0] rounded-2xl p-6">
        {tab === 'models' && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Registri Versi Model AI</h2>
            {aiModels.length === 0 ? (
              <div className="p-5 rounded-xl bg-[#F8F7F4] border border-dashed border-[#858580] text-xs text-[#595955]">
                Belum ada versi model AI yang terdaftar pada tabel `ai_model_versions`. Cakupan dan
                metrik Macro F1 hanya ditampilkan setelah evaluasi nyata dijalankan lewat `ai/scripts/evaluate_model.py`.
              </div>
            ) : (
              <div className="space-y-3">
                {aiModels.map((m) => (
                  <div key={m.id} className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs">
                    <div className="flex items-center justify-between font-semibold">
                      <span>Versi {m.version}</span>
                      <span>{m.isActive ? 'Aktif' : 'Arsip'}</span>
                    </div>
                    <p className="text-[#595955] mt-1">
                      Kosakata didukung: {m.supportedVocabulary.length} kelas
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'sources' && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Sumber Dataset Terverifikasi</h2>
            {datasetSources.map((s) => (
              <div key={s.id} className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs space-y-1">
                <div className="font-semibold text-sm text-[#141414]">{s.name}</div>
                <p>
                  <strong>Lisensi:</strong> {s.licenseInformation}
                </p>
                <p>
                  <strong>Cakupan:</strong> {s.regionalCoverage} : {s.usageConditions}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === 'vocabulary' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E7E5E0] text-[#595955]">
                  <th className="py-2 pr-4">Gloss</th>
                  <th className="py-2 pr-4">Kategori</th>
                  <th className="py-2 pr-4">Wilayah</th>
                  <th className="py-2">Status Validasi</th>
                </tr>
              </thead>
              <tbody>
                {vocabulary.map((v) => (
                  <tr key={v.id} className="border-b border-[#E7E5E0]/60">
                    <td className="py-2.5 pr-4 font-mono font-semibold">{v.gloss}</td>
                    <td className="py-2.5 pr-4">{v.categoryLabel}</td>
                    <td className="py-2.5 pr-4">{v.region}</td>
                    <td className="py-2.5">{v.validationStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'variants' && (
          <div className="space-y-2.5">
            {allVariants.map((vr) => (
              <div key={vr.id} className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0] text-xs flex justify-between gap-3">
                <div>
                  <div className="font-semibold">
                    {vr.parentGloss} : {vr.label}
                  </div>
                  <div className="text-[#595955]">
                    {vr.region} : {vr.source}
                  </div>
                </div>
                <span className="font-medium">{vr.validationStatus}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'categories' && (
          <div className="space-y-2 text-xs">
            {flattenedCats.map((c) => (
              <div
                key={c.id}
                style={{ paddingLeft: `${c.depth * 18}px` }}
                className="py-1.5 border-b border-[#E7E5E0]/50"
              >
                <span className="font-mono text-[#595955] mr-2">[{c.id}]</span>
                <span className="font-medium">{c.label}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'regions' && (
          <ul className="space-y-2 text-xs">
            {REGION_FILTERS.map((r) => (
              <li key={r} className="p-2.5 rounded-lg bg-[#F8F7F4] border border-[#E7E5E0]">
                {r}
              </li>
            ))}
          </ul>
        )}

        {tab === 'reports' && (
          <div className="space-y-2.5 text-xs">
            {reports.length === 0 ? (
              <p className="text-[#595955]">Belum ada laporan ketidaksesuaian dari pengguna.</p>
            ) : (
              reports.map((rep) => (
                <div key={rep.id} className="p-3.5 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                  <div className="font-semibold">
                    Kosakata: {rep.vocabulary_id ?? 'Umum'} ({rep.status})
                  </div>
                  <p className="text-[#343432] mt-1">{rep.reason}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'audit' && (
          <div className="space-y-2 text-xs">
            {auditLogs.length === 0 ? (
              <p className="text-[#595955]">Belum ada entri log audit tercatat.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-[#F8F7F4] border border-[#E7E5E0]">
                  <span className="font-mono text-[#595955]">{log.timestamp}</span> :{' '}
                  <strong>{log.actor}</strong> ({log.role}) : {log.action} ({log.target})
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
