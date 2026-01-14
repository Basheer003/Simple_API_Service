import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Edit2, Copy, Power, FileJson } from 'lucide-react';
import clsx from 'clsx';
// Will create api.ts next
import { fetchEndpoints, deleteEndpoint, toggleEndpoint } from '../lib/api';

export default function Dashboard() {
    const [endpoints, setEndpoints] = useState<any[]>([]);

    const loadData = async () => {
        try {
            const data = await fetchEndpoints();
            setEndpoints(data);
        } catch (err) {
            console.error("Failed to load endpoints", err);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault(); // Prevent navigation
        if (confirm('Delete this endpoint?')) {
            await deleteEndpoint(id);
            loadData();
        }
    };

    const handleToggle = async (endpoint: any, e: React.MouseEvent) => {
        e.preventDefault();
        await toggleEndpoint(endpoint.id, !endpoint.enabled);
        loadData();
    };

    const handleCopyUrl = (path: string, e: React.MouseEvent) => {
        e.preventDefault();
        const url = `http://${window.location.hostname}:3000${path}`;
        navigator.clipboard.writeText(url);
        // Simple alert for now, could catch error
        alert('Copied endpoint URL: ' + url);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Dashboard</h2>
                    <p className="text-slate-400 mt-1">Manage your active API endpoints</p>
                </div>
                <Link to="/editor" className="btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Create Endpoint
                </Link>
            </div>

            <div className="grid gap-4">
                {endpoints.length === 0 ? (
                    <div className="text-center py-20 bg-slate-900/50 rounded-2xl border border-slate-800/50 border-dashed">
                        <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
                            <FileJson className="w-8 h-8" />
                        </div>
                        <p className="text-lg text-slate-400">No endpoints defined yet.</p>
                        <Link to="/editor" className="text-violet-400 hover:text-violet-300 mt-2 inline-block">Create your first API</Link>
                    </div>
                ) : (
                    endpoints.map(ep => (
                        <div key={ep.id} className="glass-panel p-5 flex items-center justify-between group hover:border-violet-500/30 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className={clsx(
                                    "px-3 py-1 rounded-md text-sm font-bold w-20 text-center uppercase tracking-wider",
                                    ep.method === 'GET' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' :
                                        ep.method === 'POST' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/20' :
                                            ep.method === 'DELETE' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/20' :
                                                'bg-slate-700 text-slate-300'
                                )}>
                                    {ep.method}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <code className="text-lg font-semibold text-slate-200">{ep.path}</code>
                                        {!ep.enabled && <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-400">Disabled</span>}
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                        <span>ID: {ep.id.slice(0, 8)}...</span>
                                        <span>•</span>
                                        <span>Status: {ep.statusCode || 200}</span>
                                        {ep.delayMs > 0 && (
                                            <>
                                                <span>•</span>
                                                <span>Delay: {ep.delayMs}ms</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={(e) => handleCopyUrl(ep.path, e)} className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors" title="Copy URL">
                                    <Copy className="w-4 h-4" />
                                </button>
                                <button onClick={(e) => handleToggle(ep, e)} className={clsx("p-2 rounded-lg transition-colors", ep.enabled !== false ? "text-emerald-400 hover:bg-emerald-500/10" : "text-slate-500 hover:bg-slate-700")} title="Toggle">
                                    <Power className="w-4 h-4" />
                                </button>
                                <Link to={`/editor/${ep.id}`} className="p-2 text-slate-400 hover:text-violet-400 hover:bg-violet-500/10 rounded-lg transition-colors" title="Edit">
                                    <Edit2 className="w-4 h-4" />
                                </Link>
                                <button onClick={(e) => handleDelete(ep.id, e)} className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors" title="Delete">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
