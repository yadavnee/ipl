import React, { useEffect, useState } from 'react';
import playerPhotos from '../../server/playerPhotos.json';

interface PlayerPortraitProps {
  name: string;
  role: 'BAT' | 'BOWL' | 'AR' | 'WK';
  nat: 'IND' | 'OS';
  country?: string;
  team?: string;
  ovr: number;
  pp?: number;
  death?: number;
  accentColor?: string;
  size?: 'lg' | 'sm';
}

const TEAM_COLORS: Record<string, { primary: string; secondary: string; label: string }> = {
  MI: { primary: '#005fa2', secondary: '#facc15', label: 'MUMBAI' },
  CSK: { primary: '#d97706', secondary: '#2563eb', label: 'CHENNAI' },
  RCB: { primary: '#c81e1e', secondary: '#fbbf24', label: 'BENGALURU' },
  KKR: { primary: '#6d28d9', secondary: '#fde047', label: 'KOLKATA' },
  SRH: { primary: '#ea580c', secondary: '#1e293b', label: 'HYDERABAD' },
  RR: { primary: '#db2777', secondary: '#38bdf8', label: 'RAJASTHAN' },
  DC: { primary: '#2563eb', secondary: '#ef4444', label: 'DELHI' },
  PBKS: { primary: '#b91c1c', secondary: '#e2e8f0', label: 'PUNJAB' },
  GT: { primary: '#0369a1', secondary: '#fbbf24', label: 'GUJARAT' },
  LSG: { primary: '#0284c7', secondary: '#fb923c', label: 'LUCKNOW' },
};

const PHOTO_MAP = Object.fromEntries(
  Object.entries(playerPhotos as Record<string, string>).map(([k, v]) => [k.trim().toLowerCase(), v])
);

export const PlayerPortraitCard: React.FC<PlayerPortraitProps> = ({
  name,
  role,
  team = 'MI',
  ovr,
  pp = 80,
  death = 80,
  accentColor,
  size = 'lg',
}) => {
  const [imgError, setImgError] = useState(false);
  useEffect(() => {
    setImgError(false);
  }, [name]);
  const photoUrl = !imgError ? PHOTO_MAP[name.trim().toLowerCase()] : undefined;
  const palette = TEAM_COLORS[team] || { primary: accentColor || '#facc15', secondary: '#22d3ee', label: team };
  const tier = ovr >= 90 ? 'LEGEND' : ovr >= 85 ? 'ELITE' : 'STAR';
  const tierColor = ovr >= 90 ? '#fde047' : ovr >= 85 ? '#38bdf8' : '#818cf8';
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (size === 'sm') {
    return (
      <div
        className="pavilion-mini-avatar"
        style={{
          borderColor: palette.primary,
          boxShadow: `0 0 14px ${palette.primary}44, inset 0 0 8px ${palette.primary}33`,
        }}
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={name}
            className="pavilion-mini-photo"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className="pavilion-mini-fallback"
            style={{
              background: `linear-gradient(135deg, ${palette.primary}55, #090a0d)`,
            }}
          >
            {initials}
          </div>
        )}
        <span
          className="pavilion-mini-jersey-stripe"
          style={{ background: `linear-gradient(90deg, ${palette.primary}, ${palette.secondary})` }}
        />
      </div>
    );
  }

  return (
    <div
      className="pavilion-portrait-card"
      style={{
        borderColor: `${palette.primary}aa`,
        boxShadow: `0 22px 48px -12px rgba(0,0,0,0.9), 0 0 34px -6px ${palette.primary}55`,
      }}
    >
      <div className="pavilion-portrait-top">
        <span className="pavilion-tier-pill" style={{ color: tierColor, borderColor: `${tierColor}77` }}>
          {ovr} {tier}
        </span>
        <span
          className="pavilion-jersey-chip"
          style={{
            background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
          }}
        >
          {team}
        </span>
      </div>

      <div
        className="pavilion-photo-stage"
        style={{
          background: `radial-gradient(circle at 50% 25%, ${palette.primary}55 0%, #090b12 75%)`,
        }}
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={name}
            className="pavilion-real-photo"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="pavilion-silhouette-fallback">
            <span>{initials}</span>
            <small>{role}</small>
          </div>
        )}

        {/* Dynamic Team Jersey Trim & Collar Overlay */}
        <div
          className="pavilion-jersey-overlay"
          style={{
            background: `linear-gradient(180deg, transparent 0%, ${palette.primary}dd 72%, ${palette.secondary}ee 100%)`,
          }}
        >
          <span className="pavilion-jersey-tag">
            {palette.label} · {role}
          </span>
        </div>
      </div>

      <div className="pavilion-portrait-bars">
        <div>
          <span>PP {pp}</span>
          <div className="pavilion-mini-bar">
            <i style={{ width: `${pp}%`, background: palette.primary }} />
          </div>
        </div>
        <div>
          <span>DEATH {death}</span>
          <div className="pavilion-mini-bar">
            <i style={{ width: `${death}%`, background: palette.secondary }} />
          </div>
        </div>
      </div>
    </div>
  );
};
