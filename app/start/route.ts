// Opening the demo with no login lands you in as Alder & Finch, so nobody has to
// pick from a list first. It's still a signed cookie set by the server: who's
// asking comes from the login, never from the chat.
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { COOKIE, cookieOptions, signBuyer, TEST_BUYERS } from '../../lib/session.ts'

export async function GET(request: Request) {
  ;(await cookies()).set(COOKIE, signBuyer(TEST_BUYERS[0].id), cookieOptions())
  return NextResponse.redirect(new URL('/campaigns', request.url))
}
