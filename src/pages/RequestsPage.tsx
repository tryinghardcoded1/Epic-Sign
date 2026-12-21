import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CloudUpload,
  Download,
  Inbox,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { RequestStatus, StoredQuoteRequest } from '../types/site';
import { INDUSTRY_LABELS, PRODUCT_LABELS, SERVICE_LABELS } from '../utils/quoteDraft';
import { formatPrintLineSize } from '../utils/printShop';
import { getPrintProductById } from '../data/printShopData';
import { CloudMediaManager } from '../components/CloudMediaManager';

interface RequestSummaryItem {
  id: string;
  reference: string;
  status: RequestStatus;
  service: string;
  contactName: string;
  businessName: string;
  attachmentCount: number;
  printItemCount: number;
  createdAt: string;
  updatedAt: string;
}

const STATUS_OPTIONS: RequestStatus[] = ['New', 'Reviewing', 'Quoted', 'Closed'];

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function RequestsPage() {
  const [activeTab, setActiveTab] = useState<'inbox' | 'media'>(() => {
    if (typeof window === 'undefined') return 'inbox';
    const params = new URLSearchParams(window.location.search);
    return params.get('tab') === 'media' ? 'media' : 'inbox';
  });

  const [items, setItems] = useState<RequestSummaryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState('');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<StoredQuoteRequest | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const [editStatus, setEditStatus] = useState<RequestStatus>('New');
  const [noteInput, setNoteInput] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const fetchList = useCallback(
    async (targetPage: number, q: string, status: string) => {
      setListLoading(true);
      setListError('');
      try {
        const params = new URLSearchParams();
        params.set('page', String(targetPage));
        params.set('pageSize', String(pageSize));
        if (q.trim()) params.set('search', q.trim());
        if (status && status !== 'All') params.set('status', status);

        const res = await fetch(`/api/admin/requests?${params.toString()}`);
        if (!res.ok) {
          setListError('Could not load quote requests.');
          return;
        }
        const data = (await res.json()) as {
          items: RequestSummaryItem[];
          total: number;
        };
        setItems(data.items || []);
        setTotal(data.total || 0);
      } catch {
        setListError('Network error while loading requests.');
      } finally {
        setListLoading(false);
      }
    },
    [pageSize],
  );

  const fetchDetail = useCallback(async (id: string) => {
    setDetailLoading(true);
    setDetailError('');
    setSaveMessage('');
    try {
      const res = await fetch(`/api/admin/requests/${encodeURIComponent(id)}`);
      if (!res.ok) {
        setDetailError('Could not load request details.');
        return;
      }
      const data = (await res.json()) as StoredQuoteRequest;
      setDetail(data);
      setEditStatus(data.status);
    } catch {
      setDetailError('Network error while loading request details.');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchList(page, searchQuery, statusFilter);
  }, [page, searchQuery, statusFilter, fetchList]);

  useEffect(() => {
    if (!selectedId) return;
    void fetchDetail(selectedId);
  }, [selectedId, fetchDetail]);

  async function handleSaveUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!detail) return;
    setSavingUpdate(true);
    setSaveMessage('');
    setDetailError('');
    try {
      const res = await fetch(`/api/admin/requests/${encodeURIComponent(detail.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          note: noteInput.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        setDetailError(errData.error || 'Failed to update request.');
        return;
      }
      const updated = (await res.json()) as StoredQuoteRequest;
      setDetail(updated);
      setNoteInput('');
      setSaveMessage('Saved changes.');
      void fetchList(page, searchQuery, statusFilter);
    } catch {
      setDetailError('Connection error while saving update.');
    } finally {
      setSavingUpdate(false);
    }
  }

  async function handleDownloadAttachment(reqId: string, attId: string, filename: string) {
    try {
      const res = await fetch(
        `/api/admin/requests/${encodeURIComponent(reqId)}/attachments/${encodeURIComponent(attId)}`,
      );
      if (!res.ok) {
        setDetailError('Could not download attachment.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setDetailError('Download interrupted. Please try again.');
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <main id="main" tabIndex={-1} className="outline-none bg-[#EEF5F9] min-h-[75vh] py-12 lg:py-16">
      <div className="epic-container">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
              {activeTab === 'media' ? 'SITE MEDIA & HERO VIDEO' : 'QUOTE REQUESTS'}
            </p>
            <h1 className="text-[36px] md:text-[42px] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#071D3D]">
              {activeTab === 'media' ? 'Media & hero video' : 'Review quote requests'}
            </h1>
          </div>
          {activeTab === 'inbox' && (
            <button
              type="button"
              onClick={() => fetchList(page, searchQuery, statusFilter)}
              className="h-[40px] px-4 bg-white border border-[#CBD5E1] rounded-[4px] text-[13px] font-bold text-[#071D3D] hover:bg-[#EEF5F9] inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw size={14} aria-hidden="true" />
              Refresh
            </button>
          )}
        </div>

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Workspace sections"
          className="mb-8 flex flex-wrap gap-2 border-b border-[#DCE5EE] pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'inbox'}
            onClick={() => setActiveTab('inbox')}
            className={`inline-flex items-center gap-2 h-[40px] px-4 rounded-[4px] text-[13px] font-bold cursor-pointer transition-colors ${
              activeTab === 'inbox'
                ? 'bg-[#071D3D] text-white'
                : 'bg-white border border-[#DCE5EE] text-[#071D3D] hover:bg-[#DCE5EE]/40'
            }`}
          >
            <Inbox size={15} aria-hidden="true" />
            <span>Quote Inbox</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'media'}
            onClick={() => setActiveTab('media')}
            className={`inline-flex items-center gap-2 h-[40px] px-4 rounded-[4px] text-[13px] font-bold cursor-pointer transition-colors ${
              activeTab === 'media'
                ? 'bg-[#071D3D] text-white'
                : 'bg-white border border-[#DCE5EE] text-[#071D3D] hover:bg-[#DCE5EE]/40'
            }`}
          >
            <CloudUpload size={15} aria-hidden="true" />
            <span>Media &amp; Hero Video</span>
          </button>
        </div>

        {activeTab === 'media' ? (
          <CloudMediaManager />
        ) : (
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white border border-[#DCE5EE] rounded-[4px] p-4 flex flex-col md:flex-row md:items-center gap-4">
              <div className="relative flex-1 max-w-[420px]">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52677B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search quote requests"
                  placeholder="Search by reference, name, business, or service"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  className="w-full h-[40px] pl-9 pr-3 border border-[#CBD5E1] rounded-[4px] text-[13px] text-[#071D3D] focus:border-[#0C65B5]"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <label htmlFor="admin-status-filter" className="text-[13px] font-bold text-[#071D3D]">
                  Status
                </label>
                <select
                  id="admin-status-filter"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-[40px] px-3 border border-[#CBD5E1] rounded-[4px] text-[13px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                >
                  <option value="All">All</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {listError && (
              <div
                role="alert"
                className="bg-[#FEF2F2] border border-[#991B1B]/40 text-[#991B1B] px-4 py-3 rounded-[4px] text-[13px] font-bold flex items-center gap-2"
              >
                <AlertCircle size={15} aria-hidden="true" />
                {listError}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* List Column */}
              <div className="lg:col-span-5 bg-white border border-[#DCE5EE] rounded-[4px] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#DCE5EE] flex items-center justify-between">
                  <h2 className="text-[14px] font-bold text-[#071D3D]">
                    Requests ({total})
                  </h2>
                  <span className="text-[12px] text-[#52677B]">Newest first</span>
                </div>

                {listLoading ? (
                  <p className="p-6 text-[14px] text-[#52677B]">Loading requests…</p>
                ) : items.length === 0 ? (
                  <p className="p-6 text-[14px] text-[#52677B]">
                    No quote requests match the current filter.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#DCE5EE]">
                    {items.map((row) => {
                      const active = selectedId === row.id;
                      return (
                        <li key={row.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(row.id)}
                            className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                              active ? 'bg-[#EEF5F9] border-l-4 border-[#0C65B5]' : 'hover:bg-[#EEF5F9]/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[12px] font-bold text-[#0C65B5] tabular-nums">
                                {row.reference}
                              </span>
                              <span className="text-[11px] font-bold uppercase tracking-[0.06em] border border-[#DCE5EE] bg-white px-2 py-0.5 text-[#071D3D] rounded-[3px]">
                                {row.status}
                              </span>
                            </div>
                            <p className="text-[15px] font-bold text-[#071D3D]">
                              {row.contactName}
                              {row.businessName ? ` — ${row.businessName}` : ''}
                            </p>
                            <p className="text-[13px] text-[#52677B]">
                              {SERVICE_LABELS[row.service] || row.service}
                              {row.printItemCount > 0 ? ` · ${row.printItemCount} print lines` : ''}
                              {row.attachmentCount > 0 ? ` · ${row.attachmentCount} files` : ''}
                            </p>
                            <p className="text-[11px] text-[#52677B] mt-1">
                              {formatDateTime(row.createdAt)}
                            </p>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {total > pageSize && (
                  <div className="px-5 py-3 border-t border-[#DCE5EE] flex items-center justify-between text-[13px]">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="font-bold text-[#0C65B5] disabled:text-[#94A3B8] cursor-pointer disabled:cursor-default"
                    >
                      Previous
                    </button>
                    <span className="text-[#52677B]">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="font-bold text-[#0C65B5] disabled:text-[#94A3B8] cursor-pointer disabled:cursor-default"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>

              {/* Detail Column */}
              <div className="lg:col-span-7 bg-white border border-[#DCE5EE] rounded-[4px] p-6">
                {!selectedId ? (
                  <p className="text-[14px] text-[#52677B] py-10">
                    Select a quote request from the list to review project details, print items,
                    attachments, status, and internal notes.
                  </p>
                ) : detailLoading ? (
                  <p className="text-[14px] text-[#52677B] py-10">Loading request details…</p>
                ) : detailError ? (
                  <p role="alert" className="text-[13px] font-bold text-[#991B1B]">
                    {detailError}
                  </p>
                ) : detail ? (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE5EE] pb-4">
                      <div>
                        <p className="text-[12px] font-bold text-[#0C65B5] tabular-nums mb-1">
                          {detail.reference}
                        </p>
                        <h2 className="text-[24px] font-bold text-[#071D3D]">
                          {detail.contactFields.name}
                          {detail.contactFields.businessName
                            ? ` — ${detail.contactFields.businessName}`
                            : ''}
                        </h2>
                        <p className="text-[12px] text-[#52677B] mt-1">
                          Submitted {formatDateTime(detail.createdAt)} · Updated{' '}
                          {formatDateTime(detail.updatedAt)}
                        </p>
                      </div>
                      <span className="border border-[#071D3D] px-3 py-1 text-[12px] font-bold uppercase tracking-[0.06em] text-[#071D3D] rounded-[3px]">
                        {detail.status}
                      </span>
                    </div>

                    {/* Contact */}
                    <section>
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0C65B5] mb-2">
                        Contact information
                      </h3>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[13px]">
                        {detail.contactFields.email && (
                          <>
                            <dt className="text-[#52677B]">Email</dt>
                            <dd className="text-[#071D3D] font-bold">
                              {detail.contactFields.email}
                            </dd>
                          </>
                        )}
                        <dt className="text-[#52677B]">Phone</dt>
                        <dd className="text-[#071D3D] font-bold">
                          {detail.contactFields.phone || '—'}
                        </dd>
                        <dt className="text-[#52677B]">Preferred method</dt>
                        <dd className="text-[#071D3D]">
                          {detail.contactFields.preferredMethod || '—'}
                        </dd>
                        {detail.contactFields.notes && (
                          <>
                            <dt className="text-[#52677B]">Contact notes</dt>
                            <dd className="text-[#071D3D]">{detail.contactFields.notes}</dd>
                          </>
                        )}
                      </dl>
                    </section>

                    {/* Project Scope */}
                    <section className="border-t border-[#DCE5EE] pt-5">
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0C65B5] mb-2">
                        Project details
                      </h3>
                      <p className="text-[14px] font-bold text-[#071D3D] mb-2">
                        {SERVICE_LABELS[detail.service] || detail.service}
                        {detail.product
                          ? ` · ${PRODUCT_LABELS[detail.product] || detail.product}`
                          : ''}
                        {detail.industry
                          ? ` · ${INDUSTRY_LABELS[detail.industry] || detail.industry}`
                          : ''}
                      </p>
                      <p className="text-[14px] leading-[1.6] text-[#071D3D] bg-[#EEF5F9] p-4 rounded-[4px] mb-4 whitespace-pre-wrap">
                        {detail.projectFields.description}
                      </p>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[13px]">
                        {Object.entries(detail.projectFields).map(([k, v]) => {
                          if (k === 'description' || !v) return null;
                          return (
                            <div key={k} className="contents">
                              <dt className="text-[#52677B] capitalize">
                                {k.replace(/([A-Z])/g, ' $1')}
                              </dt>
                              <dd className="text-[#071D3D]">{String(v)}</dd>
                            </div>
                          );
                        })}
                      </dl>
                    </section>

                    {/* Print Shop items */}
                    {detail.printItems.length > 0 && (
                      <section className="border-t border-[#DCE5EE] pt-5">
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0C65B5] mb-3">
                          Itemized Print Shop order ({detail.printItems.length})
                        </h3>
                        <ul className="space-y-2.5 text-[13px]">
                          {detail.printItems.map((line) => {
                            const def = getPrintProductById(line.productId);
                            return (
                              <li
                                key={line.id}
                                className="border border-[#DCE5EE] bg-[#EEF5F9] px-4 py-3 rounded-[4px]"
                              >
                                <p className="font-bold text-[#071D3D]">
                                  {line.productName} · Qty {line.quantity}
                                </p>
                                <p className="text-[#52677B]">
                                  Size: {formatPrintLineSize(line)}
                                  {def?.selectFields
                                    .map(
                                      (f) =>
                                        ` · ${f.label}: ${line.options[f.key] ?? f.defaultValue}`,
                                    )
                                    .join('')}
                                </p>
                                {line.notes && (
                                  <p className="text-[#52677B] mt-1">Notes: {line.notes}</p>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    )}

                    {/* Attachments */}
                    <section className="border-t border-[#DCE5EE] pt-5">
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0C65B5] mb-2">
                        Attachments ({detail.attachments.length})
                      </h3>
                      {detail.attachments.length === 0 ? (
                        <p className="text-[13px] text-[#52677B]">No files uploaded.</p>
                      ) : (
                        <ul className="divide-y divide-[#DCE5EE] border border-[#DCE5EE] rounded-[4px]">
                          {detail.attachments.map((att) => (
                            <li
                              key={att.id}
                              className="px-4 py-3 flex items-center justify-between gap-4 text-[13px]"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-[#071D3D] truncate">
                                  {att.displayName}
                                </p>
                                <p className="text-[12px] text-[#52677B]">
                                  {att.verifiedMime} · {formatBytes(att.byteCount)}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDownloadAttachment(detail.id, att.id, att.displayName)
                                }
                                className="inline-flex items-center gap-1.5 h-[36px] px-3.5 border border-[#071D3D] rounded-[4px] text-[12px] font-bold text-[#071D3D] hover:bg-[#EEF5F9] cursor-pointer shrink-0"
                              >
                                <Download size={13} aria-hidden="true" />
                                Download
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>

                    {/* Status & Notes Form */}
                    <form
                      onSubmit={handleSaveUpdate}
                      className="border-t border-[#DCE5EE] pt-5 space-y-4"
                    >
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0C65B5]">
                        Update status &amp; note
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="detail-status-select"
                            className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                          >
                            Status
                          </label>
                          <select
                            id="detail-status-select"
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as RequestStatus)}
                            className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="detail-private-note"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Add note
                        </label>
                        <textarea
                          id="detail-private-note"
                          rows={2}
                          value={noteInput}
                          onChange={(e) => setNoteInput(e.target.value)}
                          placeholder="Internal review note."
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[4px] text-[13px] text-[#071D3D] focus:border-[#0C65B5]"
                        />
                      </div>
                      <div className="flex items-center gap-4">
                        <button
                          type="submit"
                          disabled={savingUpdate}
                          className="h-[42px] px-5 bg-[#0C65B5] hover:bg-[#095294] disabled:bg-[#52677B] text-white text-[13px] font-bold rounded-[5px] cursor-pointer"
                        >
                          {savingUpdate ? 'Saving…' : 'Save update'}
                        </button>
                        {saveMessage && (
                          <span role="status" className="text-[13px] font-bold text-[#0C65B5]">
                            {saveMessage}
                          </span>
                        )}
                      </div>
                    </form>

                    {/* Activity Log */}
                    {detail.adminEvents.length > 0 && (
                      <section className="border-t border-[#DCE5EE] pt-5">
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0C65B5] mb-3">
                          Activity
                        </h3>
                        <ul className="space-y-2 text-[13px]">
                          {detail.adminEvents
                            .slice()
                            .reverse()
                            .map((evt) => (
                              <li
                                key={evt.id}
                                className="border-l-2 border-[#DCE5EE] pl-3 py-1"
                              >
                                <p className="text-[#071D3D] font-bold">
                                  {evt.action}{' '}
                                  <span className="font-normal text-[#52677B]">
                                    · {formatDateTime(evt.createdAt)}
                                  </span>
                                </p>
                                {evt.note && (
                                  <p className="text-[#52677B] mt-0.5 whitespace-pre-wrap">
                                    {evt.note}
                                  </p>
                                )}
                              </li>
                            ))}
                        </ul>
                      </section>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
