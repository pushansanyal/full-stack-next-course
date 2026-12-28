import { execSync } from 'node:child_process'

if (process.env.DATABASE_URL) {
  execSync('npm run db:migrate', { stdio: 'inherit' })
}
execSync('npm run build', { stdio: 'inherit' })
