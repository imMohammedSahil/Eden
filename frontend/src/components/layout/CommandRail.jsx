/**
 * CommandRail.jsx — Eden AI · Left Navigation Rail
 * God Mode+ revision: breathing neon glow on the ⌘ trigger and wordmark,
 * and a fluid liquid indicator pill that slides between nav items via
 * Framer Motion's shared layoutId. Props/behavior unchanged.
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ScanSearch, BookOpen, Settings } from 'lucide-react';
import edenLogo from '../../assets/eden-logo.png';

const ACCENT = '#4ab8e8';
const ACCENT_SOFT = 'rgba(74,184,232,0.35)';

const NAV_ITEMS = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: ScanSearch, label: 'Operations', path: '/operations' },
    { icon: BookOpen, label: 'Library', path: '/library' },
];

// ── ⌘K trigger button ─────────────────────────────────────────────────────────
function CmdKButton({ onClick }) {
    const [hover, setHover] = useState(false);
    return (
        <motion.button
            onClick={onClick}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            whileTap={{ scale: 0.93 }}
            style={{
                position: 'relative',
                width: 36,
                height: 36,
                borderRadius: 8,
                border: `1px solid ${hover ? '#4ab8e8' : 'rgba(74,184,232,0.3)'}`,
                background: hover ? '#4ab8e8' : '#000000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'all 0.18s ease',
                marginBottom: 6,
                boxShadow: hover ? '0 0 12px rgba(74,184,232,0.4)' : 'none',
            }}
        >
            <span
                style={{
                    position: 'relative',
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 10.5,
                    fontWeight: 800,
                    color: hover ? '#000000' : '#ffffff',
                    letterSpacing: '-0.02em',
                    transition: 'color 0.18s ease',
                }}
            >
                ⌘K
            </span>
        </motion.button>
    );
}

export default function CommandRail({ onOpenPalette }) {
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <nav
            style={{
                width: '52px',
                minHeight: '100vh',
                background: '#000000',
                borderRight: '1px solid rgba(74, 184, 232, 0.2)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                paddingTop: '16px',
                paddingBottom: '16px',
                gap: '4px',
                flexShrink: 0,
                zIndex: 50,
                position: 'relative',
            }}
        >
            {/* ⌘K palette trigger — top of rail */}
            <CmdKButton onClick={onOpenPalette} />

            {/* Wordmark / home emblem link */}
            <motion.button
                onClick={() => navigate('/')}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                title="Eden — Multimodal Intelligence Engine"
                style={{
                    position: 'relative',
                    width: 32,
                    height: 32,
                    marginBottom: '16px',
                    marginTop: '4px',
                    userSelect: 'none',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0,
                }}
            >
                <motion.span
                    aria-hidden
                    animate={{ opacity: [0.3, 0.8, 0.3], scale: [0.95, 1.08, 0.95] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                    style={{
                        position: 'absolute',
                        inset: -4,
                        borderRadius: '8px',
                        background: `radial-gradient(circle, ${ACCENT_SOFT} 0%, transparent 70%)`,
                        filter: 'blur(4px)',
                        pointerEvents: 'none',
                    }}
                />
                <img
                    src={edenLogo}
                    alt="Eden Emblem"
                    style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        position: 'relative',
                        zIndex: 1,
                        filter: 'drop-shadow(0 0 6px rgba(74,184,232,0.45))',
                    }}
                />
            </motion.button>

            {/* Nav icons with liquid sliding active-pill */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, position: 'relative' }}>
                {NAV_ITEMS.map(({ icon: Icon, label, path }) => {
                    const isActive = location.pathname === path;
                    return (
                        <NavLink
                            key={label}
                            to={path}
                            end
                            style={{
                                position: 'relative',
                                width: '36px',
                                height: '36px',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                textDecoration: 'none',
                            }}
                        >
                            {({ isActive: routerActive }) => (
                                <>
                                    {routerActive && (
                                        <motion.span
                                            layoutId="rail-active-pill"
                                            transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                                            style={{
                                                position: 'absolute',
                                                inset: 0,
                                                borderRadius: 8,
                                                border: '1px solid var(--color-border-accent)',
                                                background: 'var(--color-surface-raised)',
                                                boxShadow: `0 0 12px -2px ${ACCENT_SOFT}`,
                                            }}
                                        />
                                    )}
                                    <motion.span
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        style={{
                                            position: 'relative',
                                            display: 'flex',
                                            color: routerActive
                                                ? 'var(--color-text-primary)'
                                                : 'var(--color-text-muted)',
                                            transition: 'color 120ms ease',
                                        }}
                                    >
                                        <Icon size={16} strokeWidth={routerActive ? 2 : 1.5} />
                                    </motion.span>
                                </>
                            )}
                        </NavLink>
                    );
                })}
            </div>
        </nav>
    );
}
// Detail drawer navigation items configured.