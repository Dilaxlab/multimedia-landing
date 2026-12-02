'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import { taxonomyService } from '@/services/taxonomyService';
import { assetService } from '@/services/assetService';
import { useAuth } from '@/context/AuthContext';
import { ThemeRecord } from '@/types/taxonomy';
import { HistoricalAsset } from '@/types/asset';
import MuseumWayfinding from '@/components/common/MuseumWayfinding';
import { Button, SectionHeader } from '@/components/ui';
import { MuseumPlinthHero } from '@/components/sections/MuseumPlinthHero';
import AuthUnlockGate from '@/components/common/AuthUnlockGate';

interface ThemeViewClientProps {
  themeSlug: string;
}

export default function ThemeViewClient({ themeSlug }: ThemeViewClientProps) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [theme, setTheme] = useState<ThemeRecord | null>(null);
  const [allThemes, setAllThemes] = useState<ThemeRecord[]>([]);
  const [themeAssets, setThemeAssets] = useState<HistoricalAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [activeCatIdx, setActiveCatIdx] = useState(0);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('ALL');

  useEffect(() => {
    setActiveCatIdx(0);
    setSelectedCategorySlug('ALL');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [themeSlug]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setTheme(null);
      setThemeAssets([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      taxonomyService.getThemeBySlug(themeSlug),
      taxonomyService.getThemes().catch(() => [] as ThemeRecord[]),
      assetService.getAssets({ theme_slug: themeSlug }).catch(() => [] as HistoricalAsset[]),
    ])
      .then(([loadedTheme, themesList, assetsList]) => {
        if (cancelled) return;
        setTheme(loadedTheme);
        setAllThemes(
          [...themesList].sort((a, b) => a.theme_slot - b.theme_slot)
        );
        setThemeAssets(assetsList);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err);
          setTheme(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, themeSlug]);

  if (!authLoading && !isAuthenticated) {
    return (
      <div className="min-h-screen w-full bg-surface dark:bg-[#050505] px-4 sm:px-8 py-12">
        <AuthUnlockGate nextPath={`/themes/${themeSlug}`} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-surface dark:bg-[#050505] px-4 sm:px-8 py-16">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="h-56 bg-surface-container-low dark:bg-[#0e0e12] animate-pulse border border-outline-variant/30 dark:border-white/10" />
          <div className="h-96 bg-surface-container-low dark:bg-[#0e0e12] animate-pulse border border-outline-variant/30 dark:border-white/10" />
        </div>
      </div>
    );
  }

  if (error || !theme) {
    return (
      <div className="min-h-screen w-full bg-surface dark:bg-[#050505] px-4 sm:px-8 py-12">
        <AuthUnlockGate nextPath={`/themes/${themeSlug}`} error={error} />
      </div>
    );
  }

  const categories = [...(theme.categories || [])].sort(
    (a, b) => a.category_slot - b.category_slot
  );

  const assetMatchesCategory = (asset: HistoricalAsset, slug: string): boolean => {
    if (slug === 'ALL') return true;
    if (Array.isArray(asset.categories) && asset.categories.length > 0) {
      return asset.categories.some((c) => c.slug === slug);
    }
    const targetCat = categories.find((c) => c.slug === slug);
    if (!targetCat) return false;
    return (
      asset.categoryLabel?.toLowerCase() === targetCat.name.toLowerCase() ||
      asset.category?.toLowerCase() === slug.toLowerCase() ||
      (Boolean(targetCat.code) && asset.category === targetCat.code)
    );
  };

  const filteredThemeAssets = themeAssets.filter((asset) =>
    assetMatchesCategory(asset, selectedCategorySlug)
  );
  const activeFilterCategory =
    selectedCategorySlug === 'ALL'
      ? null
      : categories.find((c) => c.slug === selectedCategorySlug) || null;
  const currentIdx = allThemes.findIndex((t) => t.slug === theme.slug);
  const prevTheme = currentIdx > 0 ? allThemes[currentIdx - 1] : null;
  const nextTheme =
    currentIdx >= 0 && currentIdx < allThemes.length - 1
      ? allThemes[currentIdx + 1]
      : null;

  const publicAttrs = (theme.attributes || []).filter((a) => a.is_public);

  return (
    <div className="flex flex-col w-full min-h-screen bg-surface dark:bg-[#050505] selection:bg-primary/30">
      <MuseumPlinthHero
        themeSlug={theme.slug}
        classificationTag={`Theme ${String(theme.theme_slot).padStart(2, '0')} of 10 · ${categories.length} Categories · ${themeAssets.length} Inventions`}
        title={theme.title}
        description={theme.description}
        primaryCta={{
          label: `Browse ${categories.length} Categories`,
          href: '#categories',
        }}
        secondaryCta={{
          label: 'Sample Inventions',
          href: '#highlights',
        }}
        badgeText={`${theme.category_range} · All Formats Included`}
      />


      {publicAttrs.length > 0 && (
        <div className="w-full border-b border-outline-variant/35 dark:border-white/10 bg-surface-container-low/50 dark:bg-[#0b0b0e] px-4 sm:px-8 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-3">
            {publicAttrs.map((attr) => (
              <span
                key={attr.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-outline-variant/40 dark:border-white/15 bg-surface dark:bg-[#111114] text-xs font-mono"
              >
                <span className="text-on-surface-variant dark:text-neutral-400">
                  {attr.attr_label}:
                </span>
                <span className="text-on-surface dark:text-white font-medium">
                  {attr.attr_value}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      

      {/* EXPLORE INVENTIONS WITH INLINE CATEGORY FILTER CHIPS */}
      <section
        id="highlights"
        className="scroll-mt-28 w-full py-12 sm:py-20 px-4 sm:px-8 border-t border-outline-variant/40 dark:border-white/10 bg-surface-container-low/50 dark:bg-[#0b0b0e]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-outline-variant/40 dark:border-white/10 mb-6 sm:mb-8">
            <div className="max-w-2xl">
              <h2 className="font-serif text-[clamp(24px,3vw,36px)] font-semibold tracking-[-0.02em] leading-[1.15] text-on-surface dark:text-white">
                Explore Inventions in This Theme
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-on-surface-variant dark:text-neutral-300 leading-relaxed">
                Filter by category right here or open any invention directly to view its 3D model, 2D plates, historical story, audio, and video.
              </p>
            </div>
            {activeFilterCategory && (
              <Link
                href={`/categories/${activeFilterCategory.slug}`}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#8c5d12] dark:text-[#d4af37] hover:underline shrink-0"
              >
                <span>Open {activeFilterCategory.name} Page</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {/* Inline Category Filter Chips (YouTube-style instant filtering) */}
          {categories.length > 0 && (
            <div
              role="tablist"
              aria-label="Filter inventions by category"
              className="flex flex-wrap items-center gap-2 mb-8"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategorySlug === 'ALL'}
                onClick={() => setSelectedCategorySlug('ALL')}
                className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                  selectedCategorySlug === 'ALL'
                    ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-[#d4af37] dark:text-[#1a1500] dark:border-[#d4af37]'
                    : 'bg-surface dark:bg-[#111114] text-on-surface-variant dark:text-neutral-300 border-outline-variant/45 dark:border-white/15 hover:border-[#8c5d12] dark:hover:border-[#d4af37]'
                }`}
              >
                All ({themeAssets.length})
              </button>

              {categories.map((cat) => {
                const count = themeAssets.filter((a) =>
                  assetMatchesCategory(a, cat.slug)
                ).length;
                const isSelected = selectedCategorySlug === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedCategorySlug(cat.slug)}
                    className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-[#d4af37] dark:text-[#1a1500] dark:border-[#d4af37]'
                        : 'bg-surface dark:bg-[#111114] text-on-surface-variant dark:text-neutral-300 border-outline-variant/45 dark:border-white/15 hover:border-[#8c5d12] dark:hover:border-[#d4af37]'
                    }`}
                  >
                    {cat.name}
                    {count > 0 ? ` (${count})` : ''}
                  </button>
                );
              })}
            </div>
          )}

          {filteredThemeAssets.length === 0 ? (
            <div className="border border-outline-variant/40 dark:border-white/10 bg-surface dark:bg-[#111114] p-10 text-center space-y-3">
              <p className="text-sm text-on-surface-variant dark:text-neutral-400">
                No published inventions are assigned to this category yet.
              </p>
              {selectedCategorySlug !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategorySlug('ALL')}
                  className="px-4 py-2 rounded-full text-xs font-medium bg-neutral-900 text-white dark:bg-[#d4af37] dark:text-[#1a1500] cursor-pointer"
                >
                  Show all inventions in this theme
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredThemeAssets.map((asset) => (
                <Link
                  key={asset.id}
                  href={`/inventions/${asset.id}`}
                  className="group flex flex-col border border-outline-variant/40 dark:border-white/10 bg-surface dark:bg-[#111114] hover:border-[#8c5d12]/60 dark:hover:border-[#d4af37]/60 transition-colors overflow-hidden"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-200 dark:bg-neutral-900 border-b border-outline-variant/30 dark:border-white/10">
                    <img
                      src={asset.thumbnail || asset.image}
                      alt={asset.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-mono text-on-surface-variant dark:text-neutral-400">
                        <span>{asset.year || asset.patentDate}</span>
                        <span>{asset.patentNumber || asset.patent}</span>
                      </div>

                      <h3 className="mt-2.5 font-serif text-lg sm:text-xl font-semibold leading-snug text-on-surface dark:text-white group-hover:text-[#8c5d12] dark:group-hover:text-[#d4af37] transition-colors">
                        {asset.title}
                      </h3>

                      <p className="mt-1 text-xs font-medium text-on-surface-variant dark:text-neutral-400">
                        {asset.inventor}
                        {asset.location ? ` · ${asset.location}` : ''}
                      </p>

                      {Array.isArray(asset.categories) && asset.categories.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {asset.categories.slice(0, 2).map((c) => (
                            <span
                              key={c.slug}
                              className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-[#8c5d12] dark:text-[#d4af37] border border-amber-500/25"
                            >
                              {c.name}
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="mt-2.5 text-sm text-on-surface-variant dark:text-neutral-300 leading-relaxed line-clamp-2">
                        {asset.desc}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-outline-variant/30 dark:border-white/10 flex items-center justify-between text-xs font-medium text-on-surface dark:text-neutral-200 group-hover:text-[#8c5d12] dark:group-hover:text-[#d4af37] transition-colors">
                      <span>Open full invention hub</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* NEIGHBORING THEMES */}
      <section className="w-full py-8 sm:py-10 px-4 sm:px-8 border-t border-outline-variant/40 dark:border-white/10 bg-surface dark:bg-[#050505]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {prevTheme ? (
            <Link
              href={`/themes/${prevTheme.slug}`}
              className="group flex items-center gap-3 min-h-[44px] py-2 text-sm text-on-surface-variant dark:text-neutral-300 hover:text-on-surface dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0 transition-transform group-hover:-translate-x-0.5" />
              <div className="min-w-0">
                <span className="block text-xs text-on-surface-variant dark:text-neutral-500">
                  Previous Theme
                </span>
                <span className="font-serif font-medium text-on-surface dark:text-white truncate block">
                  {String(prevTheme.theme_slot).padStart(2, '0')}. {prevTheme.title}
                </span>
              </div>
            </Link>
          ) : (
            <div />
          )}

          <Button variant="secondary" size="md" href="/#themes" className="shrink-0">
            All 10 Themes
          </Button>

          {nextTheme ? (
            <Link
              href={`/themes/${nextTheme.slug}`}
              className="group flex items-center justify-between sm:justify-end gap-3 min-h-[44px] py-2 text-sm text-on-surface-variant dark:text-neutral-300 hover:text-on-surface dark:hover:text-white transition-colors sm:text-right"
            >
              <div className="min-w-0">
                <span className="block text-xs text-on-surface-variant dark:text-neutral-500">
                  Next Theme
                </span>
                <span className="font-serif font-medium text-on-surface dark:text-white truncate block">
                  {String(nextTheme.theme_slot).padStart(2, '0')}. {nextTheme.title}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <div />
          )}
        </div>
      </section>
    </div>
  );
}
