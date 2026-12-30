import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { parseArgs } from 'node:util'
import { validateBase } from './data.mjs'

const { values } = parseArgs({
  options: {
    draft: { type: 'boolean' },
    port: { type: 'string' },
    host: { type: 'string' },
  },
})
const out = values.draft ? 'stage' : 'dist'
const base = process.env.BASE_PATH || '/'
const port = Number(values.port ?? process.env.PORT ?? 3000)
const host = values.host || process.env.HOST || '127.0.0.1'
const mime = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.webp', 'image/webp'],
  ['.svg', 'image/svg+xml'],
])
validateBase(base)
if (!existsSync(join(out, 'index.html'))) throw Error('先にビルドを実行してください。')

// Preview only the output directory. A missing page must behave like a missing file on Pages.
const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const path = req.url.split('?')[0]
  const file = path.slice(base.length) || 'index.html'
  const type = mime.get(extname(file))
  if (path.startsWith(base) && /^[a-zA-Z0-9_./-]+$/.test(file) && !file.includes('..') && type) {
    try {
      const data = await readFile(join(out, file))
      res.writeHead(200, {
        'Content-Type': type,
        'Content-Length': data.length,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      })
      res.end(req.method === 'HEAD' ? undefined : data)
      return
    } catch {
      // During a rebuild a file may briefly be absent.
    }
  }
  res.writeHead(404).end('Not found')
})
server.listen(port, host, () => console.log(`http://${host}:${server.address().port}${base}`))
