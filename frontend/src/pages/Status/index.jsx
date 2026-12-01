import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Header } from '../../components';
import { Card } from '../../components/ui';
import { getStatus } from '../../api/client';

export default function Status() {
  const { t } = useTranslation();
  const [res, setRes] = useState(null);

  useEffect(() => {
    const load = () => getStatus().then((r) => setRes(r)).catch(() => {});
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  if (!res) {
    return (
      <div className="font-sans min-h-screen bg-slate-50 pb-20">
        <Header />
        <p className="max-w-4xl mx-auto p-6 text-sm text-slate-500">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="font-sans min-h-screen bg-slate-50 pb-20">
      <Header />
      <Card padding="lg" className="max-w-4xl mx-auto mt-6">
        <h1 className="text-4xl font-black text-slate-900 mb-4">{t('status.title')}</h1>
        <p>{t('status.overall')}: {res.data?.status ?? t('status.down')}</p>
        <p>{t('status.backend')}: {res.data?.services?.backend ?? t('status.down')}</p>
        <p>{t('status.database')}: {res.data?.services?.database ?? t('status.down')}</p>
        <p>{t('status.uptime')}: {res.data?.uptime ?? '—'}s</p>
        <p>{t('status.lastCheck')}: {res.data?.timestamp ?? '—'}</p>
      </Card>
    </div>
  );
}
