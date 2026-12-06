export const CAMPUSES = [
  {
    id: 'ALL',
    nameKey: 'campuses.all',
  },
  {
    id: 'Rabat',
    nameKey: 'campuses.rabat',
  },
  {
    id: 'Khouribga',
    nameKey: 'campuses.khouribga',
  },
  {
    id: 'Tetouan',
    nameKey: 'campuses.tetouan',
  },
  {
    id: 'Benguerir',
    nameKey: 'campuses.benguerir',
  },
];

export const SELECTABLE_CAMPUSES = CAMPUSES.filter((c) => c.id !== 'ALL');
