import { useState, type FormEvent } from 'react';
import { ProductCatalog } from './Components/ProductCatalog';
import { OrderList } from './Components/OrderList';
import { clearAuthToken, getAuthToken, login, register, saveAuthToken } from './services/auth';

type AuthMode = 'login' | 'register';

export default function App() {
  const [activeTab, setActiveTab] = useState<'shop' | 'orders'>('shop');
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = getAuthToken();

  const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      if (authMode === 'register') {
        const result = await register({ username, email, password });

        if (result.token) {
          saveAuthToken(result.token);
          setMessage('Registration successful.');
          setEmail('');
          setPassword('');
          setUsername('');
          return;
        }

        setMessage('Registration successful. Please log in.');
        setAuthMode('login');
        setEmail('');
        setPassword('');
        setUsername('');
        return;
      }

      const result = await login({ usernameOrEmail, password });

      if (!result.token) {
        throw new Error(result.message || 'Login failed.');
      }

      saveAuthToken(result.token);
      setMessage('Login successful.');
      setPassword('');
      setUsernameOrEmail('');
    } catch (error) {
      const errMessage = error instanceof Error ? error.message : 'Authentication failed.';
      setMessage(errMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    setActiveTab('shop');
    setMessage('You have been logged out.');
  };

  if (!token) {
    return (
      <div style={{ maxWidth: '480px', margin: '40px auto', fontFamily: 'sans-serif' }}>
        <div style={{ border: '1px solid #ddd', borderRadius: '12px', padding: '24px' }}>
          <h1 style={{ marginTop: 0 }}>Creator Store</h1>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              style={{ flex: 1, fontWeight: authMode === 'login' ? 'bold' : 'normal' }}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              style={{ flex: 1, fontWeight: authMode === 'register' ? 'bold' : 'normal' }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {authMode === 'register' && (
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            )}

            {authMode === 'register' && (
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            )}

            {authMode === 'login' && (
              <input
                type="text"
                placeholder="Username or Email"
                value={usernameOrEmail}
                onChange={(event) => setUsernameOrEmail(event.target.value)}
                required
              />
            )}

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait...' : authMode === 'login' ? 'Login' : 'Register'}
            </button>
          </form>

          {message && <p style={{ color: 'crimson', marginTop: '12px' }}>{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '20px auto', fontFamily: 'sans-serif' }}>
      <header style={{ borderBottom: '2px solid #eee', paddingBottom: '12px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ margin: 0 }}>Creator Store</h1>
          <button type="button" onClick={handleLogout}>Logout</button>
        </div>
        <nav style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
          <button
            onClick={() => setActiveTab('shop')}
            style={{ fontWeight: activeTab === 'shop' ? 'bold' : 'normal' }}
          >
            Catalog & Shop
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            style={{ fontWeight: activeTab === 'orders' ? 'bold' : 'normal' }}
          >
            Manage Orders
          </button>
        </nav>
      </header>

      <main>
        {activeTab === 'shop' ? <ProductCatalog /> : <OrderList />}
      </main>

      {message && <p style={{ color: 'green', marginTop: '12px' }}>{message}</p>}
    </div>
  );
}