'use server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { COOKIE, signBuyer, TEST_BUYERS } from '../lib/session.ts'

export async function signIn(formData: FormData) {
  const buyerId = String(formData.get('buyerId'))
  // Only the listed test buyers can sign in.
  if (!TEST_BUYERS.some((b) => b.id === buyerId)) redirect('/')
  ;(await cookies()).set(COOKIE, signBuyer(buyerId), {
    httpOnly: true, // page scripts can't read it
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  })
  redirect('/chat')
}

export async function signOut() {
  ;(await cookies()).delete(COOKIE)
  redirect('/')
}
