import { useEffect, useRef, useState } from 'react';
import { BabelMark, Icon } from '../components/Icons';

export function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = form.email.trim();
    const trimmedUser = form.username.trim();

    if (mode === 'register' && trimmedUser.length < 2) {
      setError('Explorer name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    timerRef.current = setTimeout(() => {
      setLoading(false);
      onLogin({
        username: trimmedUser || trimmedEmail.split('@')[0] || 'BabelExplorer',
        email: trimmedEmail,
      });
    }, 500);
  };

  return (
    <main id="main-content" tabIndex={-1} className="screen-center">
      <div style={{ width: '100%', maxWidth: '420px' }} className="animate-fadeIn">
        {/* Brand Header */}
        <div className="text-center" style={{ marginBottom: '28px' }}>
          <div className="flex items-center justify-center gap-3" style={{ marginBottom: '10px' }}>
            <BabelMark size={38} />
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.4rem',
                fontWeight: 900,
                letterSpacing: '0.12em',
                color: 'var(--clr-gold)',
                margin: 0,
              }}
            >
              BABEL
            </h1>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--clr-text-muted)' }}>
            Language Deciphering &amp; Knowledge Discovery
          </p>
        </div>

        <section className="card" aria-label="Account authentication">
          {/* Mode Tabs */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '4px',
              background: 'var(--clr-bg-surface)',
              border: '1px solid var(--clr-border)',
              borderRadius: 'var(--radius-md)',
              padding: '4px',
              marginBottom: '22px',
            }}
          >
            {[
              { id: 'login', label: 'Sign In', icon: 'key' },
              { id: 'register', label: 'Register', icon: 'user' },
            ].map(tab => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  id={`tab-${tab.id}`}
                  onClick={() => switchMode(tab.id)}
                  disabled={loading}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '9px 12px',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    background: active ? 'var(--clr-primary)' : 'transparent',
                    color: active ? '#ffffff' : 'var(--clr-text-secondary)',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'background-color var(--transition-fast), color var(--transition-fast)',
                  }}
                >
                  <Icon name={tab.icon} size={15} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {error && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 12px',
                marginBottom: '16px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--clr-danger-muted)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: 'var(--clr-danger)',
                fontSize: '0.85rem',
              }}
            >
              <Icon name="xCircle" size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {mode === 'register' && (
                <div className="form-group">
                  <label className="label" htmlFor="input-username">Explorer Name</label>
                  <input
                    id="input-username"
                    className="input"
                    type="text"
                    placeholder="Choose your explorer name"
                    value={form.username}
                    onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                    disabled={loading}
                    autoComplete="username"
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label className="label" htmlFor="input-email">Email</label>
                <input
                  id="input-email"
                  className="input"
                  type="email"
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  disabled={loading}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-group">
                <label className="label" htmlFor="input-password">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="input-password"
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="At least 6 characters"
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    disabled={loading}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    style={{ paddingRight: '42px' }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--clr-text-muted)',
                      cursor: 'pointer',
                      padding: '6px',
                      display: 'inline-flex',
                    }}
                  >
                    <Icon name={showPassword ? 'eyeOff' : 'eye'} size={16} />
                  </button>
                </div>
              </div>

              <button
                id="btn-auth-submit"
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ marginTop: '4px', width: '100%' }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Icon name="loader" size={17} className="animate-spin" />
                    <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                  </>
                ) : (
                  <>
                    <Icon name={mode === 'login' ? 'key' : 'arrowRight'} size={17} />
                    <span>{mode === 'login' ? 'Sign In' : 'Start Exploring'}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="divider-text" style={{ margin: '20px 0' }}>
            <span>or continue as</span>
          </div>

          <button
            id="btn-guest"
            type="button"
            className="btn btn-outline"
            style={{ width: '100%' }}
            disabled={loading}
            onClick={() => onLogin({ username: 'Guest Explorer', email: 'guest@babel.game' })}
          >
            <Icon name="user" size={16} />
            <span>Guest Mode</span>
          </button>
        </section>

        <p style={{ textAlign: 'center', marginTop: '18px', fontSize: '0.8rem', color: 'var(--clr-text-muted)' }}>
          Decode a foreign language every day to build your linguistic archive.
        </p>
      </div>
    </main>
  );
}
