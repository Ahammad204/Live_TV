import { useMemo } from 'react';
import ChannelCard from './ChannelCard';
import CategoryFilter from './CategoryFilter';
import VirtualChannelGrid from './VirtualChannelGrid';

function SearchIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function ChannelSkeleton() {
  return (
    <div className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#161616] border border-white/5 animate-pulse">
      <div className="w-full aspect-square rounded-lg bg-white/5" />
      <div className="w-3/4 h-3 rounded bg-white/5" />
      <div className="w-1/2 h-2 rounded bg-white/5" />
    </div>
  );
}

function EmptyState({ query }) {
  return (
    <div className="col-span-2 flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
        <SearchIcon className="w-5 h-5 text-gray-500" />
      </div>
      <p className="text-gray-300 font-medium">No channels found</p>
      <p className="text-gray-500 text-sm mt-1">
        {query ? `Nothing matches "${query}"` : 'Try a different category'}
      </p>
    </div>
  );
}

function filterChannels(channels, category, searchQuery, favorites) {
  const q = searchQuery.trim().toLowerCase();
  return channels.filter((ch) => {
    if (category === 'Favorites') {
      if (!favorites?.includes(ch.id)) return false;
    } else if (category !== 'All' && ch.group !== category) {
      return false;
    }
    if (q && !ch.name.toLowerCase().includes(q)) return false;
    return true;
  });
}

const VIRTUALIZE_THRESHOLD = 200;

export default function ChannelList({
  channels = [],
  categories = ['All'],
  activeCategory = 'All',
  onCategoryChange,
  searchQuery = '',
  onSearchChange,
  activeChannel,
  onSelect,
  isLoading = false,
  isFavorite,
  favorites = [],
  filteredCount,
  hasActiveFilters = false,
  onClearFilters,
  scrollHeight,
}) {
  const filtered = useMemo(
    () => filterChannels(channels, activeCategory, searchQuery, favorites),
    [channels, activeCategory, searchQuery, favorites]
  );

  const count = typeof filteredCount === 'number' ? filteredCount : filtered.length;
  const useVirtual = filtered.length > VIRTUALIZE_THRESHOLD;

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a]">
      <div className="p-4 border-b border-white/5 space-y-3 shrink-0">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search channels…"
            className="w-full pl-9 pr-3 py-2 bg-[#161616] border border-white/5 rounded-lg text-sm text-gray-100 placeholder:text-gray-500 focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/30 transition"
          />
        </div>
        <CategoryFilter
          categories={categories}
          activeCategory={activeCategory}
          onSelect={onCategoryChange}
        />
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>
            {isLoading
              ? 'Loading…'
              : `${count} channel${count === 1 ? '' : 's'}`}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => onClearFilters?.()}
              className="text-red-400 hover:text-red-300"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto p-3"
        ref={useVirtual ? undefined : undefined}
      >
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ChannelSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="grid grid-cols-2 gap-3">
            <EmptyState query={searchQuery} />
          </div>
        ) : useVirtual ? (
          <VirtualChannelGrid
            channels={filtered}
            activeChannel={activeChannel}
            onSelect={onSelect}
            height={scrollHeight || 800}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((ch) => (
              <ChannelCard
                key={ch.id}
                channel={ch}
                isActive={activeChannel?.id === ch.id}
                onClick={onSelect}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
