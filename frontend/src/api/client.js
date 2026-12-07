import axios from 'axios';
import i18n from '../i18n';

const getBaseUrl = () => {
  if (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null') {
    return `${window.location.origin}/api`;
  }
  return 'http://localhost:3000/api';
};

export const getErrorMessage = (err, fallback = i18n.t('errors.generic')) => {
  if (err?.isAxiosError && !err?.response) {
    return i18n.t('errors.networkError');
  }

  const data = err?.response?.data ?? err;
  const code = data?.error?.code;
  if (code && i18n.exists(`errors.${code}`)) {
    return i18n.t(`errors.${code}`);
  }

  const serverMsg = data?.error?.message;
  if (serverMsg) return serverMsg;

  return fallback;
};

const api = axios.create({
  baseURL: getBaseUrl(),
  withCredentials: true,
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    err.message = getErrorMessage(err);
    return Promise.reject(err);
    //resolve / reject
  }
);

export { api };
export default api;
