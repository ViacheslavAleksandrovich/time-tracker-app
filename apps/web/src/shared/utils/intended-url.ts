const INTENDED_URL_KEY = 'intended_url';

export const intendedUrl = {
  save: (pathname: string) => {
    sessionStorage.setItem(INTENDED_URL_KEY, pathname);
  },

  consume: (): string | null => {
    const url = sessionStorage.getItem(INTENDED_URL_KEY);
    sessionStorage.removeItem(INTENDED_URL_KEY);
    return url;
  },

  clear: () => {
    sessionStorage.removeItem(INTENDED_URL_KEY);
  },
};
