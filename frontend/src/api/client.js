import axios from 'axios';
import i18n from '../i18n';

const getBaseUrl = () => {
  if (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null') {
    return `${window.location.origin}/api`;
  }
  return 'http://localhost:3000/api';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  withCredentials: true,
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const serverMsg = err.response?.data?.error?.message ;
    err.message = serverMsg || (err.response ? i18n.t('errors.generic') : i18n.t('errors.networkError'));
    return Promise.reject(err);
  }
);

export const getErrorMessage = (err, fallback = i18n.t('errors.generic')) => {
  const data = err?.response?.data ?? err;
  const serverMsg = data?.error?.message;
  if (serverMsg) return serverMsg;
  if (err?.isAxiosError && !err?.response) return i18n.t('errors.networkError');
  return fallback;
};

export { api };
export default api;
