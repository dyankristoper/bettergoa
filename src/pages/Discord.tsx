import { useEffect } from 'react';

import { Navigate } from 'react-router-dom';

import { config } from '@/lib/lguConfig';

export default function Discord() {
  const discordUrl = /^https:\/\//i.test(config.portal.discordUrl ?? '')
    ? config.portal.discordUrl
    : '';

  useEffect(
    function () {
      if (discordUrl) window.location.assign(discordUrl);
    },
    [discordUrl]
  );

  if (!discordUrl) return <Navigate to='/' replace />;

  return <h1>Redirecting to {config.portal.name} Discord Invite Link...</h1>;
}
