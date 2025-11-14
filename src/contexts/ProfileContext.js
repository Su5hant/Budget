'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '@/lib/api'

const ProfileContext = createContext()

export const useProfile = () => {
  const context = useContext(ProfileContext)
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider')
  }
  return context
}

export const ProfileProvider = ({ children }) => {
  const [currentProfile, setCurrentProfile] = useState(null)
  const [permissions, setPermissions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadProfileContext()
  }, [])

  const loadProfileContext = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const token = localStorage.getItem('budget_token')
      if (!token) {
        setCurrentProfile(null)
        setPermissions([])
        setIsLoading(false)
        return
      }

      // Add a timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Profile loading timeout')), 5000)
      )

      const result = await Promise.race([
        authAPI.getCurrentUser(),
        timeoutPromise
      ])
      
      if (result.success && result.data) {
        // Create a simplified profile from user data
        const profile = {
          id: result.data.id,
          name: `${result.data.firstName} ${result.data.lastName}`.trim(),
          profile_type: 'PERSONAL',
          user_id: result.data.id,
          email: result.data.email
        }

        setCurrentProfile(profile)
        setPermissions(['view', 'create', 'edit', 'delete']) // Basic permissions
      } else {
        throw new Error(result.error?.message || 'Failed to load user information')
      }
    } catch (error) {
      setError(error.message || 'Failed to load profile information')
      
      // Clear profile data on error
      setCurrentProfile(null)
      setPermissions([])
    } finally {
      setIsLoading(false)
    }
  }

  const hasPermission = (permission) => {
    if (!permissions || permissions.length === 0) return true // Allow basic operations
    return permissions.includes(permission)
  }

  const isPersonalProfile = true // Always personal now

  const contextValue = {
    currentProfile,
    permissions,
    isLoading,
    error,
    refreshProfileContext: loadProfileContext,
    hasPermission,
    isPersonalProfile,
    // Removed group functionality - provide defaults to avoid breaking existing components
    currentGroup: null,
    canManageGroup: false,
    getProfileDisplayName: () => {
      if (!currentProfile) {
        return 'Personal Budget'
      }
      return currentProfile.name || 'Personal Budget'
    },
    getProfileType: () => 'PERSONAL'
  }

  return (
    <ProfileContext.Provider value={contextValue}>
      {children}
    </ProfileContext.Provider>
  )
}

export default ProfileProvider
