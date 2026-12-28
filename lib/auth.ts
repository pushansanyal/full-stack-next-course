import NextAuth, { getServerSession, type NextAuthOptions } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { users } from '@/db/schema'
import { createHmac } from 'node:crypto'

const authSecret = process.env.NEXTAUTH_SECRET ||
  (process.env.DATABASE_URL
    ? createHmac('sha256', process.env.DATABASE_URL).update('blog-library-nextauth-v1').digest('base64')
    : undefined)

export const authOptions: NextAuthOptions = {
  secret: authSecret,
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [Credentials({
    credentials: { username: { label: 'Username' }, password: { label: 'Password', type: 'password' } },
    async authorize(credentials) {
      if (!credentials?.username || !credentials.password) return null
      const user = await db.query.users.findFirst({ where: eq(users.username, credentials.username) })
      if (!user || !await bcrypt.compare(credentials.password, user.passwordHash)) return null
      return { id: String(user.id), name: user.name }
    },
  })],
  callbacks: {
    async jwt({ token, user }) { if (user) token.uid = user.id; return token },
    async session({ session, token }) {
      if (session.user) (session.user as { id?: string }).id = String(token.uid)
      return session
    },
  },
}
export async function currentUser() {
  const session = await getServerSession(authOptions)
  const id = Number((session?.user as { id?: string } | undefined)?.id)
  return Number.isSafeInteger(id) && id > 0 ? db.query.users.findFirst({ where: eq(users.id, id) }) : null
}
export { NextAuth }
