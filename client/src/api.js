import { useCallback, useEffect, useState } from 'react';
export async function api(url, method = 'GET', body) {
  const r = await fetch('/api' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const data = await r.json();
  if (r.status === 401 && url !== '/login') dispatchEvent(new Event('logout'));
  if (!r.ok) throw new Error(data.error);
  return data;
}
export const act = p => p.catch(e => { alert(e.message); throw e; });
export function useData(url) {
  const [data, setData] = useState();
  const load = useCallback(() => api(url).then(setData).catch(() => {}), [url]);
  useEffect(() => { load(); addEventListener('focus', load); return () => removeEventListener('focus', load); }, [load]);
  return [data, load];
}
