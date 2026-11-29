// Builds animated stats cards (dark + light) from the GitHub GraphQL API.
// Usage: GITHUB_TOKEN=... node profile-stats.mjs <login> <outDir>
import { writeFileSync, mkdirSync } from 'node:fs'

const [login, outDir = 'dist'] = process.argv.slice(2)
const token = process.env.GITHUB_TOKEN
if (!login || !token) throw new Error('usage: GITHUB_TOKEN=... node profile-stats.mjs <login> [outDir]')

const query = `query($login: String!) {
  user(login: $login) {
    createdAt
    followers { totalCount }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      restrictedContributionsCount
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } }
    }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100) {
      totalCount
      nodes { stargazerCount languages(first: 12, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } } }
    }
  }
}`
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-stats' },
  body: JSON.stringify({ query, variables: { login } }),
})
const json = await res.json()
if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json))
const u = json.data.user

// ---- numbers
const cal = u.contributionsCollection.contributionCalendar
const days = cal.weeks.flatMap((w) => w.contributionDays)
const totalContrib = cal.totalContributions + (u.contributionsCollection.restrictedContributionsCount ?? 0)
const plural = (n, w) => `${fmt(n)} ${w}${n === 1 ? '' : 's'}`
const stars = u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0)
let streak = 0, best = 0, run = 0
for (const d of days) { run = d.contributionCount > 0 ? run + 1 : 0; best = Math.max(best, run) }
for (let i = days.length - 1; i >= 0; i--) {
  if (days[i].contributionCount > 0) streak++
  else if (i === days.length - 1) continue // today may still be empty
  else break
}
const langs = new Map()
for (const r of u.repositories.nodes) for (const e of r.languages.edges) {
  const cur = langs.get(e.node.name) ?? { size: 0, color: e.node.color ?? '#888' }
  cur.size += e.size; langs.set(e.node.name, cur)
}
const total = [...langs.values()].reduce((a, l) => a + l.size, 0) || 1
const top = [...langs.entries()].sort((a, b) => b[1].size - a[1].size).slice(0, 6).map(([name, l]) => ({ name, color: l.color, pct: (l.size / total) * 100 }))

// ---- render
const W = 1200, H = 300
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif"
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace"
const themes = {
  dark: { bg0: '#07060d', bg1: '#120d24', border: '#2a2245', text: '#f5f3ff', dim: '#8c86a8', accent: '#a78bfa', track: '#1d1833', cells: ['#161229', '#3b2a6b', '#5b3fb0', '#7c5cff', '#c4b5fd'] },
  light: { bg0: '#fbfaff', bg1: '#f1ecff', border: '#e2daf7', text: '#1d1830', dim: '#6b6585', accent: '#7c3aed', track: '#e9e3fb', cells: ['#ece7fb', '#d6c9fb', '#a78bfa', '#7c3aed', '#4c1d95'] },
}
const fmt = (n) => n.toLocaleString('en-US')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')

