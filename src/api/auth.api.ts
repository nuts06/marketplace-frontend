import api from './axios'

export const loginAPI = (data: {email: string; password: string}) =>{
    return api.post("/auth/login", data);
};

export const registerAPI = (data: {name: string; email: string; password: string}) =>{
    return api.post("/auth/register", data);
};