'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, SearchX, X } from 'lucide-react';
import { HistoricalAsset, CategoryFilterType } from '@/types/asset';
import AssetCard from '@/components/cards/AssetCard';
import { Button, Input, SectionHeader } from '@/components/ui';

interface AssetCollectionProps {
  assets: HistoricalAsset[];
  onSelectAsset?: (asset: HistoricalAsset) => void;
  onExplore3D?: (asset: HistoricalAsset) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  activeCategory?: CategoryFilterType;
  onCategoryChange?: (category: CategoryFilterType) => void;
}

const BATCH_SIZE = 6;

export default function AssetCollection({
  assets,
  onSelectAsset,
  onExplore3D,
  searchQuery = '',
  onSearchChange,
  activeCategory,
}: AssetCollectionProps) {
  const [internalSearch, setInternalSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState<number>(BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const observerTargetRef = useRef<HTMLDivElement>(null);

  const effectiveSearch = searchQuery || internalSearch;

  const setSearch = (val: string) => {
    setInternalSearch(val);
    if (onSearchChange) onSearchChange(val);
  };

  // Support both explicit pre-filtered categoryAssets (50-category routes) and full lists
  const baseAssets =
    activeCategory && activeCategory !== 'ALL' && assets.some((a) => a.category !== activeCategory)
      ? assets
      : assets;

  const filteredAssets = baseAssets.filter((asset) => {
    const q = effectiveSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      asset.title.toLowerCase().includes(q) ||
      asset.inventor.toLowerCase().includes(q) ||
      asset.patent.toLowerCase().includes(q) ||
      asset.desc.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [activeCategory, effectiveSearch]);

  const loadMoreCards = useCallback(() => {
    if (isLoadingMore || visibleCount >= filteredAssets.length) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredAssets.length));
      setIsLoadingMore(false);
    }, 150);
  }, [isLoadingMore, visibleCount, filteredAssets.length]);

  useEffect(() => {
    const target = observerTargetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMoreCards();
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
    );

    observer.observe(target);
    return () => {
      observer.unobserve(target);
    };
  }, [loadMoreCards]);

  const displayedAssets = filteredAssets.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAssets.length;

  return (
    <section
      id="collection"
      className="scroll-mt-24 w-full py-8 sm:py-14 bg-surface dark:bg-[#050505] text-on-surface"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <SectionHeader
          title="Inventions in This Category"
          subtitle={`Showing ${displayedAssets.length} of ${filteredAssets.length} ${
            filteredAssets.length === 1 ? 'record' : 'records'
          }. Select any invention to inspect its 2D plate, story, book, 3D model, and video.`}
          rightSlot={
            <div className="w-full lg:w-80">
              <Input
                type="text"
                value={effectiveSearch}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by title, inventor, or patent..."
                aria-label="Filter inventions in this category"
                leadingIcon={<Search className="w-4 h-4" />}
                trailingSlot={
                  effectiveSearch ? (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear filter"
                      className="w-8 h-8 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : null
                }
              />
            </div>
          }
        />

        {/* Asset Cards Grid */}
        {filteredAssets.length === 0 ? (
          <div className="py-16 px-4 text-center border border-dashed border-outline-variant/50 dark:border-white/15 bg-surface-container-low/50 dark:bg-[#0b0b0e]">
            <SearchX className="w-9 h-9 text-on-surface-variant/60 dark:text-neutral-500 mb-3 mx-auto" />
            <h3 className="font-serif text-xl font-medium text-on-surface dark:text-white mb-1">
              No matching inventions
            </h3>
            <p className="text-sm text-on-surface-variant dark:text-neutral-400">
              No records match &ldquo;{effectiveSearch}&rdquo; in this category.
            </p>
            {effectiveSearch && (
              <Button
                variant="secondary"
                size="md"
                onClick={() => setSearch('')}
                className="mt-4"
              >
                Show all {baseAssets.length} records
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {displayedAssets.map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                onSelect={onSelectAsset}
                onExplore3D={onExplore3D}
              />
            ))}
          </div>
        )}

        {/* Load more control + automatic observer sentinel */}
        {hasMore && (
          <div ref={observerTargetRef} className="pt-10 flex items-center justify-center">
            <Button variant="secondary" size="md" onClick={loadMoreCards}>
              Load more records ({filteredAssets.length - displayedAssets.length} remaining)
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
