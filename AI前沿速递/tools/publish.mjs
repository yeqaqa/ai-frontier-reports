// 把工作区的报告目录发布到 GitHub（Git Data API；本机 git 的 schannel 在沙箱下拿不到凭证）
// 用法：GH_TOKEN="$(gh auth token)" node AI前沿速递/tools/publish.mjs "提交信息"
import https from 'node:https'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const REPO = process.env.GH_REPO || 'yeqaqa/ai-frontier-reports'
const ROOTS = ['README.md', 'AI前沿速递', 'AI进步汇报表', 'docs']

const token = (process.env.GH_TOKEN || '').trim()
  || execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim()
if (!token) throw new Error('拿不到 gh token')

function api(method, url, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? Buffer.from(JSON.stringify(body), 'utf8') : null
    const req = https.request({
      hostname: 'api.github.com',
      path: url.startsWith('/repos/') ? url : '/repos/' + REPO + url,
      method,
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'dsh-publisher',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': payload.length } : {}),
      },
      timeout: 60000,
    }, res => {
      const chunks = []
      res.on('data', c => chunks.push(c))
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8')
        let json = null
        try { json = text ? JSON.parse(text) : null } catch { }
        if (res.statusCode >= 200 && res.statusCode < 300) resolve(json)
        else reject(new Error('HTTP ' + res.statusCode + ' ' + method + ' ' + url + ' :: ' + text.slice(0, 300)))
      })
    })
    req.on('timeout', () => req.destroy(new Error('timeout ' + url)))
    req.on('error', reject)
    if (payload) req.write(payload)
    req.end()
  })
}

function walk(p, out = []) {
  if (!fs.existsSync(p)) return out
  const st = fs.statSync(p)
  if (st.isDirectory()) for (const e of fs.readdirSync(p)) walk(path.join(p, e), out)
  else if (!/[\\/](node_modules|\.git)([\\/]|$)/.test(p)) out.push(p)
  return out
}

const files = ROOTS.flatMap(r => walk(r)).sort()
if (!files.length) throw new Error('没有找到要发布的文件')
const rel = f => f.split(path.sep).join('/')

const repo = await api('GET', '/repos/' + REPO)
const branch = process.env.GH_BRANCH || repo.default_branch || 'main'

let headSha = null, baseTree = null, empty = false
try {
  const ref = await api('GET', '/git/ref/heads/' + branch)
  headSha = ref.object.sha
  baseTree = (await api('GET', '/git/commits/' + headSha)).tree.sha
} catch (e) {
  const m = String(e.message)
  if (m.includes('HTTP 404') || m.includes('HTTP 409') || m.includes('Git Repository is empty')) empty = true
  else throw e
}

if (empty) {
  // 空仓库要先有一次提交，blob/tree API 才能用
  await api('PUT', '/contents/README.md', {
    message: '初始化仓库', content: Buffer.from('# AI 前沿观察\n\n初始化占位，随后由脚本覆盖。\n', 'utf8').toString('base64'),
  })
  const ref = await api('GET', '/git/ref/heads/' + branch)
  headSha = ref.object.sha
  baseTree = (await api('GET', '/git/commits/' + headSha)).tree.sha
}

const tree = []
for (const f of files) {
  const blob = await api('POST', '/git/blobs', {
    content: fs.readFileSync(f).toString('base64'), encoding: 'base64',
  })
  tree.push({ path: rel(f), mode: '100644', type: 'blob', sha: blob.sha })
}

const msg = process.argv[2] || '更新报告 ' + new Date().toISOString().slice(0, 16).replace('T', ' ')
const newTree = await api('POST', '/git/trees', { base_tree: baseTree, tree })
const newCommit = await api('POST', '/git/commits', { message: msg, tree: newTree.sha, parents: [headSha] })
await api('PATCH', '/git/refs/heads/' + branch, { sha: newCommit.sha, force: false })

console.log('已发布 ' + files.length + ' 个文件 → ' + REPO + ' @' + branch + ' ' + newCommit.sha.slice(0, 7))
console.log('https://github.com/' + REPO)
