import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start'

/**
 * Every page renders the same HTML for every visitor (favorites, history and
 * settings live in the browser, not on the server), so the CDN may keep a copy:
 * visitors and crawlers get the page from the nearest edge instead of waiting
 * for the server to render it. Browsers still revalidate on every visit, and a
 * new deploy starts with an empty CDN cache, so nobody sees an old version.
 * Only successful page responses are cached; errors and 404s are not.
 */
/**
 * Basic protection for every page. Deliberately no Content-Security-Policy:
 * srcdoc frames inherit it, and the code sandbox needs esm.sh, jsDelivr,
 * Google Fonts and inline scripts (see docs/DECISIONS). X-Frame-Options only
 * covers this document, never the preview frames inside it.
 */
const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'SAMEORIGIN',
}

const cachePages = createMiddleware({ type: 'request' }).server(async ({ next, request, handlerType }) => {
  const result = await next()
  const { response } = result
  if (
    handlerType === 'router' &&
    request.method === 'GET' &&
    response.status === 200 &&
    response.headers.get('content-type')?.startsWith('text/html') &&
    !response.headers.has('cache-control')
  ) {
    response.headers.set('cache-control', 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800')
  }
  if (handlerType === 'router' && response.headers.get('content-type')?.startsWith('text/html')) {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) if (!response.headers.has(name)) response.headers.set(name, value)
  }
  return result
})

/** Declaring a start instance replaces Start's default CSRF guard for server functions, so keep it explicitly. */
const csrf = createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === 'serverFn' })

export const startInstance = createStart(() => ({
  requestMiddleware: [csrf, cachePages],
}))
