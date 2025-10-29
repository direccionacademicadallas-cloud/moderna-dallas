import React from 'react'
import { useAuth } from '../hooks/useAuth'

interface DevUser {
  id: string
  email: string
  name: string
  googleId: string
  accessLevel: number
}

const devUsers: DevUser[] = [
  {
    id: '1',
    email: 'admin@modernadallas.com',
    name: 'Administrador Sistema',
    googleId: 'dev-admin-123',
    accessLevel: 3
  },
  {
    id: '2', 
    email: 'supervisor@modernadallas.com',
    name: 'Supervisor General',
    googleId: 'dev-supervisor-123',
    accessLevel: 2
  },
  {
    id: '3',
    email: 'instructor@modernadallas.com', 
    name: 'Instructor Principal',
    googleId: 'dev-instructor-123',
    accessLevel: 1
  }
]

export const DevLoginButton: React.FC = () => {
  const { login } = useAuth()

  const handleDevLogin = (user: DevUser) => {
    // Simular login exitoso
    login(user)
  }

  // Solo mostrar en desarrollo
  if (process.env.NODE_ENV === 'production') {
    return null
  }

  return (
    <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
      <h3 className="text-sm font-medium text-yellow-800 mb-3">
        🔧 Modo Desarrollo - Login Rápido
      </h3>
      <div className="space-y-2">
        {devUsers.map((user) => (
          <button
            key={user.id}
            onClick={() => handleDevLogin(user)}
            className="w-full text-left px-3 py-2 text-sm bg-white border border-yellow-300 rounded hover:bg-yellow-50 transition-colors"
          >
            <div className="font-medium text-gray-900">{user.name}</div>
            <div className="text-gray-600">{user.email}</div>
            <div className="text-xs text-gray-500">
              Nivel: {user.accessLevel === 3 ? 'Admin' : user.accessLevel === 2 ? 'Supervisor' : 'Instructor'}
            </div>
          </button>
        ))}
      </div>
      <p className="text-xs text-yellow-700 mt-2">
        💡 Estos botones solo aparecen en desarrollo para probar la aplicación sin configurar Google OAuth.
      </p>
    </div>
  )
}