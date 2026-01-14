import axios from 'axios';

const API_BASE = 'http://localhost:3000/_manage';

export const api = axios.create({
    baseURL: API_BASE
});

export const fetchEndpoints = async () => {
    const res = await api.get('/endpoints');
    return res.data;
};

export const saveEndpoint = async (endpoint: any) => {
    const res = await api.post('/endpoints', endpoint);
    return res.data;
};

export const deleteEndpoint = async (id: string) => {
    await api.delete(`/endpoints/${id}`);
};

export const toggleEndpoint = async (id: string, enabled: boolean) => {
    // We need to fetch, update, then save. 
    // Ideally backend should have PATCH but we implemented POST for update.
    // So we fetch all (or just update in memory if we have it, but for safety fetch list first or just modify object if we had backend support)
    // Wait, backend supports updating if ID matches.
    // But we need the whole object.
    // Let's just fetch all, find it, modify, and save.
    const all = await fetchEndpoints();
    const ep = all.find((e: any) => e.id === id);
    if (ep) {
        ep.enabled = enabled;
        await saveEndpoint(ep);
    }
};

export const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/upload', formData);
    return res.data; // { url, filename }
};

export const fetchFiles = async () => {
    const res = await api.get('/files');
    return res.data;
};

export const fetchLogs = async () => {
    const res = await api.get('/logs');
    return res.data;
};
