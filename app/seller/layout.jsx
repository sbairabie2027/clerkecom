'use client'
import Load from '@/components/seller/Load'
import Navbar from '@/components/seller/Navbar'
import Sidebar from '@/components/seller/Sidebar'
import { useAppContext } from '@/context/AppContext'
import { useUser } from '@clerk/nextjs'

import React from 'react'

const Layout = ({ children }) => {
  
  const { isSignedIn } = useUser();
  const { isSeller } = useAppContext();

  return (
    <>
      {(isSeller && isSignedIn) && (
        <div>
          <Navbar />
          <div className='flex w-full'>
            <Sidebar />
            {children}
          </div>
        </div>)
      }
      {(!isSeller || !isSignedIn) && (

        <Load />
      )}
    </>
  )
}

export default Layout