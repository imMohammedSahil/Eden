import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink, ArrowRight, ShieldAlert, ShieldCheck, Clock, ArrowLeft, Terminal, FolderArchive } from 'lucide-react';

export default function OperationsDirectory({ operations = [] }) {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '40px 32px', maxWidth: 1100, margin: '0 auto', color: '#e2edf8', fontFamily: "'IBM Plex Mono', monospace" }}>
      {/* Top Breadcrumb & Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <motion.button
            onClick={() => navigate('/')}
            whileHover={{ scale: 1.02, x: -2, backgroundColor: 'rgba(74, 184, 232, 0.1)', borderColor: 'rgba(74, 184, 232, 0.6)' }}
            whileTap={{ scale: 0.98 }}
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 6,
              color: '#e4f0fa',
              cursor: 'pointer',
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.12em',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 18,
              padding: '7px 14px',
              transition: 'all 0.2s ease',
            }}
          >
            <ArrowLeft size={13} color="#4ab8e8" strokeWidth={2.5} /> BACK TO TERMINAL
          </motion.button>
          <div>
            <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 26, fontWeight: 700, letterSpacing: '0.08em', margin: 0, color: '#ffffff' }}>
              OPERATIONS AUDIT DIRECTORY
            </h1>
          </div>
          <div style={{ fontSize: 11, color: '#7fa0b8', marginTop: 4 }}>
            System forensic log of ingested multimedia assets and verified intelligence reports.
          </div>
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            borderRadius: 4,
            overflow: 'hidden',
            border: '1px solid rgba(74, 184, 232, 0.4)',
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 10,
            letterSpacing: '0.12em',
            boxShadow: '0 2px 10px rgba(0,0,0,0.35)',
          }}
        >
          <span
            style={{
              background: '#4ab8e8',
              color: '#040b14',
              fontWeight: 800,
              padding: '4px 10px',
            }}
          >
            TOTAL LOGGED
          </span>
          <span
            style={{
              background: 'rgba(10, 15, 22, 0.95)',
              color: '#ffffff',
              fontWeight: 700,
              padding: '4px 12px',
              borderLeft: '1px solid rgba(74, 184, 232, 0.3)',
            }}
          >
            {operations.length}
          </span>
        </div>
      </div>

      {/* Directory Table / Grid */}
      {operations.length === 0 ? (
        <div style={{ background: 'rgba(12,16,22,0.85)', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: 10, padding: 60, textAlign: 'center' }}>
          <FolderArchive size={34} color="#3a5266" strokeWidth={1.5} style={{ marginBottom: 14 }} />
          <div style={{ fontSize: 14, fontWeight: 600, color: '#d4e6f4', marginBottom: 6 }}>NO ACTIVE MISSIONS IN LOCAL MEMORY</div>
          <div style={{ fontSize: 11, color: '#718b9f', marginBottom: 20 }}>Submit a target URL or upload an asset in the main dashboard to generate forensic records.</div>
          <motion.button
            onClick={() => navigate('/')}
            whileHover={{ scale: 1.02, backgroundColor: '#4ab8e8', color: '#040b14', borderColor: '#7ed5ff' }}
            whileTap={{ scale: 0.98 }}
            style={{
              background: 'rgba(74, 184, 232, 0.12)',
              border: '1px solid rgba(74, 184, 232, 0.45)',
              borderRadius: 6,
              color: '#dff1fc',
              cursor: 'pointer',
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.12em',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 20px',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
            }}
          >
            <span>LAUNCH INTAKE TERMINAL</span>
            <ArrowRight size={13} strokeWidth={2.5} />
          </motion.button>
        </div>
      ) : (
        <div style={{ background: 'rgba(10,13,18,0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr 140px 140px 100px', padding: '12px 18px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.08)', fontSize: 9.5, letterSpacing: '0.14em', color: '#6f8d9f', textTransform: 'uppercase' }}>
            <span>OPERATION ID</span>
            <span>TARGET ASSET / SOURCE</span>
            <span>TIMESTAMP</span>
            <span>THREAT LEVEL</span>
            <span style={{ textAlign: 'right' }}>ACTION</span>
          </div>
          {operations.map((op, i) => {
            const isHigh = op.riskLevel === 'high';
            const isLow = op.riskLevel === 'low';
            const isMedium = op.riskLevel === 'medium';
            const isPending = op.riskLevel === 'pending';
            const riskColor = isHigh ? '#ff3b5c' : isMedium ? '#e8c84a' : isLow ? '#3cb878' : '#4ab8e8';

            return (
              <motion.div
                key={op.id}
                whileHover={{ backgroundColor: 'rgba(74,184,232,0.04)' }}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px 1fr 140px 140px 100px',
                  alignItems: 'center',
                  padding: '14px 18px',
                  borderBottom: i === operations.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.05)',
                  fontSize: 11,
                  transition: 'background 0.2s',
                }}
              >
                <span style={{ color: '#4ab8e8', fontWeight: 600 }}>OP-{String(op.id).slice(0, 8).toUpperCase()}</span>
                <span style={{ color: '#dce6f2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 20 }}>
                  {op.url || op.label || 'Direct Media Upload'}
                </span>
                <span style={{ color: '#7e97aa', fontSize: 10 }}>
                  {op.timestamp ? new Date(op.timestamp).toLocaleTimeString() : 'RECENT'}
                </span>
                <div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 8px', borderRadius: 4, fontSize: 9, fontWeight: 700, background: `${riskColor}15`, border: `1px solid ${riskColor}40`, color: riskColor }}>
                    {isHigh ? <ShieldAlert size={10} /> : <ShieldCheck size={10} />}
                    {op.riskLevel ? op.riskLevel.toUpperCase() : 'AUDITED'}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Link
                    to={`/operation/${op.id}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      color: '#4ab8e8',
                      textDecoration: 'none',
                      fontSize: 10,
                      fontWeight: 600,
                    }}
                  >
                    VIEW <ArrowRight size={10} />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
