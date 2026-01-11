import React, { useState } from 'react';
import styled from 'styled-components';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/forms/Button';
import { Input } from '../../components/forms/Input';

const AuthContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background-color: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
`;

const AuthCard = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const Title = styled.h2`
  text-align: center;
  margin-bottom: 1rem;
  color: ${({ theme }) => theme.colors.primary};
`;

const ErrorMessage = styled.div`
  background-color: #ff6b6b20;
  color: #ff6b6b;
  padding: 0.75rem;
  border-radius: 4px;
  text-align: center;
  font-size: 0.9rem;
  border: 1px solid #ff6b6b;
`;

const SuccessMessage = styled.div`
  background-color: #2ecc7120;
  color: #2ecc71;
  padding: 0.75rem;
  border-radius: 4px;
  text-align: center;
  font-size: 0.9rem;
  border: 1px solid #2ecc71;
`;

const ToggleText = styled.p`
  text-align: center;
  margin-top: 1rem;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.textSecondary};

  span {
    color: ${({ theme }) => theme.colors.primary};
    cursor: pointer;
    font-weight: bold;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const ForgotPasswordLink = styled.div`
  text-align: right;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: -0.5rem;
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
    text-decoration: underline;
  }
`;

// 1. Accept onSuccess prop
export const Auth = ({ onSuccess }) => {
  const [view, setView] = useState('login'); // 'login', 'signup', or 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup, login, resetPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    // --- RESET PASSWORD LOGIC ---
    if (view === 'reset') {
      if (!email) return setError('Please enter your email address.');
      try {
        setLoading(true);
        await resetPassword(email);
        setMessage('Check your inbox for further instructions.');
      } catch (err) {
        console.error(err);
        setError('Failed to reset password. User may not exist.');
      }
      setLoading(false);
      return;
    }

    // --- SIGN UP LOGIC ---
    if (view === 'signup') {
      if (password !== passwordConfirm) {
        return setError('Passwords do not match');
      }
      try {
        setError('');
        setLoading(true);
        await signup(email, password);
        // 2. Call onSuccess if provided
        if (onSuccess) onSuccess();
      } catch (err) {
        console.error(err);
        setError('Failed to create an account. Email might be in use.');
      }
      setLoading(false);
      return;
    }

    // --- LOGIN LOGIC ---
    if (view === 'login') {
      try {
        setError('');
        setLoading(true);
        await login(email, password);
        // 3. Call onSuccess if provided
        if (onSuccess) onSuccess();
      } catch (err) {
        console.error(err);
        setError('Failed to sign in. Check your credentials.');
      }
      setLoading(false);
    }
  };

  const getTitle = () => {
    if (view === 'login') return 'Sign In';
    if (view === 'signup') return 'Create Account';
    return 'Password Reset';
  };

  return (
    <AuthContainer>
      <AuthCard>
        <Title>{getTitle()}</Title>

        {error && <ErrorMessage>{error}</ErrorMessage>}
        {message && <SuccessMessage>{message}</SuccessMessage>}

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <Input
            type='email'
            label='Email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder='name@example.com'
          />

          {view !== 'reset' && (
            <Input
              type='password'
              label='Password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder='Enter your password'
            />
          )}

          {view === 'login' && (
            <ForgotPasswordLink
              onClick={() => {
                setView('reset');
                setError('');
                setMessage('');
              }}
            >
              Forgot Password?
            </ForgotPasswordLink>
          )}

          {view === 'signup' && (
            <Input
              type='password'
              label='Confirm Password'
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              required
              placeholder='Confirm your password'
            />
          )}

          <Button disabled={loading} type='submit' style={{ marginTop: '0.5rem' }}>
            {view === 'login' ? 'Sign In' : view === 'signup' ? 'Sign Up' : 'Reset Password'}
          </Button>
        </form>

        <ToggleText>
          {view === 'login' && (
            <>
              Need an account?{' '}
              <span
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
            <>
              <span
                onClick={() => {
                  setView('login');
                  setError('');
                  setMessage('');
                }}
              >
                Back to Sign In
              </span>
            </>
          )}
        </ToggleText>
      </AuthCard>
    </AuthContainer>
  );
};
