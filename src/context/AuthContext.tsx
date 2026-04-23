import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  browserLocalPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import type { User } from 'firebase/auth'
import { auth, googleProvider } from '../lib/firebase'

interface AuthContextValue {
  user: User | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  logOut: () => Promise<void>
}

interface FirebaseAuthError {
  code?: string
}

export function mapFirebaseAuthError(error: unknown): string {
  const code = (error as FirebaseAuthError | undefined)?.code

  switch (code) {
    case 'auth/configuration-not-found':
      return 'Firebase Google sign-in configuration was not found. Enable Google provider in Firebase Console > Authentication > Sign-in method.'
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized. Add localhost (and 127.0.0.1 if needed) in Firebase Console > Authentication > Settings > Authorized domains.'
    case 'auth/popup-blocked':
      return 'Popup was blocked by the browser. Allow popups for this site and try again.'
    case 'auth/cancelled-popup-request':
      return 'Only one sign-in popup can be open at a time. Please finish the existing popup and retry.'
    case 'auth/popup-closed-by-user':
      return 'The sign-in popup was closed before completion.'
    default:
      return 'Google sign-in failed. Please try again.'
  }
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const signInInFlightRef = useRef<Promise<void> | null>(null)

  useEffect(() => {
    let isMounted = true
    let unsubscribe = () => {}

    void setPersistence(auth, browserLocalPersistence)
      .catch(() => {
        // If setting persistence fails, Firebase still provides session state.
      })
      .finally(() => {
        unsubscribe = onAuthStateChanged(auth, (nextUser) => {
          if (!isMounted) {
            return
          }

          setUser(nextUser)
          setLoading(false)
        })
      })

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [])

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signInWithGoogle: async () => {
        if (signInInFlightRef.current) {
          return signInInFlightRef.current
        }

        const signInPromise = signInWithPopup(auth, googleProvider)
          .then(() => {
            return
          })
          .finally(() => {
            signInInFlightRef.current = null
          })

        signInInFlightRef.current = signInPromise
        return signInPromise
      },
      logOut: async () => {
        await signOut(auth)
      },
    }),
    [loading, user],
  )

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
