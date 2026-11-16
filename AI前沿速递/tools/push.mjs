// 企业微信群机器人推送（Node 实现，走 OpenSSL TLS，不依赖 Windows 证书存储）
import https from 'node:https'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const cfgPath = path.join(os.homedir(), '.dsh', 'tools', 'wecom', 'config.json')
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'))
const hook = String(cfg.webhook || '')
const m = hook.match(/key=([0-9a-fA-F-]{10,})/)
if (!m) { console.error('发送失败：config.json 里没有有效 webhook'); process.exit(1) }
const key = m[1]

function post(uri, bodyBuf, ctype) {
  return new Promise((resolve, reject) => {
    const u = new URL(uri)
    const req = https.request({
      hostname: u.hostname, path: u.pathname + u.search, method: 'POST',
      headers: { 'Content-Type': ctype, 'Content-Length': bodyBuf.length }, timeout: 60000,
    }, res => {
      const chunks = []
      res.on('data', c => chunks.push(c))
      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
    req.end(bodyBuf)
  })
}

const postJson = async (uri, obj) => JSON.parse(await post(uri, Buffer.from(JSON.stringify(obj), 'utf8'), 'application/json; charset=utf-8').catch(e => { throw e }))

async function sendText(text) {
  let t = text
  if (Buffer.byteLength(t, 'utf8') > 2000) {
    while (Buffer.byteLength(t, 'utf8') > 1900) t = t.slice(0, -1)
    t += '…'
  }
  const r = await postJson(hook, { msgtype: 'text', text: { content: t } })
  if (r.errcode !== 0) throw new Error('errcode=' + r.errcode + ' ' + r.errmsg)
  return '已发送文本'
}

async function sendFile(file) {
  const st = fs.statSync(file)
  if (st.size > 20 * 1024 * 1024) throw new Error('文件超过 20MB')
  const bnd = '----dsh' + Date.now()
  const head = Buffer.from('--' + bnd + '\r\nContent-Disposition: form-data; name="media"; filename="' + path.basename(file) + '"; filelength=' + st.size + '\r\nContent-Type: application/octet-stream\r\n\r\n', 'utf8')
  const tail = Buffer.from('\r\n--' + bnd + '--\r\n', 'utf8')
  const body = Buffer.concat([head, fs.readFileSync(file), tail])
  const up = 'https://qyapi.weixin.qq.com/cgi-bin/webhook/upload_media?key=' + key + '&type=file'
  const j = JSON.parse(await post(up, body, 'multipart/form-data; boundary=' + bnd))
  if (!j.media_id) throw new Error('上传失败：' + JSON.stringify(j))
  const r = await postJson(hook, { msgtype: 'file', file: { media_id: j.media_id } })
  if (r.errcode !== 0) throw new Error('errcode=' + r.errcode + ' ' + r.errmsg)
  return '已发送文件：' + path.basename(file)
}

const args = process.argv.slice(2)
try {
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--text' && args[i + 1]) { console.log(await sendText(args[++i])) }
    else if (args[i] === '--text-file' && args[i + 1]) { console.log(await sendText(fs.readFileSync(args[++i], 'utf8'))) }
    else if (args[i] === '--file' && args[i + 1]) { console.log(await sendFile(args[++i])) }
  }
} catch (e) {
  console.error('发送失败：' + e.message)
  process.exit(1)
}
