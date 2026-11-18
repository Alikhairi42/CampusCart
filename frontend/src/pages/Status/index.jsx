import React, { useState, useEffect } from 'react';
import { Header } from '../../components';
import { Card } from '../../components/ui';
import { getStatus } from '../../api/client';

export default function Status() {
    const [res, setRes] = useState(null);

    useEffect(() => {
    const load = () => getStatus().then(r => setRes(r));
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
}, []);

    if (!res) return <p>Loading…</p>;

    return (
        <div className="font-sans min-h-screen bg-slate-50 pb-20">
            <Header />
            <Card padding="lg" className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-black text-slate-900 mb-4">System Status</h1>
                <p>Overall: {res.data?.status ?? 'down'}</p>
                <p>Backend: {res.data?.services?.backend ?? 'down'}</p>
                <p>Database: {res.data?.services?.database ?? 'down'}</p>
                <p>Uptime: {res.data?.uptime ?? '—'}s</p>
                <p>Last check: {res.data?.timestamp ?? '—'}</p>
            </Card>
        </div>
    );
}