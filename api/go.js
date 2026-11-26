// Email click tracker: /api/go?id=<sheet row>
// Records the click in the outreach sheet (via CLICK_LOG_URL), then redirects to the homepage.
// If CLICK_LOG_URL is not set, or logging fails, the visitor is still redirected.

const SITE = 'https://www.builtbywatson.com/';
const BOT = /bot|crawl|spider|preview|scan|headless|curl|python|go-http|wget|monitor|proofpoint|mimecast|barracuda/i;

export default async function handler(req, res) {
  const id = String(req.query.id || '').replace(/[^0-9]/g, '').slice(0, 6);
  const ua = String(req.headers['user-agent'] || '');
  const isClick = req.method === 'GET' && id && !BOT.test(ua);

  if (isClick && process.env.CLICK_LOG_URL) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3000);
    try {
      await fetch(process.env.CLICK_LOG_URL + '?r=' + id, { signal: ctrl.signal, redirect: 'follow' });
    } catch (e) {
      // never block the redirect on a logging failure
    } finally {
      clearTimeout(timer);
    }
  }

  const target = SITE + '?utm_source=email&utm_medium=cold&utm_campaign=hvac-outreach' + (id ? '&utm_content=lead' + id : '');
  res.setHeader('Cache-Control', 'no-store');
  res.redirect(302, target);
}
