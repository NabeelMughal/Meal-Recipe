
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/firebase-client'
import { db } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'
import { AccountForm } from '@/components/account-form'

export default function AccountPage() {
  const router = useRouter()

  const [account, setAccount] = useState<{
    email: string
    userId: string
    name: string
  } | null>(null)

  useEffect(() => {
    let active = true

    async function loadAccount() {
      try {
        const firebase = createClient()
        const { data: { user } } = await firebase.auth.getUser()

        if (!user) {
          router.replace('/?auth=login')
          return
        }

        const profileRef = doc(db, 'profiles', user.uid)
        const profileSnap = await getDoc(profileRef)

        if (active) {
          setAccount({
            email: user.email ?? '',
            userId: user.uid,
            name: profileSnap.exists()
              ? profileSnap.data().full_name ?? ''
              : ''
          })
        }
      } catch (error) {
        console.error('Failed to load account:', error)
      }
    }

    loadAccount()

    return () => {
      active = false
    }
  }, [router])

  if (!account) {
    return <div className="min-h-screen bg-background" />
  }

  return (
    <AccountForm
      email={account.email}
      initialName={account.name}
      userId={account.userId}
    />
  )
}
