import { DefaultSession, DefaultUser } from 'next-auth'
import { DefaultJWT } from 'next-auth/jwt'

interface ICompany {
  id: string
  name: string
  status: string
  isActive: boolean
}

declare module 'next-auth' {
  interface Session {
    user: {
      id?: string
      role?: string
      company?: ICompany | null
    } & DefaultSession['user']
  }

  interface User extends DefaultUser {
    role?: string
    company?: ICompany | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    role?: string
    company?: ICompany | null
  }
}

