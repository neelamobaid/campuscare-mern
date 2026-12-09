import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const errorText = (err) => err.response?.data?.message || "Something went wrong";

export default api;