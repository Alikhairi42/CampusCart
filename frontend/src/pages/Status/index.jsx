import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui';
import { api } from '../../api';

export default function Status() {
  const { t } = useTranslation();
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const load = () =>
      api.get('/status')
        .then(setStatus)
        .catch((err) => setStatus({}));

    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  if (!status) {
    return (
      <div className="font-sans min-h-screen bg-neutral-50 pb-20">
        <p className="max-w-4xl mx-auto p-6 text-sm text-neutral-500">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="font-sans min-h-screen bg-neutral-50 pb-20 pt-6">
      <Card padding="lg" className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-black text-neutral-900 mb-4">{t('status.title')}</h1>
        <p>{t('status.overall')}: {status.status ?? t('status.down')}</p>
        <p>{t('status.backend')}: {status.services?.backend ?? t('status.down')}</p>
        <p>{t('status.database')}: {status.services?.database ?? t('status.down')}</p>
        <p>{t('status.uptime')}: {status.uptime ?? '—'}s</p>
        <p>{t('status.lastCheck')}: {status.timestamp ?? '—'}</p>
      </Card>
    </div>
  );
}
