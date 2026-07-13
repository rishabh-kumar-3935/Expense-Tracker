
// Simple auth reducer with localStorage persistence
export const login = (payload) => ({
    type: 'auth/login',
    payload,
})

export const logout = () => ({
    type: 'auth/logout',
})

const saved = (typeof window !== 'undefined' && window.localStorage.getItem('auth'))
    ? JSON.parse(window.localStorage.getItem('auth'))
    : null

const initialState = saved || {
    status: false,
    userData: null,
    token: null,
}

export default function authReducer(state = initialState, action) {
    switch (action.type) {
        case 'auth/login': {
            const { user, token } = action.payload || {}
            const next = {
                ...state,
                status: true,
                userData: user || action.payload,
                token: token || (action.payload && action.payload.token) || null,
            }
            try {
                if (typeof window !== 'undefined') window.localStorage.setItem('auth', JSON.stringify(next))
            } catch (e) {
                // ignore
            }
            return next
        }

        case 'auth/logout': {
            try {
                if (typeof window !== 'undefined') window.localStorage.removeItem('auth')
            } catch (e) {
                // ignore
            }
            return {
                ...state,
                status: false,
                userData: null,
                token: null,
            }
        }

        default:
            return state
    }
}