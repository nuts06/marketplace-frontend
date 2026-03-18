import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3002/api/v1", //backend url
});

// Request Interceptor- har api call me token automatically jayega
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("accessToken");
    if(token){
        config.headers.Authorization = `Bearer ${token}`
    }
    return config;
});


// response interceptor - agr 401 aaye toh logout
api.interceptors.response.use(
    (response) => response,
    (error) =>{
        if(error.response?.status === 401){
            localStorage.removeItem("accessToken");
            localStorage.removeItem("user");
            window.location.href = '/auth/login';
        }
        return Promise.reject(error);
    }
)

export default api;