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

/* ---------- المشاريع: نفس المشروع في التطبيق وعلى المتصفح ----------
 * المشروع بيتحفظ في الريبو نفسه (مجلد projects/) بالتوكن بتاع المستخدم،
 * فأي جهاز بيفتح المنصة بيشوف نفس المشاريع. الصوت بيفضل على الجهاز.
 */
const P = 'projects';

const b64enc = (s) => btoa(unescape(encodeURIComponent(s)));
const b64dec = (s) => decodeURIComponent(escape(atob(String(s).replace(/\s/g, ''))));

async function contentsUrl(owner, repo, path) {
  return `${API}/repos/${owner}/${repo}/contents/${path}`;
}

export async function putProjectRemote({ owner, repo, token, project }) {
  const path = `${P}/${project.id}.json`;
  const body = { message: 'project ' + project.id, content: b64enc(JSON.stringify(project, null, 1)) };
  const cur = await fetch(await contentsUrl(owner, repo, path), { headers: headers(token) });
  if (cur.ok) {
    const j = await cur.json();
    if (j && j.sha) body.sha = j.sha;
  }
  const r = await fetch(await contentsUrl(owner, repo, path), { method: 'PUT', headers: headers(token), body: JSON.stringify(body) });
  if (!r.ok) throw new Error('رفع المشروع فشل: ' + r.status);
  return true;
}

export async function listProjectsRemote({ owner, repo, token }) {
  const r = await fetch(await contentsUrl(owner, repo, P), { headers: headers(token) });
  if (r.status === 404) return [];
  if (!r.ok) throw new Error('قايمة مشاريع جيت هاب فشلت: ' + r.status);
  const items = await r.json();
  return (Array.isArray(items) ? items : [])
    .filter(f => f.name && f.name.endsWith('.json'))
    .map(f => ({ id: f.name.replace(/\.json$/, ''), sha: f.sha, remote: true }));
}

export async function getProjectRemote({ owner, repo, token, id }) {
  const r = await fetch(await contentsUrl(owner, repo, `${P}/${id}.json`), { headers: headers(token) });
  if (!r.ok) throw new Error('مشروع جيت هاب مش موجود: ' + r.status);
  const j = await r.json();
  return JSON.parse(b64dec(j.content));
}

export async function deleteProjectRemote({ owner, repo, token, id }) {
  const path = `${P}/${id}.json`;
  const cur = await fetch(await contentsUrl(owner, repo, path), { headers: headers(token) });
  if (!cur.ok) return false;
  const j = await cur.json();
  const r = await fetch(await contentsUrl(owner, repo, path), {
    method: 'DELETE', headers: headers(token),
    body: JSON.stringify({ message: 'delete project ' + id, sha: j.sha }),
  });
  return r.ok;
}

/** One call that says what is actually wrong: the token's account, the repo, and whether it can be written. */
export async function checkAccess({ owner, repo, token }) {
  const out = { tokenUser: null, repoOk: false, canPush: false, status: 0, repoStatus: 0 };
  try {
    const me = await fetch(`${API}/user`, { headers: headers(token) });
    out.status = me.status;
    if (me.ok) { const j = await me.json(); out.tokenUser = j.login; }
  } catch (e) { out.status = -1; }
  try {
    const r = await fetch(`${API}/repos/${owner}/${repo}`, { headers: headers(token) });
    out.repoStatus = r.status;
    if (r.ok) {
      const j = await r.json();
      out.repoOk = true;
      out.canPush = !!(j.permissions && j.permissions.push);
      out.private = !!j.private;
    }
  } catch (e) { out.repoStatus = -1; }
  return out;
}
