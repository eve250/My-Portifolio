import { useEffect, useState } from 'react';
import { ImagePlus, Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { deleteItem, saveItem } from '../lib/api';
import { useContent } from '../context/ContentContext';
import { BTN_GHOST, BTN_ICON, BTN_PRIMARY, CARD, FIELD, INPUT, LABEL, Notice } from './ui.jsx';

function defaultFor(field) {
  if (field.default !== undefined) return field.default;
  if (field.type === 'number') return 0;
  if (field.type === 'select') return field.options?.[0] ?? '';
  if (field.type === 'color') return '#DE6449';
  if (field.type === 'links') return [];
  return '';
}

function buildDraft(fields, source) {
  const draft = {};
  for (const field of fields) {
    if (field.type === 'image') continue;
    const value = source ? source[field.key] : undefined;
    if (field.type === 'links') {
      draft[field.key] = Array.isArray(value)
        ? value.map((l) => ({ label: l?.label || '', url: l?.url || '' }))
        : [];
      continue;
    }
    draft[field.key] =
      value === undefined || value === null ? defaultFor(field) : field.type === 'number' ? Number(value) : value;
  }
  return draft;
}

function LinksList({ label, items = [], onChange }) {
  const update = (i, key, value) =>
    onChange(items.map((item, idx) => (idx === i ? { ...item, [key]: value } : item)));

  return (
    <div>
      <span className={LABEL}>{label}</span>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              className={`${FIELD} w-[130px] shrink-0`}
              value={item.label}
              placeholder="Label"
              aria-label={`Link label ${i + 1}`}
              onChange={(e) => update(i, 'label', e.target.value)}
            />
            <input
              className={`${FIELD} min-w-0 flex-1`}
              value={item.url}
              placeholder="https://github.com/…"
              aria-label={`Link url ${i + 1}`}
              onChange={(e) => update(i, 'url', e.target.value)}
            />
            <button
              type="button"
              aria-label={`Remove link ${i + 1}`}
              title="Remove"
              className={BTN_ICON}
              onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...items, { label: '', url: '' }])}
        className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-muted transition hover:border-primary/40 hover:text-primary"
      >
        <Plus size={13} /> Add link
      </button>
      <p className="mt-1.5 text-[10.5px] text-muted">
        Shown as buttons in the project popup. Leave the label empty to show the URL domain.
      </p>
    </div>
  );
}

