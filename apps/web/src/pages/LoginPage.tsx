import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Input, Label } from '@lowcode/ui';
import { useAuthStore } from '../stores/authStore';
import { post } from '../lib/api';
import type { AuthResponse, LoginDto } from '@lowcode/shared-types';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await post<AuthResponse>('auth/login', { email, password } satisfies LoginDto);
      if (res.success) {
        setAuth(res.data.token, res.data.user);
        navigate('/apps', { replace: true });
      } else {
        setError(res.message ?? '登录失败');
      }
    } catch {
      setError('邮箱或密码错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30">
      <div className="w-full max-w-sm space-y-6 rounded-lg border bg-card p-8 shadow-sm">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight">LowCode 平台</h1>
          <p className="text-sm text-muted-foreground">登录您的账号</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">邮箱</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? '登录中...' : '登录'}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          默认账号: admin@lowcode.com / admin123
        </p>
      </div>
    </div>
  );
}
