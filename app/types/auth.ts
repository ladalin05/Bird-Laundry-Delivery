export interface User {
    id: string
    username?: string
    email: string
    role: string
    permissions: string[]
    name?: string
    avatar?: string
}

export interface LoginCredentials {
    email: string
    password: string
}

export interface AuthResponse {
    user: User
    token: string
}
