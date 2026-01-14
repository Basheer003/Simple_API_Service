import { useEffect, useState } from 'react';
import { Upload, Copy, ExternalLink, Image as ImageIcon, File } from 'lucide-react';
import { fetchFiles, uploadFile } from '../lib/api';

export default function FileManager() {
    const [files, setFiles] = useState<any[]>([]);
    const [uploading, setUploading] = useState(false);

    const loadFiles = async () => {
        try {
            const data = await fetchFiles();
            setFiles(data);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        loadFiles();
    }, []);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setUploading(true);
            try {
                await uploadFile(e.target.files[0]);
                await loadFiles();
            } catch (err) {
                alert('Upload failed');
            } finally {
                setUploading(false);
            }
        }
    };

    const copyToClipboard = (url: string) => {
        navigator.clipboard.writeText(url);
        alert('Copied to clipboard!');
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">File Manager</h2>
                    <p className="text-slate-400 mt-1">Upload assets to serve from your API</p>
                </div>
                <div className="relative">
                    <input
                        type="file"
                        onChange={handleUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        disabled={uploading}
                    />
                    <button className="btn-primary flex items-center gap-2">
                        <Upload className="w-4 h-4" />
                        {uploading ? 'Uploading...' : 'Upload File'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {files.map((file, i) => (
                    <div key={i} className="glass-panel group overflow-hidden flex flex-col">
                        <div className="aspect-square bg-slate-900/50 flex items-center justify-center relative">
                            {file.name.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                            ) : (
                                <File className="w-12 h-12 text-slate-600" />
                            )}

                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <button onClick={() => copyToClipboard(file.url)} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white backdrop-blur">
                                    <Copy className="w-5 h-5" />
                                </button>
                                <a href={file.url} target="_blank" rel="noreferrer" className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white backdrop-blur">
                                    <ExternalLink className="w-5 h-5" />
                                </a>
                            </div>
                        </div>
                        <div className="p-3">
                            <p className="text-sm font-medium truncate text-slate-200" title={file.name}>{file.name}</p>
                        </div>
                    </div>
                ))}
                {files.length === 0 && (
                    <div className="col-span-full text-center py-20 bg-slate-900/50 rounded-2xl border border-slate-800/50 border-dashed">
                        <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
                            <Upload className="w-8 h-8" />
                        </div>
                        <p className="text-lg text-slate-400">No files uploaded yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
