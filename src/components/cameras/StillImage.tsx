import { useState } from 'react';

interface Props {
  url: string;
}

/**
 * A camera's still image that only shows once it has loaded, so the tile's
 * soft placeholder colours show in the meantime instead of the browser's
 * broken-image icon. Once loaded it stays, also while the next refresh loads;
 * if a refresh fails, the placeholder comes back.
 */
export function StillImage({ url }: Props) {
  const [hasLoaded, setHasLoaded] = useState(false);

  return (
    <img
      className={hasLoaded ? 'camera-tile__image is-loaded' : 'camera-tile__image'}
      src={url}
      alt=""
      onLoad={() => setHasLoaded(true)}
      onError={() => setHasLoaded(false)}
    />
  );
}
