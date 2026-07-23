import { useEffect } from 'react';
import { Linking } from 'react-native';

/**
 * Listens for the `groovyapp://garmin-connected` deep link the backend
 * redirects to once the Garmin OAuth callback completes (see
 * backend/src/modules/garmin/garmin.routes.ts). Call `onConnected` to
 * refetch `/me` and move past the GarminConnectScreen.
 */
export function useGarminDeepLink(onConnected: () => void) {
  useEffect(() => {
    const handleUrl = ({ url }: { url: string }) => {
      if (url.startsWith('groovyapp://garmin-connected')) {
        onConnected();
      }
    };

    const subscription = Linking.addEventListener('url', handleUrl);
    return () => subscription.remove();
  }, [onConnected]);
}
