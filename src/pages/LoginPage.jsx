import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Icon, Spinner } from '../components/ui/index.jsx';

export default function LoginPage() {
  const { login, loading, error } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#060606',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'DM Mono', monospace",
    }}>
      <div style={{ width: 380 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 26, fontWeight: 800, fontFamily: "'Syne', sans-serif", color: '#00e5a0', letterSpacing: '-0.02em' }}>
            ELEC<span style={{ color: '#f0f0f0' }}>STORE</span>
          </div>
          <div style={{ fontSize: 10, color: '#2a2a2a', letterSpacing: '0.16em', marginTop: 4 }}>
            ADMIN CONSOLE
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: '#0d0d0d', border: '1px solid #1c1c1c',
          borderRadius: 18, padding: '32px 28px',
        }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#f0f0f0', fontFamily: "'Syne', sans-serif", marginBottom: 4 }}>
            Sign in
          </div>
          <div style={{ fontSize: 11, color: '#383838', marginBottom: 28 }}>
            Administrator access only
          </div>

          {error && (
            <div style={{
              background: '#200000', border: '1px solid #3d0000',
              borderRadius: 8, padding: '10px 14px', marginBottom: 20,
              fontSize: 12, color: '#e85c5c', display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <Icon name="warning" size={14} color="#e85c5c" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 9, color: '#383838', letterSpacing: '0.1em', marginBottom: 6 }}>
                EMAIL ADDRESS
              </label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="admin@electronicsstore.com"
                required
                style={{
                  width: '100%', background: '#111', border: '1px solid #222',
                  borderRadius: 9, padding: '11px 14px', color: '#ccc', fontSize: 13,
                  outline: 'none', fontFamily: "'DM Mono', monospace", boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 9, color: '#383838', letterSpacing: '0.1em', marginBottom: 6 }}>
                PASSWORD
              </label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={{
                  width: '100%', background: '#111', border: '1px solid #222',
                  borderRadius: 9, padding: '11px 14px', color: '#ccc', fontSize: 13,
                  outline: 'none', fontFamily: "'DM Mono', monospace", boxSizing: 'border-box',
                }}
              />
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%', background: loading ? '#001a12' : '#001a12',
              border: '1px solid #00e5a040', color: '#00e5a0',
              borderRadius: 10, padding: '12px', fontSize: 13,
              fontFamily: "'DM Mono', monospace", cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              opacity: loading ? 0.7 : 1,
            }}>
              {loading ? <><Spinner size={16} /> Signing in…</> : 'Sign in →'}
            </button>
          </form>
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 10, color: '#1a1a1a' }}>
          Electronics Store · Admin Console · v1.0
        </div>
      </div>
    </div>
  );
}
