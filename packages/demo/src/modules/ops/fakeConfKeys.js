/**
 * Config keys (#5639): a configuration's keys, dotted, for the tree list.
 * Each key says where its value lives, whether it is a secret, its rotation,
 * and whether the deployed value drifts from the repository's.
 */
const KEYS = [
  ['app.name', 'yaml'],
  ['app.locale', 'yaml'],
  ['app.debug', 'env', { drift: true }],
  ['db.main.host', 'env'],
  ['db.main.port', 'env'],
  ['db.main.user', 'vault'],
  ['db.main.password', 'vault', { secret: true, rotation: '90d' }],
  ['db.replica.host', 'env', { drift: true }],
  ['db.replica.password', 'vault', { secret: true, rotation: '90d' }],
  ['cache.redis.url', 'env'],
  ['cache.ttl', 'yaml'],
  ['mail.smtp.host', 'env'],
  ['mail.smtp.port', 'env'],
  ['mail.smtp.password', 'vault', { secret: true, rotation: '180d', drift: true }],
  ['mail.from', 'yaml'],
  ['marketplace.amazon.region', 'yaml'],
  ['marketplace.amazon.apps.admi.lwa_id', 'vault'],
  ['marketplace.amazon.apps.admi.lwa_secret', 'vault', { secret: true, rotation: '365d', drift: true }],
  ['marketplace.amazon.apps.admi.refresh_token', 'vault', { secret: true, rotation: '365d' }],
  ['marketplace.amazon.apps.reports.lwa_id', 'vault'],
  ['marketplace.amazon.apps.reports.lwa_secret', 'vault', { secret: true, rotation: '365d' }],
  ['marketplace.ebay.app_id', 'vault'],
  ['marketplace.ebay.cert_id', 'vault', { secret: true, rotation: '365d' }],
  ['marketplace.ebay.sandbox', 'yaml'],
  ['marketplace.cdiscount.api_key', 'vault', { secret: true, rotation: '90d', drift: true }],
  ['payments.stripe.public_key', 'yaml'],
  ['payments.stripe.secret_key', 'vault', { secret: true, rotation: '90d' }],
  ['payments.stripe.webhook_secret', 'vault', { secret: true, rotation: '90d' }],
  ['payments.paypal.client_id', 'vault'],
  ['payments.paypal.client_secret', 'vault', { secret: true, rotation: '180d' }],
  ['storage.s3.bucket', 'yaml'],
  ['storage.s3.region', 'yaml'],
  ['storage.s3.access_key', 'vault', { secret: true, rotation: '90d' }],
  ['storage.s3.secret_key', 'vault', { secret: true, rotation: '90d', drift: true }],
  ['search.elastic.url', 'env'],
  ['search.elastic.index_prefix', 'yaml'],
  ['monitoring.sentry.dsn', 'env'],
  ['monitoring.sentry.sample_rate', 'yaml', { drift: true }],
  ['monitoring.statsd.host', 'env'],
  // Groups (#5639): a carrier's credentials, edited together
  ['carrier.dhl', 'vault', { group: true }],
  ['carrier.dhl.login', 'vault'],
  ['carrier.dhl.password', 'vault', { secret: true, rotation: '90d', drift: true }],
  ['carrier.dhl.url', 'yaml'],
  ['carrier.ups.account', 'vault'],
  ['carrier.ups.api_key', 'vault', { secret: true, rotation: '180d' }],
  ['features.new_checkout', 'yaml'],
  ['features.bulk_export', 'yaml'],
]

const sample = (key, source, secret) => {
  if (secret) return '••••••••'
  if (key.endsWith('port')) return key.includes('db') ? '5432' : '587'
  if (key.endsWith('host')) return `${key.split('.')[1]}.internal`
  if (source === 'yaml' && /debug|sandbox|new_|bulk_/.test(key)) return 'false'
  return key.split('.').pop().replace(/_/g, '-')
}

// Many keys (#5670), the size of a real configuration, to feel the tree's speed:
// localStorage['qdadm-demo.confKeys.many'] = '1', then reload
const SERVICES = ['billing', 'catalog', 'orders', 'shipping', 'returns', 'pricing', 'stock', 'search', 'reviews', 'loyalty']
const ENVS = ['prod', 'staging', 'preprod', 'dev']
function many() {
  try {
    if (localStorage.getItem('qdadm-demo.confKeys.many') !== '1') return []
  } catch {
    return []
  }
  const out = []
  for (const svc of SERVICES) {
    for (const env of ENVS) {
      const at = `services.${svc}.${env}`
      out.push([`${at}.db.host`, 'env'], [`${at}.db.port`, 'env'], [`${at}.db.user`, 'vault'])
      out.push([`${at}.db.password`, 'vault', { secret: true, rotation: '90d', drift: env === 'staging' }])
      out.push([`${at}.api.url`, 'yaml'], [`${at}.api.timeout`, 'yaml', { drift: env === 'dev' }])
      out.push([`${at}.api.key`, 'vault', { secret: true, rotation: '180d' }])
      out.push([`${at}.cache.url`, 'env'], [`${at}.cache.ttl`, 'yaml'])
      out.push([`${at}.queue.url`, 'env'], [`${at}.queue.workers`, 'yaml'])
      // A group: the service's mail credentials, edited together
      out.push([`${at}.mail`, 'vault', { group: true }], [`${at}.mail.login`, 'vault'], [`${at}.mail.password`, 'vault', { secret: true, rotation: '90d' }])
      out.push([`${at}.features.new_checkout`, 'yaml'])
    }
  }
  return out
}

export const confKeys = [...KEYS, ...many()].map(([key, source, extra = {}], i) => ({
  id: i + 1,
  key,
  source,
  value: sample(key, source, !!extra.secret),
  secret: !!extra.secret,
  rotation: extra.rotation ?? null,
  drift: !!extra.drift,
  ...(extra.group ? { group: true, value: '', source: null } : {}),
}))