function card(t) {
  const stats = [
    ['CONTRIBUTIONS', fmt(totalContrib), 'last 12 months'],
    ['CURRENT STREAK', `${streak}d`, `best ${best}d`],
    ['PUBLIC REPOS', fmt(u.repositories.totalCount), plural(stars, 'star')],
    ['COMMITS', fmt(u.contributionsCollection.totalCommitContributions), plural(u.contributionsCollection.totalPullRequestContributions, 'pull request')],
  ]
  const statEls = stats.map(([k, v, sub], i) => {
    const x = 40 + (i % 2) * 175, y = 70 + Math.floor(i / 2) * 112, b = (0.15 + i * 0.12).toFixed(2)
    return `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${b}s" dur=".6s" fill="freeze"/>
      <text x="${x}" y="${y}" font-family="${MONO}" font-size="11" letter-spacing="1.6" fill="${t.dim}">${k}</text>
      <text x="${x}" y="${y + 44}" font-family="${FONT}" font-size="38" font-weight="800" fill="${t.text}">${esc(v)}</text>
      <text x="${x}" y="${y + 66}" font-family="${MONO}" font-size="12" fill="${t.accent}">${esc(sub)}</text></g>`
  }).join('')

  // heatmap: last 26 weeks
  const weeks = cal.weeks.slice(-26)
  const max = Math.max(1, ...days.map((d) => d.contributionCount))
  const lvl = (c) => (c === 0 ? 0 : Math.min(4, 1 + Math.floor((c / max) * 3.999)))
  const cs = 13, gap = 3, hx = 400, hy = 92
  const cells = weeks.map((w, wi) => w.contributionDays.map((d) => {
    const dow = new Date(d.date + 'T00:00:00Z').getUTCDay()
    return `<rect x="${hx + wi * (cs + gap)}" y="${hy + dow * (cs + gap)}" width="${cs}" height="${cs}" rx="3" fill="${t.cells[lvl(d.contributionCount)]}" opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${(0.3 + wi * 0.035).toFixed(2)}s" dur=".4s" fill="freeze"/></rect>`
  }).join('')).join('')
  const legend = t.cells.map((c, i) => `<rect x="${hx + 290 + i * 17}" y="230" width="12" height="12" rx="3" fill="${c}"/>`).join('')

  // languages
  const lx = 860, lw = 300
  let acc = 0
  const bar = top.map((l, i) => {
    const w = (l.pct / 100) * lw, x = lx + acc; acc += w
    return `<rect x="${x.toFixed(1)}" y="92" width="0" height="10" fill="${l.color}"><animate attributeName="width" from="0" to="${Math.max(w - 2, 1).toFixed(1)}" begin="${(0.4 + i * 0.12).toFixed(2)}s" dur=".7s" fill="freeze" calcMode="spline" keySplines=".2 .8 .2 1" keyTimes="0;1"/></rect>`
  }).join('')
  const rows = top.map((l, i) => {
    const x = lx + (i % 2) * 155, y = 136 + Math.floor(i / 2) * 32
    return `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${(0.6 + i * 0.1).toFixed(2)}s" dur=".5s" fill="freeze"/><circle cx="${x + 5}" cy="${y - 4}" r="5" fill="${l.color}"/><text x="${x + 18}" y="${y}" font-family="${FONT}" font-size="14" fill="${t.text}">${esc(l.name)}</text><text x="${x + 145}" y="${y}" text-anchor="end" font-family="${MONO}" font-size="12" fill="${t.dim}">${l.pct.toFixed(1)}%</text></g>`
  }).join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
<title id="t">${esc(login)} — ${fmt(totalContrib)} contributions in the last year, ${u.repositories.totalCount} public repos. Top languages: ${top.map((l) => l.name).join(', ')}.</title>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.bg0}"/><stop offset="1" stop-color="${t.bg1}"/></linearGradient>
  <clipPath id="c"><rect x="0" y="0" width="${W}" height="${H}" rx="16"/></clipPath>
</defs>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect x="${lx}" y="92" width="${lw}" height="10" rx="5" fill="${t.track}"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${t.border}"/>
<path d="M360 40V260M820 40V260" stroke="${t.border}"/>
${statEls}
<text x="${hx}" y="70" font-family="${MONO}" font-size="11" letter-spacing="1.6" fill="${t.dim}">LAST 26 WEEKS</text>
${cells}
<text x="${hx}" y="241" font-family="${MONO}" font-size="11" fill="${t.dim}">updated ${new Date().toISOString().slice(0, 10)}</text>
<text x="${hx + 282}" y="241" text-anchor="end" font-family="${MONO}" font-size="11" fill="${t.dim}">less</text>${legend}<text x="${hx + 380}" y="241" font-family="${MONO}" font-size="11" fill="${t.dim}">more</text>
<text x="${lx}" y="70" font-family="${MONO}" font-size="11" letter-spacing="1.6" fill="${t.dim}">TOP LANGUAGES</text>
<g clip-path="url(#lb)">${bar}</g>
<clipPath id="lb"><rect x="${lx}" y="92" width="${lw}" height="10" rx="5"/></clipPath>
${rows}
</svg>`
}

mkdirSync(outDir, { recursive: true })
for (const [k, t] of Object.entries(themes)) writeFileSync(`${outDir}/stats-${k}.svg`, card(t))
console.log(`stats: ${totalContrib} contributions, streak ${streak}, ${u.repositories.totalCount} repos, langs ${top.map((l) => l.name).join(',')}`)
