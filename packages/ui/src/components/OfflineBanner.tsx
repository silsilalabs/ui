import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useMessages } from '../foundations/MessagesContext.js';
import { Banner } from './Alert.js';
import { Button } from './Button.js';

export interface OfflineBannerProps {
  /** Override online detection (useful for testing and Storybook). */
  readonly forceVisible?: boolean;
  /** Shows a "Try again" button that runs this. */
  readonly onRetry?: () => void;
  /** Class for the banner. */
  readonly className?: string;
}

export function OfflineBanner({ forceVisible, onRetry, className }: OfflineBannerProps) {
  const { t } = useMessages();
  const [offline, setOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  const visible = forceVisible ?? offline;
  if (!visible) return null;

  return (
    <Banner
      tone="warning"
      icon={WifiOff}
      className={className}
      action={
        onRetry ? (
          <Button variant="ghost" size="sm" onClick={onRetry}>
            {t('action.retry')}
          </Button>
        ) : undefined
      }
    >
      {t('error.network.offline')}
    </Banner>
  );
}

OfflineBanner.displayName = 'OfflineBanner';
