// Runs the site as a Node.js web app and sends enquiries by email.
import http from 'node:http'
import nodemailer from 'nodemailer'
import app from './worker/index.js'

const { PORT = 3000, SMTP_HOST = 'smtp.hostinger.com', SMTP_PORT = 465, SMTP_USER, SMTP_PASSWORD, MAIL_TO } = process.env
const MAX_BODY = 64 * 1024

const mailer = SMTP_USER && SMTP_PASSWORD
  ? nodemailer.createTransport({
      host: SMTP_HOST, port: Number(SMTP_PORT), secure: Number(SMTP_PORT) === 465, requireTLS: true,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000
    })
  : null
if (!mailer) console.warn('SMTP_USER and SMTP_PASSWORD are not set: pages will work, but enquiries cannot be sent.')

async function sendEnquiry(siteEmail, [name, company, email, phone, area, message]) {
  if (!mailer) throw new Error('Email is not configured')
  await mailer.sendMail({
    from: { name: 'Website enquiry', address: SMTP_USER },
    to: MAIL_TO || siteEmail,
    replyTo: { name, address: email },
    subject: 'Website enquiry: ' + area,
    text: `Name: ${name}\nCompany: ${company || '-'}\nEmail: ${email}\nPhone: ${phone || '-'}\nBusiness area: ${area}\n\n${message}\n`
  })
}

async function readBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size <= MAX_BODY) chunks.push(chunk)
  }
  return size > MAX_BODY ? null : Buffer.concat(chunks)
}

// HTTPS ends at the host's proxy. Take the scheme from Origin when its host is ours,
// so that app.js can still reject submissions from other sites.
function baseUrl(req) {
  const host = req.headers['x-forwarded-host']?.split(',')[0].trim() || req.headers.host || 'localhost'
  const origin = req.headers.origin
  return origin === 'https://' + host || origin === 'http://' + host ? origin : 'https://' + host
}

const server = http.createServer(async (req, res) => {
  try {
    const hasBody = req.method === 'POST'
    if (!hasBody && req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end('Method not allowed')
    const body = hasBody ? await readBody(req) : undefined
    if (body === null) return res.writeHead(413).end('Request too large')

    const headers = {}
    for (const name of ['origin', 'content-type']) if (req.headers[name]) headers[name] = req.headers[name]
    const url = baseUrl(req) + (req.url.startsWith('/') ? req.url : '/')
    const response = await app.fetch(new Request(url, { method: req.method, headers, body }), { sendEnquiry })
    res.writeHead(response.status, { 'X-Content-Type-Options': 'nosniff', ...Object.fromEntries(response.headers) })
    res.end(Buffer.from(await response.arrayBuffer()))
  } catch (error) {
    console.error(req.method, req.url, error)
    if (!res.headersSent) res.writeHead(500)
    res.end('Server error')
  }
})
server.listen(PORT, () => console.log('Listening on port ' + PORT))
