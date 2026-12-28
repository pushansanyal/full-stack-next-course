'use server'
import { db } from '@/db'
import { users, blogs, readingList } from '@/db/schema'
import { currentUser } from '@/lib/auth'
import { eq, and, sql } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export type FormState = { errors?: Record<string, string>; values?: Record<string, string> }
const field = (data: FormData, name: string) => String(data.get(name) ?? '').trim()
export async function registerUser(_state: FormState, data: FormData): Promise<FormState> {
  const username = field(data, 'username'), name = field(data, 'name')
  const password = String(data.get('password') ?? ''), confirm = String(data.get('passwordConfirm') ?? '')
  const errors: Record<string,string> = {}
  if (username.length < 4) errors.username = 'Username must contain at least 4 characters'
  if (password.length < 4) errors.password = 'Password must contain at least 4 characters'
  if (password !== confirm) errors.passwordConfirm = 'Passwords do not match'
  if (!name) errors.name = 'Name is required'
  if (await db.query.users.findFirst({ where: eq(users.username, username) })) errors.username = 'Username already exists'
  if (Object.keys(errors).length) return { errors, values: { username, name } }
  await db.insert(users).values({ username, name, passwordHash: await bcrypt.hash(password, 10) })
  ;(await cookies()).set('notice', 'Registration successful', { path: '/', sameSite: 'lax' })
  redirect('/login')
}
export async function createBlog(_state: FormState, data: FormData): Promise<FormState> {
  const user = await currentUser()
  if (!user) return { errors: { general: 'Please log in first' } }
  const title = field(data, 'title'), author = field(data, 'author'), url = field(data, 'url')
  const errors: Record<string,string> = {}
  for (const [key, value] of Object.entries({ title, author, url })) if (value.length < 5) errors[key] = key + ' must contain at least 5 characters'
  if (url.length >= 5) {
    try { const parsed = new URL(url); if (!['http:', 'https:'].includes(parsed.protocol)) errors.url = 'Enter an HTTP URL' }
    catch { errors.url = 'Enter a valid URL' }
  }
  if (Object.keys(errors).length) return { errors, values: { title, author, url } }
  const [blog] = await db.insert(blogs).values({ title, author, url, userId: user.id }).returning()
  await db.insert(readingList).values({ userId: user.id, blogId: blog.id }).onConflictDoNothing()
  revalidatePath('/blogs'); revalidatePath('/me')
  ;(await cookies()).set('notice', 'Blog created', { path: '/', sameSite: 'lax' })
  redirect('/blogs')
}
export async function likeBlog(data: FormData) {
  if (!await currentUser()) return
  const id = Number(data.get('id'))
  if (!Number.isSafeInteger(id)) return
  await db.update(blogs).set({ likes: sql`${blogs.likes} + 1` }).where(eq(blogs.id, id))
  revalidatePath('/blogs'); revalidatePath('/blogs/' + id)
}
export async function generateToken() {
  const user = await currentUser()
  if (!user) redirect('/login')
  await db.update(users).set({ token: crypto.randomUUID() }).where(eq(users.id, user.id))
  revalidatePath('/me')
}
export async function addReading(data: FormData) {
  const user = await currentUser()
  const blogId = Number(data.get('id'))
  if (!user || !Number.isSafeInteger(blogId)) return
  await db.insert(readingList).values({ userId: user.id, blogId }).onConflictDoNothing()
  revalidatePath('/me'); revalidatePath('/blogs/' + blogId)
}
export async function markRead(data: FormData) {
  const user = await currentUser()
  const id = Number(data.get('id'))
  if (!user || !Number.isSafeInteger(id)) return
  await db.update(readingList).set({ read: true }).where(and(eq(readingList.id, id), eq(readingList.userId, user.id)))
  revalidatePath('/me')
}

