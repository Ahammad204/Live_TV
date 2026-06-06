import { useState, useEffect, useRef, useMemo } from 'react';
import { FixedSizeGrid } from 'react-window';
import ChannelCard from './ChannelCard';

const COLUMN_COUNT = 2;
const ROW_HEIGHT = 178;
const MIN_COLUMN_WIDTH = 130;

export default function VirtualChannelGrid({
  channels,
  activeChannel,
  onSelect,
  height,
}) {
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(320);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.floor(entry.contentRect.width);
      if (w > 0) setContainerWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const columnWidth = useMemo(
    () => Math.max(MIN_COLUMN_WIDTH, Math.floor(containerWidth / COLUMN_COUNT) - 8),
    [containerWidth]
  );

  const rowCount = Math.ceil(channels.length / COLUMN_COUNT);

  const Cell = ({ columnIndex, rowIndex, style }) => {
    const idx = rowIndex * COLUMN_COUNT + columnIndex;
    const ch = channels[idx];
    return (
      <div style={style} className="p-1.5">
        {ch ? (
          <ChannelCard
            channel={ch}
            isActive={activeChannel?.id === ch.id}
            onClick={onSelect}
          />
        ) : null}
      </div>
    );
  };

  return (
    <div ref={containerRef} style={{ width: '100%' }}>
      <FixedSizeGrid
        columnCount={COLUMN_COUNT}
        rowCount={rowCount}
        columnWidth={columnWidth}
        rowHeight={ROW_HEIGHT}
        width={containerWidth}
        height={height}
        overscanRowCount={2}
      >
        {Cell}
      </FixedSizeGrid>
    </div>
  );
}
