import postgres from 'postgres'
import bcrypt from 'bcryptjs'

if (!process.env.DATABASE_URL || !process.env.SEED_PASSWORD) {
  throw new Error('DATABASE_URL and SEED_PASSWORD are required')
}
if (process.env.NODE_ENV === 'production') {
  throw new Error('Seeding is disabled in production')
}
const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false })
try {
  const passwordHash = await bcrypt.hash(process.env.SEED_PASSWORD, 10)
  await sql.begin(async tx => {
    const [user] = await tx`insert into users (username, name, password_hash)
      values ('course-demo', 'Course Demo', ${passwordHash})
      on conflict (username) do update set username = excluded.username
      returning id`
    await tx`insert into blogs (title, author, url, user_id)
      select 'Learning Next.js', 'Course Demo', 'https://nextjs.org/learn', ${user.id}
      where not exists (select 1 from blogs where title = 'Learning Next.js' and user_id = ${user.id})`
  })
  console.log('Local course demonstration data is ready.')
} finally {
  await sql.end()
}
