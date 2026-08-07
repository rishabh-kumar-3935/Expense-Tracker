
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

const init = saved || {
  status: false,
  userData: null,
  token: null,
}

export default function authReducer(state = init, action) {
  switch (action.type) {
    case 'auth/login': {
      const { user, token } = action.payload || {}
      const newState = {
        ...state,
        status: true,
        userData: user || action.payload,
        token: token || null,
      }
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('auth', JSON.stringify(newState))
        }
      } catch (e) {
        // ignore
      }
      return newState
    }

    case 'auth/logout': {
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem('auth')
        }
      } catch (e) {
        // ignore
      }
      return {
        status: false,
        userData: null,
        token: null,
      }
    }

    default:
      return state
  }
}