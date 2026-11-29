import { useState } from 'react';
import { logoUrl } from '../data/nflTeams';

// Team logo from ESPN. If the URL fails, try ESPN's CDN by abbreviation, then show the abbreviation.
function TeamLogo({ team, size = 48, disc = false, className = '' }) {
  const [attempt, setAttempt] = useState(0);
  const sources = [team?.logo, logoUrl(team?.abbr)].filter(Boolean);
  const src = sources[attempt];
  const name = team?.name || team?.abbr || 'Team';
  const classes = `team-logo ${disc ? 'logo-disc' : ''} ${className}`.trim();

  if (!src) {
    return (
      <span className={`${classes} team-logo-fallback`} style={{ width: size, height: size }} role="img" aria-label={`${name} logo`}>
        {team?.abbr || '?'}
      </span>
    );
  }

  return (
    <img
      className={classes}
      src={src}
      alt={`${name} logo`}
      width={size}
      height={size}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setAttempt((n) => n + 1)}
    />
  );
}

export default TeamLogo;
