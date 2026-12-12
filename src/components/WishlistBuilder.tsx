'use client';

import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Link as LinkIcon,
  Pencil,
  Plus,
  Sparkles,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MAX_WISHLIST_ITEMS,
  WISHLIST_CATEGORIES,
  type WishlistCategory,
  type WishlistItem,
} from '@/lib/types';
import { QUICK_IDEA_CHIPS, type QuickIdeaChip } from '@/lib/ui-helpers';
import { FESTIVE_CATEGORY_DARK, HollySprigSvg } from '@/components/HolidayIcons';

interface WishlistBuilderProps {
  partyCode: string;
  items: WishlistItem[];
  onItemsChange: (items: WishlistItem[]) => void;
}

export default function WishlistBuilder({
  partyCode,
  items,
  onItemsChange,
}: WishlistBuilderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WishlistCategory>('Surprise Me');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Editing item state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] =
    useState<WishlistCategory>('Surprise Me');
  const [editUrl, setEditUrl] = useState('');
  const [editNote, setEditNote] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const remaining = MAX_WISHLIST_ITEMS - items.length;
  const progressPct = Math.min(
    100,
    Math.round((items.length / MAX_WISHLIST_ITEMS) * 100)
  );

  const encouragement =
    items.length === MAX_WISHLIST_ITEMS
      ? 'Nice list complete! Santa has 20 stellar clues.'
      : items.length >= 10
        ? 'Halfway down the chimney! Keep adding favorites.'
        : items.length >= 3
          ? 'Looking cozy! Add a few more ideas for your Santa.'
          : "Santa's elves need a few more clues!";

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmed = title.trim();
    if (!trimmed) return;
    if (items.length >= MAX_WISHLIST_ITEMS) {
      setError(`Maximum ${MAX_WISHLIST_ITEMS} wishes reached.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/party/${partyCode}/wishlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: trimmed,
          category,
          url: url.trim() || null,
          note: note.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Could not add wish.');
        setSubmitting(false);
        return;
      }

      onItemsChange([...items, json.item]);
      setTitle('');
      setUrl('');
      setNote('');
      setSubmitting(false);
      inputRef.current?.focus();
    } catch {
      setError('Network error while adding wish.');
      setSubmitting(false);
    }
  }

  function handleChipClick(chip: QuickIdeaChip) {
    setTitle(chip.template);
    setCategory(chip.category);
    setDrawerOpen(true);
    setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 30);
  }

  function startEdit(item: WishlistItem) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditUrl(item.url ?? '');
    setEditNote(item.note ?? '');
    setError(null);
  }

  async function handleSaveEdit(itemId: string) {
    setError(null);
    if (!editTitle.trim()) {
      setError('Gift title cannot be empty.');
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch(`/api/party/${partyCode}/wishlist/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          category: editCategory,
          url: editUrl.trim() || null,
          note: editNote.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? 'Could not update wish.');
        setSavingEdit(false);
        return;
      }

      onItemsChange(
        items.map((item) => (item.id === itemId ? json.item : item))
      );
      setEditingId(null);
    } catch {
      setError('Network error while saving edit.');
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(itemId: string) {
    setError(null);
    const previous = items;
    onItemsChange(items.filter((item) => item.id !== itemId));

    try {
      const res = await fetch(`/api/party/${partyCode}/wishlist/${itemId}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        onItemsChange(previous);
        const json = await res.json();
        setError(json.error ?? 'Could not delete wish.');
      }
    } catch {
      onItemsChange(previous);
      setError('Network error while deleting wish.');
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;

    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    onItemsChange(reordered);

    try {
      await fetch(`/api/party/${partyCode}/wishlist/reorder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: reordered.map((i) => i.id) }),
      });
    } catch {
      // Keep UI responsive; next fetch syncs if needed
    }
  }

  return (
    <div className="space-y-5">
      {/* Candy-Cane Progress Header */}
      <section className="pine-card rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="font-hand text-xl text-[#F6D78E] leading-none block">
              Dear Santa...
            </span>
            <h2 className="font-display text-xl font-bold text-[#FDF6E7] flex items-center gap-2 mt-0.5">
              <span>Your Letter to Santa</span>
              <HollySprigSvg className="h-4 w-4" />
            </h2>
            <p className="text-xs text-[#D9CCB4] mt-0.5">{encouragement}</p>
          </div>
          <div className="text-right shrink-0">
            <span className="font-mono text-2xl font-bold text-[#F6D78E]">
              {items.length}
            </span>
            <span className="font-mono text-sm text-[#D9CCB4]">
              /{MAX_WISHLIST_ITEMS}
            </span>
            <div className="text-[10px] uppercase tracking-wider text-[#D9CCB4]/80">
              Wishes Added
            </div>
          </div>
        </div>

        <div className="h-3 w-full rounded-full bg-[#061812] border border-[#E5B85B]/30 overflow-hidden p-0.5">
          <div
            className="candy-cane-fill h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#D9CCB4]">
          <span>
            {remaining === 0
              ? 'Full 20/20 Nice List ready!'
              : `${remaining} ${remaining === 1 ? 'wish' : 'wishes'} left — syncs live to your Santa`}
          </span>
          <span className="hidden sm:inline">Press Enter to quick-add</span>
        </div>
      </section>

      {/* Quick-Add Bar + Idea Gift-Tag Chips */}
      <form
        onSubmit={handleAdd}
        className="pine-card rounded-3xl p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            maxLength={120}
            disabled={items.length >= MAX_WISHLIST_ITEMS}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              items.length >= MAX_WISHLIST_ITEMS
                ? '20/20 wishes added — delete one to add more'
                : 'Add a wish (e.g. Matcha whisk set, size L hoodie)...'
            }
            className="flex-1 min-w-0 rounded-xl border border-[#E5B85B]/30 bg-[#061812]/85 px-3.5 py-3 text-sm sm:text-base text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:border-[#E5B85B] focus:outline-none disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={
              submitting || !title.trim() || items.length >= MAX_WISHLIST_ITEMS
            }
            className="santa-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-bold text-[#FDF6E7] disabled:opacity-45 min-h-[46px] shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#F6D78E]" />
            <span>Add Wish</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D9CCB4] hover:text-[#FDF6E7] transition-colors cursor-pointer min-h-[32px]"
          >
            {drawerOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-[#E5B85B]" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-[#E5B85B]" />
            )}
            <span>
              {drawerOpen
                ? 'Hide category, link & note'
                : `Add details (${category}${url || note ? ' • customized' : ''})`}
            </span>
          </button>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${FESTIVE_CATEGORY_DARK[category]}`}
          >
            {category}
          </span>
        </div>

        <AnimatePresence>
          {drawerOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-2.5 border-t border-[#E5B85B]/20 space-y-3">
                {/* Category Pills */}
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#F6D78E]">
                    Category
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {WISHLIST_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                          category === cat
                            ? FESTIVE_CATEGORY_DARK[cat] + ' ring-1 ring-[#F6D78E]/60'
                            : 'border-[#E5B85B]/20 bg-[#061812]/60 text-[#D9CCB4] hover:text-[#FDF6E7]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Product URL & Note */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#E5B85B]" />
                    <input
                      type="text"
                      maxLength={500}
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="Optional product link (URL)"
                      className="w-full rounded-xl border border-[#E5B85B]/25 bg-[#061812]/80 pl-8 pr-3 py-2.5 text-xs text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:border-[#E5B85B] focus:outline-none"
                    />
                  </div>

                  <div className="relative">
                    <StickyNote className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#E5B85B]" />
                    <input
                      type="text"
                      maxLength={240}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Size, color, or hint"
                      className="w-full rounded-xl border border-[#E5B85B]/25 bg-[#061812]/80 pl-8 pr-3 py-2.5 text-xs text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:border-[#E5B85B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cream-and-Gold Gift Tag Idea Chips */}
        {items.length < MAX_WISHLIST_ITEMS && (
          <div className="pt-2.5 border-t border-[#E5B85B]/20 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#D9CCB4]">
              <Sparkles className="h-3 w-3 text-[#F6D78E]" />
              <span>Writer&apos;s block? Tap a gift tag to pre-fill:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_IDEA_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => handleChipClick(chip)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5B85B] bg-[#FDF6E7] px-3 py-1 text-xs font-semibold text-[#0A241B] shadow-sm hover:bg-[#F6D78E] active:scale-95 transition-all cursor-pointer"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C81E2B]" />
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-[#E02433]/60 bg-[#C81E2B]/15 px-3 py-2 text-xs text-[#FDF6E7]">
            {error}
          </div>
        )}
      </form>

      {/* Wishlist Slip Cards */}
      <section className="space-y-2.5">
        {items.length === 0 ? (
          <div className="pine-card gold-stitched rounded-3xl p-8 text-center space-y-2">
            <p className="font-display text-base font-bold text-[#FDF6E7]">
              Your Letter to Santa is blank so far!
            </p>
            <p className="text-xs text-[#D9CCB4] max-w-sm mx-auto">
              Add a few snacks, cozy wearables, tech accessories, or tap a cream
              gift tag above so your Secret Santa picks something you&apos;ll love.
            </p>
          </div>
        ) : (
          items.map((item, idx) => {
            const isEditing = editingId === item.id;

            return (
              <div
                key={item.id}
                className="pine-card rounded-2xl p-3.5 sm:p-4 border-l-4 border-l-[#C81E2B] transition-all"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      maxLength={120}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-xl border border-[#E5B85B]/35 bg-[#061812]/90 px-3 py-2 text-sm text-[#FDF6E7] focus:border-[#E5B85B] focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {WISHLIST_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setEditCategory(cat)}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                            editCategory === cat
                              ? FESTIVE_CATEGORY_DARK[cat]
                              : 'border-[#E5B85B]/20 bg-[#061812]/60 text-[#D9CCB4]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        maxLength={500}
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        placeholder="Product link (optional)"
                        className="rounded-xl border border-[#E5B85B]/25 bg-[#061812]/80 px-3 py-2 text-xs text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:outline-none"
                      />
                      <input
                        type="text"
                        maxLength={240}
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder="Size, color, or note"
                        className="rounded-xl border border-[#E5B85B]/25 bg-[#061812]/80 px-3 py-2 text-xs text-[#FDF6E7] placeholder:text-[#D9CCB4]/45 focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5B85B]/25 px-3 py-1.5 text-xs text-[#D9CCB4] hover:text-[#FDF6E7] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => handleSaveEdit(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-[#FDF6E7] hover:bg-emerald-500 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{savingEdit ? 'Saving...' : 'Save'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#061812]/85 border border-[#E5B85B]/30 font-mono text-xs font-bold text-[#F6D78E] mt-0.5">
                      {idx + 1}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm sm:text-base font-semibold text-[#FDF6E7] break-words">
                          {item.title}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${FESTIVE_CATEGORY_DARK[item.category]}`}
                        >
                          {item.category}
                        </span>
                      </div>

                      {item.note && (
                        <p className="text-xs text-[#D9CCB4] break-words">
                          {item.note}
                        </p>
                      )}

                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5B85B]/35 bg-[#E5B85B]/10 px-2.5 py-1 text-xs font-semibold text-[#F6D78E] hover:bg-[#E5B85B]/20 transition-colors"
                        >
                          <span>Product link</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        aria-label="Move up"
                        className="p-2 rounded-lg text-[#D9CCB4] hover:text-[#FDF6E7] hover:bg-white/10 disabled:opacity-25 cursor-pointer disabled:cursor-default"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        aria-label="Move down"
                        className="p-2 rounded-lg text-[#D9CCB4] hover:text-[#FDF6E7] hover:bg-white/10 disabled:opacity-25 cursor-pointer disabled:cursor-default"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label="Edit wish"
                        className="p-2 rounded-lg text-[#D9CCB4] hover:text-[#F6D78E] hover:bg-white/10 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label="Delete wish"
                        className="p-2 rounded-lg text-[#D9CCB4] hover:text-[#E02433] hover:bg-[#C81E2B]/15 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
