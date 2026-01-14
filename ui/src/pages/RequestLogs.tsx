import { useEffect, useState } from 'react';
import { fetchLogs } from '../lib/api';
import { RefreshCw } from 'lucide-react';
import clsx from 'clsx';

export default function RequestLogs() {
    const [logs, setLogs] = useState<any[]>([]);

    const loadLogs = async () => {
        const data = await fetchLogs();
        setLogs(data); // Reverse order for newest first
    };

    useEffect(() => {
        loadLogs();
        const interval = setInterval(loadLogs, 3000); // Auto refresh
        return () => clearInterval(interval);
    }, []);

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Request Logs</h2>
                    <p className="text-slate-400 mt-1">Real-time inspection of incoming requests</p>
                </div>
                <button onClick={loadLogs} className="btn-secondary flex items-center gap-2">
                    <RefreshCw className="w-4 h-4" /> Refresh
                </button>
            </div>

            <div className="space-y-4">
                {logs.length === 0 ? (
                    <p className="text-center text-slate-500 py-10">No requests recorded yet.</p>
                ) : (
                    logs.map(log => (
                        <div key={log.id} className="glass-panel p-4">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <span className={clsx(
                                        "px-2 py-0.5 rounded text-xs font-bold uppercase",
                                        log.method === 'GET' ? 'bg-emerald-500/20 text-emerald-400' :
                                            log.method === 'POST' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700 text-slate-300'
                                    )}>{log.method}</span>
                                    <span className="font-mono text-sm text-slate-300">{log.path}</span>
                                </div>
                                <div className="flex items-center gap-3 text-xs">
                                    <span className={clsx(
                                        "font-bold",
                                        log.responseStatus >= 200 && log.responseStatus < 300 ? "text-emerald-400" :
                                            log.responseStatus >= 400 ? "text-rose-400" : "text-yellow-400"
                                    )}>
                                        {log.responseStatus}
                                    </span>
                                    <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                </div>
                            </div>

                            <div className="rounded-lg bg-slate-950/50 p-3 text-xs font-mono text-slate-400 overflow-x-auto">
                                {/* Only show relevant parts */}
                                {Object.keys(log.query).length > 0 && (
                                    <div className="mb-2">
                                        <span className="text-violet-400 block mb-1">Query:</span>
                                        {JSON.stringify(log.query, null, 2)}
                                    </div>
                                )}
                                {log.body && Object.keys(log.body).length > 0 && (
                                    <div>
                                        <span className="text-blue-400 block mb-1">Body:</span>
                                        {JSON.stringify(log.body, null, 2)}
                                    </div>
                                )}
                                {(!log.query || Object.keys(log.query).length === 0) && (!log.body || Object.keys(log.body).length === 0) && (
                                    <span className="opacity-50">No additional data</span>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