export default function ItemsManager({ resource, singular, fields, emptyText }) {
  const { profile, refresh } = useContent();
  const items = profile[resource] || [];
  const hasImage = fields.some((f) => f.type === 'image');

  const [modal, setModal] = useState(null); // null | 'new' | item
  const [draft, setDraft] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!imageFile) {
      setImageUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(imageFile);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  function openNew() {
    setDraft(buildDraft(fields, { order: items.length }));
    setImageFile(null);
    setRemoveImage(false);
    setError('');
    setModal('new');
  }

  function openEdit(item) {
    setDraft(buildDraft(fields, item));
    setImageFile(null);
    setRemoveImage(false);
    setError('');
    setModal(item);
  }

  function close() {
    if (busy) return;
    setModal(null);
    setError('');
  }

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const payload = {};
      for (const field of fields) {
        if (field.type === 'image') continue;
        const raw = draft[field.key];
        if (field.type === 'links') {
          payload[field.key] = (raw || [])
            .map((l) => ({ label: (l.label || '').trim(), url: (l.url || '').trim() }))
            .filter((l) => l.url);
          continue;
        }
        payload[field.key] = field.type === 'number' ? Number(raw) || 0 : raw;
      }
      if (hasImage) {
        if (imageFile) payload.image = imageFile;
        else if (removeImage) payload.image = null;
      }
      const id = modal && modal !== 'new' ? modal.id : undefined;
      await saveItem(resource, id, payload);
      await refresh();
      setModal(null);
      setNotice(id ? `${singular} updated.` : `${singular} added.`);
    } catch (err) {
      setError(err.message || `Could not save the ${singular.toLowerCase()}.`);
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(item) {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
    setNotice('');
    try {
      await deleteItem(resource, item.id);
      await refresh();
      setNotice(`${singular} deleted.`);
    } catch (err) {
      setNotice('');
      setError(err.message || 'Could not delete the item.');
    }
  }

  const previewImage = imageUrl || (modal && modal !== 'new' ? modal.image : '');
  const metaOf = (item) => [item.category, item.stack, item.when, item.place].filter(Boolean).join(' · ');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-bold tracking-tight">{singular}s</h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            Changes appear on the public site as soon as you save.
          </p>
        </div>
        <button type="button" onClick={openNew} className={BTN_PRIMARY}>
          <Plus size={15} /> Add {singular.toLowerCase()}
        </button>
      </div>

      <Notice kind="success">{notice}</Notice>
      {error && !modal && <Notice>{error}</Notice>}

      {items.length === 0 ? (
        <div className={`${CARD} text-center text-[12px] text-muted`}>
          {emptyText || `No ${singular.toLowerCase()}s yet. Add your first one.`}
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-[0_4px_18px_rgba(43,20,16,.04)]"
            >
              {hasImage && (
                <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-bg text-[10px] font-semibold uppercase tracking-wider text-muted">
                  {item.image ? (
                    <img src={item.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span style={{ color: item.from || item.color }}>{item.icon || 'image'}</span>
                  )}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[13px] font-semibold">{item.title || '(untitled)'}</h3>
                  <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-muted">
                    order {item.order}
                  </span>
                </div>
                {metaOf(item) && <p className="mt-0.5 text-[11px] text-muted">{metaOf(item)}</p>}
                {item.text && <p className="mt-0.5 line-clamp-2 text-[11px] text-muted">{item.text}</p>}
                {item.description && (
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-muted">{item.description}</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label={`Edit ${item.title}`}
                  className={BTN_ICON}
                  onClick={() => openEdit(item)}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${item.title}`}
                  className={`${BTN_ICON} hover:border-[#FCA5A5] hover:text-[#B91C1C]`}
                  onClick={() => onDelete(item)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {modal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2B1216]/60 p-4 backdrop-blur-sm"
          onClick={close}
        >
          <form
            onSubmit={onSubmit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-3xl border border-line bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
              <h3 className="text-[14px] font-bold">
                {modal === 'new' ? `Add ${singular.toLowerCase()}` : `Edit ${singular.toLowerCase()}`}
              </h3>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2 text-muted transition hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 px-6 py-5">
              {fields.map((field) => {
                if (field.type === 'links') {
                  return (
                    <LinksList
                      key={field.key}
                      label={field.label || 'Links'}
                      items={draft[field.key] || []}
                      onChange={(links) => setDraft((d) => ({ ...d, [field.key]: links }))}
                    />
                  );
                }

                if (field.type === 'image') {
                  return (
                    <div key={field.key}>
                      <span className={LABEL}>{field.label || 'Image'}</span>
                      <div className="flex flex-wrap items-center gap-3">
                        {previewImage && (
                          <img
                            src={previewImage}
                            alt=""
                            className="h-20 w-28 rounded-xl border border-line object-cover"
                          />
                        )}
                        <label className={`${BTN_GHOST} cursor-pointer`}>
                          <ImagePlus size={14} /> {previewImage ? 'Replace image' : 'Upload image'}
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              setImageFile(e.target.files?.[0] || null);
                              setRemoveImage(false);
                            }}
                          />
                        </label>
                        {imageFile && (
                          <button
                            type="button"
                            className="text-[11px] font-medium text-muted underline transition hover:text-ink"
                            onClick={() => setImageFile(null)}
                          >
                            Undo selection
                          </button>
                        )}
                      </div>
                      {modal !== 'new' && modal.image && !imageFile && (
                        <label className="mt-2 flex items-center gap-2 text-[11.5px] text-muted">
                          <input
                            type="checkbox"
                            checked={removeImage}
                            onChange={(e) => setRemoveImage(e.target.checked)}
                            className="h-4 w-4 accent-[#DE6449]"
                          />
                          Remove image (use the gradient + icon instead)
                        </label>
                      )}
                      <p className="mt-1.5 text-[10.5px] text-muted">
                        Optional. Without an image the card shows a gradient with an icon.
                      </p>
                    </div>
                  );
                }

                const value = draft[field.key] ?? '';
                const onChange = (e) =>
                  setDraft((d) => ({ ...d, [field.key]: e.target.value }));
                return (
                  <label key={field.key} className="block">
                    <span className={LABEL}>{field.label}</span>
                    {field.type === 'textarea' ? (
                      <textarea
                        rows={field.rows || 3}
                        className={INPUT}
                        value={value}
                        placeholder={field.placeholder}
                        required={field.required}
                        onChange={onChange}
                      />
                    ) : field.type === 'select' ? (
                      <select className={INPUT} value={value} onChange={onChange}>
                        {(field.options || []).map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'color' ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={value || '#DE6449'}
                          onChange={onChange}
                          className="h-10 w-14 shrink-0 cursor-pointer rounded-lg border border-line bg-bg p-1"
                        />
                        <input
                          className={INPUT}
                          value={value}
                          onChange={onChange}
                          placeholder="#DE6449"
                        />
                      </div>
                    ) : field.type === 'number' ? (
                      <input
                        type="number"
                        className={INPUT}
                        value={value}
                        onChange={onChange}
                        placeholder={field.placeholder}
                      />
                    ) : (
                      <input
                        type="text"
                        className={INPUT}
                        value={value}
                        placeholder={field.placeholder}
                        required={field.required}
                        onChange={onChange}
                      />
                    )}
                  </label>
                );
              })}

              <Notice>{error}</Notice>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-line px-6 py-4">
              <button type="button" onClick={close} disabled={busy} className={BTN_GHOST}>
                Cancel
              </button>
              <button type="submit" disabled={busy} className={BTN_PRIMARY}>
                {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {busy ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
