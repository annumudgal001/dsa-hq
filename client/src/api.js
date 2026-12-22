import { useCallback, useEffect, useState } from 'react';
export const toast = (message, bad) => dispatchEvent(new CustomEvent('toast', { detail: { message, bad } }));
export async function api(url, method = 'GET', body) {
  const r = await fetch('/api' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const data = await r.json().catch(() => ({ error: `Server error (${r.status})` }));
  if (r.status === 401 && url !== '/login') dispatchEvent(new Event('logout'));
  if (!r.ok) throw new Error(data?.error);
  if (method !== 'GET' && !['/login', '/logout'].includes(url)) {
    dispatchEvent(new Event('changed'));
    toast(method === 'DELETE' ? 'Deleted' : url === '/sync' ? data.lastResult || 'Sync checked' : 'Saved');
  }
  return data;
}
export const act = p => p.catch(e => { toast(e.message, true); throw e; });
export function useData(url) {
  const [data, setData] = useState();
  const load = useCallback(() => api(url).then(setData).catch(e => toast(e.message, true)), [url]);
  useEffect(() => {
    load();
    const events = ['focus', 'changed'];
    events.forEach(n => addEventListener(n, load));
    return () => events.forEach(n => removeEventListener(n, load));
  }, [load]);
  return [data, load];
}
