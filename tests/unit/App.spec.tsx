import { renderToString } from 'react-dom/server';

import { App, authenticate } from '../../src/App';

const response = (body: unknown, ok = true) => ({
  ok,
  json: async () => body
}) as Response;

describe('customer authentication', () => {
  it('renders accessible sign-in fields and a way to create an account', () => {
    const html = renderToString(<App />);
    expect(html).toContain('Welcome back');
    expect(html).toContain('Email address');
    expect(html).toContain('Password');
    expect(html).toContain('Create account');
    expect(html).toContain('aria-pressed="true"');
  });

  it('posts login credentials and returns the customer session', async () => {
    const request = jest.fn().mockResolvedValue(response({
      customer: { id: 'cust-1', email: 'guest@example.com' },
      token: 'session-token'
    }));
    const result = await authenticate('login', 'guest@example.com', 'secret123', request, 'https://api.example.test');

    expect(request).toHaveBeenCalledWith(new URL('/auth/login', 'https://api.example.test'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'guest@example.com', password: 'secret123' })
    });
    expect(result.token).toBe('session-token');
  });

  it('posts signup credentials and reports API errors', async () => {
    const signupRequest = jest.fn().mockResolvedValue(response({
      customer: { id: 'cust-2', email: 'new@example.com' }
    }));
    const result = await authenticate('signup', 'new@example.com', 'secret123', signupRequest, 'https://api.example.test');
    expect(signupRequest).toHaveBeenCalledWith(expect.any(URL), expect.objectContaining({
      body: JSON.stringify({ email: 'new@example.com', password: 'secret123' })
    }));
    expect(result.customer.id).toBe('cust-2');

    const failedRequest = jest.fn().mockResolvedValue(response({ error: 'Email or password is incorrect.' }, false));
    await expect(authenticate('login', 'new@example.com', 'wrongpass', failedRequest, 'https://api.example.test'))
      .rejects.toThrow('Email or password is incorrect.');
  });

  it('shows a clear unavailable error when the API base URL is missing', async () => {
    await expect(authenticate('login', 'guest@example.com', 'secret123', jest.fn(), ''))
      .rejects.toThrow('Sign in is temporarily unavailable.');
  });
});
