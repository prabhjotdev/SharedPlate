import { useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../../services/firebase'
import { registerUser } from '../../services/accountService'
import { useAppDispatch, useAppSelector } from '../../store'
import { setUser, setAllowed, setError, logout } from '../../store/authSlice'

interface AuthProviderProps {
  children: React.ReactNode
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const dispatch = useAppDispatch()
  const { user, attempt } = useAppSelector((state) => state.auth)

  useEffect(() => {
    return onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        dispatch(logout())
        return
      }
      dispatch(
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName,
        })
      )
    })
  }, [dispatch])

  useEffect(() => {
    if (!user) return
    let current = true
    registerUser(user)
      .then(() => {
        if (current) dispatch(setAllowed(true))
      })
      .catch((error) => {
        console.error('Error checking/adding allowed users:', error)
        if (current) dispatch(setError('Couldn’t open SharedPlate'))
      })
    return () => {
      current = false
    }
  }, [dispatch, user, attempt])

  return <>{children}</>
}
