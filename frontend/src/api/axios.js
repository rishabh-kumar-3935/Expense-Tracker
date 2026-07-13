import axios from "axios"
export const getSecureUrl=(url)=>{
    if(!url)return "";
    return url.replace("http://","https://");
};

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL || "http://localhost:5000",
    withCredentials:true,
});

axiosInstance.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const authRaw = window.localStorage.getItem('auth')
        if (authRaw) {
            try {
                const auth = JSON.parse(authRaw)
                if (auth?.token) {
                    config.headers = config.headers || {}
                    config.headers.Authorization = `Bearer ${auth.token}`
                }
            } catch (e) {
                // ignore invalid auth data
            }
        }
    }
    return config
}, (error) => Promise.reject(error))

axiosInstance.interceptors.response.use(
    (response)=>response,
    async(error)=>{
        const originalRequest = error.config;
        if(
            !originalRequest ||
            !originalRequest.url ||
            originalRequest.url.includes("/refresh-token") ||
            originalRequest.url.includes("/login")
        ){
            return Promise.reject(error);
        }

        if(error.response?.status == 401 && !originalRequest._retry){
            originalRequest._retry = true;
            try{
                await axiosInstance.post("/users/refresh-token")
                return axiosInstance(originalRequest);
            }catch(err){
                console.log("Session expired, redirecting to login...")
                if(window.location.pathname!=="/login"){
                    window.location.href="/login";
                }
                return Promise.reject(err);
            }
        }
        return Promise.reject(error)
    }
)

export default axiosInstance;