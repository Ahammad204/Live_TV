import { useRef } from 'react';

export default function CategoryFilter({ categories = [], activeCategory = 'All', onSelect }) {
  const scrollRef = useRef(null);

  const handleWheel = (e) => {
    const el = scrollRef.current;
    if (!el) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  };

  return (
    <div
      ref={scrollRef}
      onWheel={handleWheel}
      className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
    >
      {categories.map((cat) => {
        const active = cat === activeCategory;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelect?.(cat)}
            className={[
              'shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap',
              'transition-all duration-200 ease-out',
              'border',
              active
                ? 'bg-red-600 border-red-500 text-white shadow-md shadow-red-900/40'
                : 'bg-transparent border-white/10 text-gray-400 hover:text-white hover:border-white/25 hover:bg-white/5',
            ].join(' ')}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
