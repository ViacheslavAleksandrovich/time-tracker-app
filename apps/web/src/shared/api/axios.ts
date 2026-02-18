import axios from 'axios';

const API_URL = import.meta.env.VITE_PUBLIC_API_URL;

export const privateApiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const publicApiClient = axios.create({
  baseURL: API_URL,
});

export const googleApiClient = axios.create({
  baseURL: 'https://www.googleapis.com',
});
