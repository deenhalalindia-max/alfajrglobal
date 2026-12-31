// Exports the site as plain HTML files, plus submit.php for the enquiry form.
import fs from 'node:fs'
import app from '../worker/index.js'

const root = new URL('../', import.meta.url), out = new URL('html-site/', root)
const pages = ['about', 'businesses', 'leadership', 'contact', 'enquiry']
const get = async path => {
  const response = await app.fetch(new Request('https://example.com' + path), {})
  if (response.status !== 200) throw new Error(path + ': ' + response.status)
  return response
}
// Relative links also work when a page is opened directly from disk.
const relative = html => html
  .replace(/(href|src|action)="\/(?!\/)([^"?#]*)([^"]*)"/g, (_, attr, path, rest) =>
    `${attr}="${path === '' ? 'index.html' : path === 'submit' ? 'submit.php' : pages.includes(path) ? path + '.html' : path}${rest}"`)
  .replace("fetch('/submit'", "fetch('submit.php'")
  .replace(/© \d{4}/, '© <script>document.write(new Date().getFullYear())</script>')

fs.mkdirSync(out, { recursive: true })
let enquiry
for (const page of ['', ...pages]) {
  const html = relative(await (await get('/' + page)).text())
  if (page === 'enquiry') enquiry = html
  fs.writeFileSync(new URL((page || 'index') + '.html', out), html)
}
fs.writeFileSync(new URL('style.css', out), (await (await get('/style.css')).text()).replaceAll('url(/', 'url('))
for (const file of ['icon.svg', ...fs.readdirSync(new URL('assets/', root))])
  fs.writeFileSync(new URL(file, out), Buffer.from(await (await get('/' + file)).arrayBuffer()))

const areas = [...enquiry.matchAll(/<option>(.*?)<\/option>/g)].map(m => `'${m[1].replace(/['\\]/g, '\\$&')}'`)
const email = enquiry.match(/mailto:([^"]+)/)[1]
fs.writeFileSync(new URL('submit.php', out), fs.readFileSync(new URL('scripts/submit.php', root), 'utf8')
  .replaceAll('__EMAIL__', email).replace('__AREAS__', '[' + areas.join(', ') + ']'))
console.log('Exported to html-site/')
