import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, Plus, Trash, ArrowLeft, Code } from 'lucide-react';
import { fetchEndpoints, saveEndpoint } from '../lib/api';
import clsx from 'clsx';

export default function EndpointEditor() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [path, setPath] = useState('');
    const [method, setMethod] = useState('GET');
    const [delayMs, setDelayMs] = useState(0);
    const [statusCode, setStatusCode] = useState(200);
    const [enabled, setEnabled] = useState(true);

    // We'll manage response as a JSON string for maximum flexibility 
    // but provide a "Template" helper for the user.
    const [responseBody, setResponseBody] = useState('{\n  "message": "Hello World"\n}');

    // Field Builder State
    const [fields, setFields] = useState<{ key: string, type: string, value: string }[]>([]);

    useEffect(() => {
        if (id) {
            fetchEndpoints().then(data => {
                const ep = data.find((e: any) => e.id === id);
                if (ep) {
                    setPath(ep.path);
                    setMethod(ep.method);
                    setDelayMs(ep.delayMs || 0);
                    setStatusCode(ep.statusCode || 200);
                    setEnabled(ep.enabled !== false);
                    setResponseBody(JSON.stringify(ep.responseBody, null, 2));
                }
            });
        }
    }, [id]);

    const addField = () => {
        setFields([...fields, { key: 'newKey', type: 'string', value: '' }]);
    };

    const updateField = (index: number, key: string, val: any) => {
        const newFields = [...fields];
        newFields[index] = { ...newFields[index], [key]: val };
        setFields(newFields);
    };

    const removeField = (index: number) => {
        setFields(fields.filter((_, i) => i !== index));
    };

    const generateJsonFromFields = () => {
        const obj: any = {};
        fields.forEach(f => {
            if (f.type === 'int') obj[f.key] = parseInt(f.value) || 0;
            else if (f.type === 'boolean') obj[f.key] = f.value === 'true';
            else obj[f.key] = f.value;
        });
        setResponseBody(JSON.stringify([obj], null, 2)); // Defaults to array of objects as requested by user example
    };

    const handleSave = async () => {
        try {
            const parsed = JSON.parse(responseBody);
            await saveEndpoint({
                id: id || undefined,
                path,
                method,
                delayMs,
                statusCode,
                enabled,
                responseBody: parsed
            });
            navigate('/');
        } catch (e) {
            alert('Invalid JSON in Response Body');
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
                <button onClick={() => navigate('/')} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h2 className="text-2xl font-bold text-white">{id ? 'Edit Endpoint' : 'Create Endpoint'}</h2>
                </div>
                <div className="ml-auto">
                    <button onClick={handleSave} className="btn-primary flex items-center gap-2">
                        <Save className="w-4 h-4" /> Save Endpoint
                    </button>
                </div>
            </div>

            <div className="grid gap-6">
                {/* Core Settings */}
                <div className="glass-panel p-6">
                    <h3 className="text-lg font-semibold mb-4 text-violet-300">Configuration</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Path</label>
                            <input
                                type="text"
                                value={path}
                                onChange={e => setPath(e.target.value)}
                                placeholder="/api/example"
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Method</label>
                            <select value={method} onChange={e => setMethod(e.target.value)} className="input-field">
                                <option>GET</option>
                                <option>POST</option>
                                <option>PUT</option>
                                <option>DELETE</option>
                                <option>PATCH</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Status Code</label>
                            <select value={statusCode} onChange={e => setStatusCode(Number(e.target.value))} className="input-field">
                                <option value={200}>200 OK</option>
                                <option value={201}>201 Created</option>
                                <option value={400}>400 Bad Request</option>
                                <option value={401}>401 Unauthorized</option>
                                <option value={403}>403 Forbidden</option>
                                <option value={404}>404 Not Found</option>
                                <option value={500}>500 Internal Error</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Response Delay (ms)</label>
                            <input
                                type="range"
                                min="0"
                                max="5000"
                                step="100"
                                value={delayMs}
                                onChange={e => setDelayMs(Number(e.target.value))}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer mt-3"
                            />
                            <div className="text-right text-xs text-slate-500 mt-1">{delayMs}ms</div>
                        </div>
                        <div className="flex items-center mt-6">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={enabled} onChange={e => setEnabled(e.target.checked)} className="w-5 h-5 rounded border-slate-700 bg-slate-800 text-violet-600 focus:ring-violet-500" />
                                <span className="text-slate-300">Endpoint Enabled</span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Response Builder */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="glass-panel p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-blue-300">Object Builder</h3>
                            <button onClick={addField} className="text-xs flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded transition-colors text-blue-400">
                                <Plus className="w-3 h-3" /> Add Field
                            </button>
                        </div>

                        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                            {fields.map((field, i) => (
                                <div key={i} className="flex gap-2">
                                    <input
                                        type="text"
                                        value={field.key}
                                        onChange={e => updateField(i, 'key', e.target.value)}
                                        placeholder="Key"
                                        className="input-field flex-1 !py-1 !text-sm"
                                    />
                                    <select
                                        value={field.type}
                                        onChange={e => updateField(i, 'type', e.target.value)}
                                        className="input-field w-24 !py-1 !text-sm"
                                    >
                                        <option value="string">Text</option>
                                        <option value="int">Number</option>
                                        <option value="boolean">Bool</option>
                                    </select>
                                    <input
                                        type="text"
                                        value={field.value}
                                        onChange={e => updateField(i, 'value', e.target.value)}
                                        placeholder="Value"
                                        className="input-field flex-1 !py-1 !text-sm"
                                    />
                                    <button onClick={() => removeField(i)} className="text-rose-500 hover:bg-rose-500/10 p-1 rounded">
                                        <Trash className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                            {fields.length === 0 && <p className="text-xs text-slate-500 text-center py-4">Add fields to generate JSON structure.</p>}
                        </div>

                        <button onClick={generateJsonFromFields} className="w-full mt-4 btn-secondary text-sm">
                            Generate JSON Array
                        </button>
                    </div>

                    <div className="glass-panel p-6 flex flex-col">
                        <h3 className="text-lg font-semibold mb-4 text-emerald-300 flex items-center gap-2">
                            <Code className="w-4 h-4" /> JSON Response
                        </h3>
                        <textarea
                            value={responseBody}
                            onChange={e => setResponseBody(e.target.value)}
                            className="flex-1 w-full bg-slate-950 font-mono text-sm text-emerald-400 p-4 rounded-lg border border-slate-800 focus:border-emerald-500/50 focus:ring-0 resize-y min-h-[400px]"
                            spellCheck={false}
                        />
                        <p className="text-xs text-slate-500 mt-2">You can manually edit this JSON.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
