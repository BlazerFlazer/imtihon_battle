'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { MagnifyingGlass } from '@/components/icons';
import { DissolveInput } from '@/components/motion/dissolve-input';
import { useHaptics } from '@/lib/haptics/context';
import { exit, tween } from '@/lib/motion';
import { cn } from '@/lib/utils';

/** Lower case and one apostrophe for oʻ, o', o‘, o’: same length, so match positions hold. */
export function normalizeSearch(text: string): string {
  return text.toLowerCase().replace(/[ʻʼ'‘’`]/g, "'");
}

/** The label with the part that matched the query marked in lime. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const needle = normalizeSearch(query.trim());
  const at = needle ? normalizeSearch(text).indexOf(needle) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-[2px] bg-lime text-forest">
        {text.slice(at, at + needle.length)}
      </mark>
      {text.slice(at + needle.length)}
    </>
  );
}

export interface SearchItem {
  id: string;
  label: string;
  /** A second line: subject, level, number of questions. */
  hint?: string;
}

/**
 * Search with instant results: local items are filtered on every key, a `search` function (a
 * player lookup on the server) is called 150 ms after typing stops. The match is marked in lime;
 * ↑ ↓ move, Enter picks, Esc clears. Clearing dissolves the text. With nothing found it offers
 * suggestions to try instead.
 */
export function SearchBar<T extends SearchItem>({
  items,
  search,
  onSelect,
  label,
  placeholder,
  clearLabel,
  emptyText,
  suggestions = [],
  renderItem,
  limit = 8,
  className,
}: {
  items?: T[];
  search?: (query: string, signal: AbortSignal) => Promise<T[]>;
  onSelect: (item: T) => void;
  label: string;
  placeholder?: string;
  clearLabel: string;
  emptyText: string;
  /** Queries to offer when nothing matched. */
  suggestions?: string[];
  renderItem?: (item: T, query: string) => ReactNode;
  limit?: number;
  className?: string;
}) {
  const id = useId();
  const reduce = useReducedMotion();
  const haptics = useHaptics();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [remote, setRemote] = useState<T[] | null>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  const local = useMemo(() => {
    if (!items) return [];
    const needle = normalizeSearch(query.trim());
    if (!needle) return [];
    return items
      .filter((item) => normalizeSearch(`${item.label} ${item.hint ?? ''}`).includes(needle))
      .slice(0, limit);
  }, [items, query, limit]);

  useEffect(() => {
    if (!search) return;
    const needle = query.trim();
    if (!needle) {
      setRemote(null);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      search(needle, controller.signal)
        .then((found) => setRemote(found.slice(0, limit)))
        .catch(() => undefined);
    }, 150);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, search, limit]);

  const results = search ? (remote ?? []) : local;
  const searching = Boolean(search) && query.trim() !== '' && remote === null;
  const showList = open && query.trim() !== '';

  const pick = (item: T) => {
    haptics.selection();
    onSelect(item);
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (results.length === 0) return;
      event.preventDefault();
      setOpen(true);
      const by = event.key === 'ArrowDown' ? 1 : -1;
      setActive((index) => (index + by + results.length) % results.length);
    } else if (event.key === 'Enter') {
      const item = results[active];
      if (item && showList) {
        event.preventDefault();
        pick(item);
      }
    } else if (event.key === 'Escape') {
      if (query) {
        event.preventDefault();
        setQuery('');
      }
    }
  };

  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;

  return (
    <div className={cn('relative', className)}>
      <MagnifyingGlass
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 z-10 size-5 -translate-y-1/2 text-ink-soft"
      />
      <DissolveInput
        ref={input}
        type="search"
        role="combobox"
        aria-label={label}
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results[active] ? optionId(active) : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
        onClear={() => {
          setQuery('');
          input.current?.focus();
        }}
        clearLabel={clearLabel}
        className="pl-11 [&::-webkit-search-cancel-button]:hidden"
        textClassName="pl-[46px] text-base"
      />
      <AnimatePresence>
        {showList ? (
          <motion.div
            className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-card border-2 border-border-strong bg-background"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0, transition: tween(0.14) }}
            exit={{ opacity: 0, transition: exit(0.14) }}
          >
            {results.length > 0 ? (
              <ul id={listId} role="listbox" aria-label={label}>
                {results.map((item, index) => (
                  <li
                    key={item.id}
                    id={optionId(index)}
                    role="option"
                    aria-selected={index === active}
                    onPointerDown={(event) => event.preventDefault()}
                    onPointerEnter={() => setActive(index)}
                    onClick={() => pick(item)}
                    className={cn(
                      'flex min-h-12 cursor-pointer flex-col justify-center border-b border-border px-4 py-2 last:border-b-0',
                      index === active && 'bg-surface-2',
                    )}
                  >
                    {renderItem ? (
                      renderItem(item, query)
                    ) : (
                      <>
                        <span className="text-base font-semibold">
                          <Highlight text={item.label} query={query} />
                        </span>
                        {item.hint ? (
                          <span className="text-sm text-ink-soft">{item.hint}</span>
                        ) : null}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div id={listId} role="status" className="flex flex-col gap-3 px-4 py-4">
                <p className="text-base text-ink-soft">{searching ? '…' : emptyText}</p>
                {!searching && suggestions.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onPointerDown={(event) => event.preventDefault()}
                        onClick={() => {
                          setQuery(suggestion);
                          setActive(0);
                        }}
                        className="min-h-9 cursor-pointer rounded-xs border-2 border-border-strong px-3 text-sm font-semibold transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
