import axios from 'axios';

const axiosInstance = axios.create({   
    // baseURL: 'https://digitaloptima.click:6006/api',
    baseURL: 'http://localhost:6006/api',

    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: true
});

axiosInstance.interceptors.request.use(
    (config) => {
        console.log(config);
        return config;
    },
    (error) => Promise.reject(error)
);

// axiosInstance.interceptors.response.use(
//     response => response,
//     (error) => {
//         if (error.response && (error.response.status === 401 || error.response.status === 403)) {
//             window.location.href = '/';
//         return Promise.reject(error);
//         }
//     }
// );

export default axiosInstance;