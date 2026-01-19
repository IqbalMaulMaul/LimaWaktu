import axios from "axios"

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  // prevent requests from hanging indefinitely (helps when backend not running)
  timeout: 5000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
})

export default api