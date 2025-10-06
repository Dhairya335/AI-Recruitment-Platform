'use client'

import { Brain, LogOut, User, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface DashboardHeaderProps {
  userName?: string
  userEmail?: string
  onLogout: () => void
  onForceLogout?: () => void
}

export function DashboardHeader({ userName = 'Candidate', userEmail, onLogout, onForceLogout }: DashboardHeaderProps) {
  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <Brain className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                AI Recruitment
              </h1>
              <p className="text-sm text-gray-500">
                Welcome back, {userName}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {userEmail && (
              <div className="flex items-center space-x-2 bg-blue-50 px-3 py-2 rounded-full">
                <User size={14} className="text-blue-600" />
                <span className="text-sm text-blue-700 font-medium">{userEmail}</span>
              </div>
            )}
            <div className="flex items-center space-x-2 bg-green-50 px-3 py-1 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm text-green-700 font-medium">Online</span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center space-x-2 text-gray-600 hover:text-red-600 hover:bg-red-50"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                  <MoreVertical size={14} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Normal Logout</span>
                </DropdownMenuItem>
                {onForceLogout && (
                  <DropdownMenuItem onClick={onForceLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Force Logout (Clear All)</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  )
}