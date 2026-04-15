import axios from 'axios'

// In dev, Vite proxies '/api' → localhost:5001, so baseURL '/api' just works.
// In production, set VITE_API_URL to the server's full URL (e.g. https://api.example.com).
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api'

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor — attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      if (!window.location.pathname.startsWith('/admin/login')) {
        window.location.href = '/admin/login'
      }
    }
    return Promise.reject(error)
  }
)

// Upload files to /api/media/upload
// Returns array of { url, originalName, size, mimetype }
export async function uploadFiles(files) {
  const formData = new FormData()
  const fileArray = Array.isArray(files) ? files : Array.from(files)
  fileArray.forEach((file) => formData.append('files', file))

  const { data } = await api.post('/media/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data.files ?? data
}

export default api
