/**
 * Builds the site for GitHub Pages and publishes dist/ to the `gh-pages`
 * branch of the `origin` remote.  Usage:  npm run deploy
 *
 * The site is served from https://<owner>.github.io/<repo>/, so it is built
 * with that base path. It is marked noindex while it is a demo.
 */
import { execSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'

const run = (cmd, opts = {}) => execSync(cmd, { stdio: 'inherit', ...opts })
const out = (cmd) => execSync(cmd).toString().trim()

const remote = out('git remote get-url origin')
const m = remote.match(/github\.com[/:]([^/]+)\/([^/.]+)(\.git)?$/)
if (!m) throw new Error(`origin is not a GitHub repo: ${remote}`)
const [, owner, repo] = m

run('npm run build', {
  env: {
    ...process.env,
    BASE_PATH: `/${repo}/`,
    VITE_SITE_URL: `https://${owner.toLowerCase()}.github.io/${repo}`,
    VITE_APPOINTMENT_ENDPOINT: process.env.VITE_APPOINTMENT_ENDPOINT ?? '',
    VITE_ROBOTS: process.env.VITE_ROBOTS ?? 'noindex, nofollow',
  },
})

writeFileSync('dist/.nojekyll', '')
rmSync('dist/.git', { recursive: true, force: true })
const git = (args) => run(`git ${args}`, { cwd: 'dist' })
git('init -q -b gh-pages')
git('add -A')
git('-c user.name="deploy" -c user.email="deploy@localhost" commit -q -m "Deploy"')
git(`push -q -f ${remote} gh-pages`)
rmSync('dist/.git', { recursive: true, force: true })
console.log(`\nPublicat: https://${owner.toLowerCase()}.github.io/${repo}/`)
