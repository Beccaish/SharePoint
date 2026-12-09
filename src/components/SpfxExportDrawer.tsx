import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SpfxSecurityConfig } from '../types/portal';
import { generateSpfxFiles, generateStandaloneHtmlSnapshot } from '../utils/spfxGenerator';
import { buildZipBlob } from '../utils/zipBuilder';

interface SpfxExportDrawerProps {
  open: boolean;
  onClose: () => void;
  config: SpfxSecurityConfig;
  onChangeConfig: (next: SpfxSecurityConfig) => void;
}

export const SpfxExportDrawer: React.FC<SpfxExportDrawerProps> = ({
  open,
  onClose,
  config,
  onChangeConfig,
}) => {
  const files = useMemo(() => generateSpfxFiles(config), [config]);
  const [activeFileId, setActiveFileId] = useState<string>('package-solution');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const activeFile = files.find((f) => f.id === activeFileId) ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in restricted frames
    }
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSpfxZip = () => {
    const blob = buildZipBlob(files.map((f) => ({ path: f.path, content: f.content })));
    triggerDownload(blob, 'my-fresh-spfx-secure-source.zip');
  };

  const handleDownloadHtmlPreview = () => {
    const html = generateStandaloneHtmlSnapshot(config.siteBrandName);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerDownload(blob, 'my-fresh-inline-preview.html');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="SPFx Secure Package Export"
    >
      <div className="w-full max-w-3xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Drawer Header */}
        <div className="bg-[#251D3A] text-white px-6 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-md bg-[#A8007B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold truncate">
                Secure SPFx Package Builder &amp; Export
              </h2>
              <p className="text-xs text-slate-300 truncate">
                Hardened for SharePoint Online Tenant App Catalog &amp; Strict CSP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded hover:bg-white/10 flex items-center justify-center shrink-0"
            aria-label="Close SPFx export drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Verified Security Controls */}
          <div className="bg-[#F8F7FA] border border-slate-200 rounded-md p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1F1D2B] mb-3">
              <Lock className="w-4 h-4 text-[#A8007B]" />
              <span>Verified SPFx Security Safeguards</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>No Custom Script Required</strong> (<code>requiresCustomScript: false</code>)
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Zero External CDNs</strong> (assets &amp; SCSS bundled inside <code>.sppkg</code>)
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>XSS-Safe JSX Bindings</strong> (zero <code>innerHTML</code> / <code>eval()</code>)
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>URL Allowlist</strong> (blocks <code>javascript:</code> &amp; <code>data:</code> links)
                </span>
              </div>
            </div>
          </div>

          {/* Hardening Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-start gap-3 p-3.5 rounded-md border border-slate-200 hover:border-[#A8007B]/50 cursor-pointer">
              <input
                type="checkbox"
                checked={config.domainIsolated}
                onChange={(e) =>
                  onChangeConfig({ ...config, domainIsolated: e.target.checked })
                }
                className="mt-1 accent-[#A8007B]"
              />
              <div>
                <p className="text-xs font-semibold text-[#1F1D2B]">
                  Domain Isolation (Recommended)
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Sets <code>isDomainIsolated: true</code> so SharePoint runs this web part in an isolated app domain iframe.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-md border border-slate-200 hover:border-[#A8007B]/50 cursor-pointer">
              <input
                type="checkbox"
                checked={config.enableGraphRead}
                onChange={(e) =>
                  onChangeConfig({ ...config, enableGraphRead: e.target.checked })
                }
                className="mt-1 accent-[#A8007B]"
              />
              <div>
                <p className="text-xs font-semibold text-[#1F1D2B]">
                  Least-Privilege Graph Read Scopes
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Requests only <code>User.Read</code> &amp; <code>Sites.Read.All</code> in App Catalog (leave unchecked for zero Graph permissions).
                </p>
              </div>
            </label>
          </div>

          {/* Data Source Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-md border border-slate-200 bg-white">
            <div>
              <p className="text-xs font-semibold text-[#1F1D2B]">SharePoint Data Binding Mode</p>
              <p className="text-[11px] text-slate-500">
                Choose live same-origin <code>SPHttpClient</code> REST calls or static sample preview.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() =>
                  onChangeConfig({ ...config, dataSource: 'sharepoint-rest' })
                }
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  config.dataSource === 'sharepoint-rest'
                    ? 'bg-white text-[#A8007B] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                SPHttpClient REST
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeConfig({ ...config, dataSource: 'static-preview' })
                }
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  config.dataSource === 'static-preview'
                    ? 'bg-white text-[#A8007B] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Static Preview
              </button>
            </div>
          </div>

          {/* Code Inspector */}
          <div className="border border-slate-200 rounded-md overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto">
                {files.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setActiveFileId(file.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activeFile.id === file.id
                        ? 'bg-[#A8007B] text-white'
                        : 'text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {file.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-medium text-[#1F1D2B] whitespace-nowrap shrink-0"
              >
                {copiedId === activeFile.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="bg-[#1B1829] text-slate-100 p-4 overflow-x-auto max-h-72">
              <p className="text-[11px] text-slate-400 font-mono mb-2">{activeFile.path}</p>
              <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                <code>{activeFile.content}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadHtmlPreview}
            className="flex items-center gap-2 px-4 py-2 rounded border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-[#1F1D2B] transition-colors"
          >
            <FileCode2 className="w-4 h-4 text-[#A8007B]" />
            <span>Download Inline HTML Preview (.html)</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadSpfxZip}
            className="flex items-center gap-2 px-5 py-2 rounded bg-[#A8007B] hover:bg-[#8B0066] text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Download Secure SPFx Source (.zip)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
