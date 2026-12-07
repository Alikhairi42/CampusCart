import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutGrid, MapPin, icons } from 'lucide-react';
import { ProductSearch } from '../../components';
import { CAMPUSES } from '../../constants/campuses';
import { FilterPill, Card, getIconStyle } from '../../components/ui';

const resolveIcon = (name) => (typeof name === 'string' && icons[name]) || null;




export default function MarketplaceFilters({
  search,
  sort,
  campus,
  categoryId,
  categories,
  onUpdateFilter,
}) {
  const { t } = useTranslation();

  const categoriesList = useMemo(() => [
    { id: 'ALL', name: t('categories.all'), icon: LayoutGrid },
    ...categories.map((cat) => ({
      id: String(cat.id),
      name: t(`categories.${cat.name?.toLowerCase()}`, cat.name),
      icon: resolveIcon(cat.icon),
    })),
  ], [categories, t]);

  return (
    <>
      <ProductSearch
        searchValue={search}
        onSearchChange={(q) => onUpdateFilter({ search: q })}
        filterValue={sort}
        onFilterChange={(s) => onUpdateFilter({ sort: s })}
      />

      <Card rounded="2xl" padding="sm" className="mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MapPin className={getIconStyle('md', 'primary')} />
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                {t('campuses.title')}
              </span>
              <span className="text-xs text-slate-400">
                {campus.toUpperCase() === 'ALL'
                  ? t('campuses.allSubtitle')
                  : `${t('campuses.filterSubtitle')}: ${t(`campuses.${campus.toLowerCase()}`)}`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {CAMPUSES.map((c) => (
              <FilterPill
                key={c.id}
                label={t(c.nameKey)}
                isSelected={campus.toUpperCase() === c.id.toUpperCase()}
                onClick={() => onUpdateFilter({ campus: c.id, categoryId: 'ALL' })}
              />
            ))}
          </div>
        </div>
      </Card>

      <Card rounded="2xl" padding="sm" className="mb-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {categoriesList.map((cat) => (
            <FilterPill
              key={cat.id}
              icon={cat.icon}
              label={cat.name}
              isSelected={String(categoryId).toUpperCase() === String(cat.id).toUpperCase()}
              onClick={() => onUpdateFilter({ categoryId: cat.id })}
            />
          ))}
        </div>
      </Card>
    </>
  );
}