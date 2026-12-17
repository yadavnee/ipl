import React, { useCallback, useEffect, useState } from 'react';
import { Award, Volume2, VolumeX, X } from 'lucide-react';
import { IplAuctionPage } from './components/IplAuctionPage';
import { playChime } from './utils/sound';

export const App: React.FC = () => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [toast, setToast] = useState<{ title: string; message: string; severity: string } | null>(null);
  const [initialRoomCode] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room');
  });

  const showNotice = useCallback(
    (title: string, message: string, severity: 'celebration' | 'warning' | 'alarm' | 'info' = 'info') => {
      setToast({ title, message, severity });
      if (severity === 'celebration' || severity === 'warning' || severity === 'alarm') {
        playChime(severity, soundEnabled);
      }
    },
    [soundEnabled]
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  return (
    <div className="editorial-root">
      <header className="editorial-nav">
        <div className="nav-brand-group">
          <span className="brand-mark">
            <img src="/fx/ipl-3d-logo.jpg" alt="IPL 3D Batter Logo" className="brand-logo-3d" />
          </span>
          <div className="crest-titles">
            <span className="crest-name">IPL Beta Auction</span>
            <span className="crest-chapter-morph">War Room · Neeraj Yadav</span>
          </div>
          <span className="nav-code">BETA · WAR ROOM</span>
        </div>

        <div className="top-actions">
          <div className="creator-badge-wrap">
            <button
              type="button"
              className="creator-profile-badge"
              onClick={() => setCreatorOpen((v) => !v)}
              title="Created & Built by Neeraj Yadav"
            >
              <span className="creator-monogram">NY</span>
              <span className="creator-label">Neeraj Yadav</span>
            </button>
            {creatorOpen && (
              <div className="creator-popover">
                <div className="creator-popover-head">
                  <span className="creator-monogram">NY</span>
                  <div>
                    <strong>Neeraj Yadav</strong>
                    <small>Creator &amp; Lead Architect</small>
                  </div>
                </div>
                <p>
                  <strong>IPL Beta Auction</strong> — Designed, architected, and engineered by Neeraj Yadav with
                  MongoDB Atlas, Socket.IO real-time rooms, 2025 IPL rules &amp; venue physics.
                </p>
                <div className="creator-popover-foot">
                  <Award size={12} />
                  <span>© 2026 Neeraj Yadav</span>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setSoundEnabled((s) => !s)}
            title={soundEnabled ? 'Mute sound FX' : 'Enable sound FX'}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
      </header>

      {toast && (
        <div className={`toast-banner toast-${toast.severity}`}>
          <div>
            <strong>{toast.title}</strong>
            <span>{toast.message}</span>
          </div>
          <button type="button" onClick={() => setToast(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      <IplAuctionPage
        soundEnabled={soundEnabled}
        initialRoomCode={initialRoomCode}
        onNotify={(title, message, severity) =>
          showNotice(title, message, (severity as 'celebration' | 'warning' | 'alarm' | 'info') || 'info')
        }
      />

      <footer className="ipl-copyright-footer">
        <span>IPL BETA AUCTION · MULTIPLAYER CRICKET WAR ROOM</span>
        <span>© 2026 Neeraj Yadav — Designed &amp; Built by Neeraj Yadav. All Rights Reserved.</span>
      </footer>
    </div>
  );
};

export default App;
