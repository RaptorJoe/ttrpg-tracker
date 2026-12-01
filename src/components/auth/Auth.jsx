import React, { useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';

const formatAuthError = (err) => {
  switch (err?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in your Firebase Console.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
};

export const Auth = ({ initialView = 'login', onSuccess, onCancel }) => {
  const [view, setView] = useState(initialView); // 'login' | 'signup' | 'reset' | 'set-username'
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup, login, resetPassword, updateUsername } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const cleanEmail = email.trim();
    const cleanUsername = username.trim();

    if (view === 'set-username') {
      if (!cleanUsername) {
        return setError('Please enter a username.');
      }
      try {
        setLoading(true);
        await updateUsername(cleanUsername);
        if (onSuccess) onSuccess();
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (view === 'reset') {
      if (!cleanEmail) return setError('Please enter your email address.');
      try {
        setLoading(true);
        await resetPassword(cleanEmail);
        setMessage('Password reset email sent. Check your inbox.');
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (view === 'signup') {
      if (!cleanUsername) {
        return setError('Please choose a username.');
      }
      if (password !== passwordConfirm) {
        return setError('Passwords do not match.');
      }
      try {
        setLoading(true);
        await signup(cleanEmail, password, cleanUsername);
        if (onSuccess) onSuccess();
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      setLoading(true);
      const credential = await login(cleanEmail, password);
      const existingName = (credential?.user?.displayName || '').trim();

      if (!existingName) {
        // Legacy/existing account without a username: prompt them to create one
        setUsername('');
        setView('set-username');
      } else if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    card: {
      backgroundColor: 'var(--bg-panel)',
      padding: 'var(--spacing-lg)',
      borderRadius: 'var(--radius-md)',
      width: '100%',
      maxWidth: '400px',
      border: '1px solid var(--border-color)',
      color: 'var(--text-primary)',
      boxSizing: 'border-box',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 'var(--spacing-md)',
    },
    input: {
      width: '100%',
      padding: 'var(--spacing-sm)',
      marginBottom: 'var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-app)',
      color: 'var(--text-primary)',
      boxSizing: 'border-box',
      fontSize: '0.95rem',
    },
    button: {
      width: '100%',
      padding: 'var(--spacing-sm)',
      backgroundColor: 'var(--theme-color, #2196f3)',
      color: '#fff',
      border: 'none',
      borderRadius: 'var(--radius-sm)',
      fontWeight: 'bold',
      cursor: loading ? 'not-allowed' : 'pointer',
      opacity: loading ? 0.7 : 1,
      marginTop: 'var(--spacing-xs)',
    },
    secondaryBtn: {
      width: '100%',
      padding: 'var(--spacing-sm)',
      backgroundColor: 'transparent',
      color: 'var(--text-secondary)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-sm)',
      fontWeight: 'bold',
      cursor: loading ? 'not-allowed' : 'pointer',
      marginTop: 'var(--spacing-xs)',
    },
    alert: (isError) => ({
      backgroundColor: isError ? 'rgba(229, 57, 53, 0.14)' : 'rgba(39, 174, 96, 0.14)',
      color: isError ? 'var(--color-debuff, #e53935)' : 'var(--color-buff, #27ae60)',
      padding: 'var(--spacing-sm)',
      borderRadius: 'var(--radius-sm)',
      border: `1px solid ${isError ? 'var(--color-debuff, #e53935)' : 'var(--color-buff, #27ae60)'}`,
      marginBottom: 'var(--spacing-md)',
      fontSize: '0.9rem',
      textAlign: 'center',
    }),
  };

  const titleMap = {
    login: 'Sign In',
    signup: 'Create Account',
    reset: 'Password Reset',
    'set-username': 'Create a Username',
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>{titleMap[view]}</h2>
        {onCancel && (
          <button
            type='button'
            onClick={onCancel}
            aria-label='Close'
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              display: 'inline-flex',
            }}
          >
            <FiX size={20} />
          </button>
        )}
      </div>

      {error && <div style={styles.alert(true)}>{error}</div>}
      {message && <div style={styles.alert(false)}>{message}</div>}

      {view === 'set-username' ? (
        <form onSubmit={handleSubmit}>
          <p
            style={{
              marginTop: 0,
              marginBottom: 'var(--spacing-md)',
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.4,
            }}
          >
            Welcome back! Your existing account doesn&apos;t have a username yet. Choose one below,
            or skip to continue with your email.
          </p>

          <input
            style={styles.input}
            type='text'
            placeholder='Username (e.g. DungeonMaster99)'
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={32}
            autoFocus
            required
          />

          <button type='submit' style={styles.button} disabled={loading}>
            {loading ? 'Saving...' : 'Save Username'}
          </button>

          <button
            type='button'
            style={styles.secondaryBtn}
            disabled={loading}
            onClick={() => onSuccess && onSuccess()}
          >
            Skip for now
          </button>
        </form>
      ) : (
        <>
          <form onSubmit={handleSubmit}>
            {view === 'signup' && (
              <input
                style={styles.input}
                type='text'
                placeholder='Username (e.g. DungeonMaster99)'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={32}
                required
              />
            )}

            <input
              style={styles.input}
              type='email'
              placeholder='Email (name@example.com)'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {view !== 'reset' && (
              <input
                style={styles.input}
                type='password'
                placeholder='Password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            )}

            {view === 'login' && (
              <div style={{ textAlign: 'right', marginBottom: 'var(--spacing-sm)' }}>
                <span
                  onClick={() => {
                    setView('reset');
                    setError('');
                    setMessage('');
                  }}
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  Forgot Password?
                </span>
              </div>
            )}

            {view === 'signup' && (
              <input
                style={styles.input}
                type='password'
                placeholder='Confirm Password'
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                required
              />
            )}

            <button type='submit' style={styles.button} disabled={loading}>
              {loading
                ? 'Please wait...'
                : view === 'login'
                  ? 'Sign In'
                  : view === 'signup'
                    ? 'Sign Up'
                    : 'Send Reset Email'}
            </button>
          </form>

          <div
            style={{
              textAlign: 'center',
              marginTop: 'var(--spacing-md)',
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
            }}
          >
            {view === 'login' && (
              <>
                Need an account?{' '}
                <span
                  style={{
                    color: 'var(--theme-color, #2196f3)',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                  }}
                  onClick={() => {
                    setView('signup');
                    setError('');
                  }}
                >
                  Sign Up
                </span>
              </>
            )}
            {view === 'signup' && (
              <>
                Already have an account?{' '}
                <span
                  style={{
                    color: 'var(--theme-color, #2196f3)',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                  }}
                  onClick={() => {
                    setView('login');
                    setError('');
                  }}
                >
                  Sign In
                </span>
              </>
            )}
            {view === 'reset' && (
              <span
                style={{
                  color: 'var(--theme-color, #2196f3)',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
                onClick={() => {
                  setView('login');
                  setError('');
                  setMessage('');
                }}
              >
                Back to Sign In
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
};
