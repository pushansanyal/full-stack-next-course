import Homepage from './homepage.mdx'
import Link from 'next/link'
export default function Home() {
  return <><article className="markdown card"><Homepage /></article><p className="mt-5"><Link href="/blogs">Browse blogs</Link></p></>
}
