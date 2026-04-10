import * as React from 'react';

const TABLET_MIN = 768;
const TABLET_MAX = 1024;

export function useIsTablet() {
  const [isTablet, setIsTablet] = React.useState<boolean>(false);

  React.useEffect(() => {
    const query = window.matchMedia(
      `(min-width: ${TABLET_MIN}px) and (max-width: ${TABLET_MAX - 1}px)`
    );
    const onChange = () => {
      setIsTablet(query.matches);
    };
    query.addEventListener('change', onChange);
    setIsTablet(query.matches);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return isTablet;
}
