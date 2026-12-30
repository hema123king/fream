/**
 * Export through GitHub Actions, with no server of our own:
 * the job (scenes + audio) is committed to the repo, the workflow renders it,
 * and the finished MP4 comes back as a release asset.
 */
const API = 'https://api.github.com';

function headers(token) {
  return { authorization: 'Bearer ' + token, accept: 'application/vnd.github+json', 'content-type': 'application/json' };
}

export async function putJob({ owner, repo, token, id, job, audioBase64 }) {
  const files = [];
  const put = async (path, content, message) => {
    const r = await fetch(`${API}/repos/${owner}/${repo}/contents/${path}`, {
      method: 'PUT', headers: headers(token),
      body: JSON.stringify({ message, content }),
    });
    if (!r.ok) throw new Error('رفع ' + path + ' فشل: ' + r.status);
    files.push(path);
  };
  const b64 = (s) => btoa(unescape(encodeURIComponent(s)));
  await put(`jobs/${id}.json`, b64(JSON.stringify(job)), 'job ' + id);
  if (audioBase64) await put(`jobs/${id}.m4a`, audioBase64, 'audio ' + id);
  return files;
}

export async function dispatch({ owner, repo, token, id, fps }) {
  const r = await fetch(`${API}/repos/${owner}/${repo}/dispatches`, {
    method: 'POST', headers: headers(token),
    body: JSON.stringify({ event_type: 'render', client_payload: { job: id, fps: String(fps || 30) } }),
  });
  if (!r.ok) throw new Error('إطلاق الـworkflow فشل: ' + r.status);
}

/** Waits for the run of this job to finish, then returns the MP4 url. */
export async function waitForVideo({ owner, repo, token, id, onStatus = () => {}, timeoutMs = 8 * 60 * 1000 }) {
  const started = Date.now();
  // only runs created from now on belong to this job; an older finished run would look "done" instantly
  const since = started - 60 * 1000;
  let runId = null;
  while (Date.now() - started < timeoutMs) {
    await new Promise(r => setTimeout(r, 5000));
    const runs = await fetch(`${API}/repos/${owner}/${repo}/actions/runs?event=repository_dispatch&per_page=15`,
      { headers: headers(token) }).then(r => r.json());
    const all = (runs.workflow_runs || []).filter(r => (r.name || '') === 'render');
    let run = runId ? all.find(r => r.id === runId) : null;
    if (!run) {
      run = all.find(r => ((r.display_title || '').includes(id))) ||
        all.find(r => new Date(r.created_at).getTime() >= since);
    }
    if (run) {
      runId = run.id;
      onStatus(run.status === 'completed' ? 'خلص: ' + run.conclusion : 'بيرندر… (run ' + run.id + ')');
      if (run.status === 'completed') {
        if (run.conclusion !== 'success') throw new Error('الرندر فشل: ' + run.conclusion);
        const rel = await fetch(`${API}/repos/${owner}/${repo}/releases/tags/fream-${id}`,
          { headers: headers(token) }).then(r => r.json());
        const asset = (rel.assets || []).find(a => a.name.endsWith('.mp4'));
        if (!asset) throw new Error('مفيش ملف في الـrelease');
        return asset.browser_download_url;
      }
    } else {
      onStatus('مستني الـworkflow يبدأ…');
    }
  }
  throw new Error('الرندر خد وقت أطول من المتوقع');
}
