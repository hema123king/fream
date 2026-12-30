/** The videos the render service produced: one release per render, newest first. */
const API = 'https://api.github.com';

export async function listVideos({ owner, repo, token, limit = 20 }) {
  if (!owner || !repo) return [];
  const headers = { accept: 'application/vnd.github+json' };
  if (token) headers.authorization = 'Bearer ' + token;
  const r = await fetch(`${API}/repos/${owner}/${repo}/releases?per_page=${limit}`, { headers });
  if (!r.ok) throw new Error('مقدرتش أجيب الفيديوهات: ' + r.status);
  const rels = await r.json();
  return rels.map(rel => {
    const asset = (rel.assets || []).find(a => a.name.endsWith('.mp4'));
    return {
      tag: rel.tag_name,
      name: rel.name || rel.tag_name,
      date: rel.published_at || rel.created_at,
      size: asset ? asset.size : 0,
      url: asset ? asset.browser_download_url : '',
    };
  }).filter(v => v.url);
}
