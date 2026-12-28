import { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Utensils } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function LoginPage() {
  const { loginWithCredentials } = useStore();
  const [account, setAccount] = useState('manager@senhe.tw');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = loginWithCredentials(account, password);
    if (!result.ok) {
      setError(result.error || '帳號或密碼錯誤，請重新確認後再試。');
    } else {
      setError(null);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-space-4 lg:p-space-6 bg-background">
      <div className="w-full max-w-md flex flex-col gap-space-6">
        {/* Centered Login Card */}
        <section
          aria-labelledby="login-title"
          className="bg-surface border border-border rounded-lg p-space-6 sm:p-space-8 shadow-sm flex flex-col gap-space-6"
        >
          {/* Store Logo & Title */}
          <header className="flex flex-col items-center text-center gap-space-3">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary-solid text-on-primary-solid">
              <Utensils className="w-6 h-6" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-space-1">
              <h1
                id="login-title"
                className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"
              >
                鮮甜日嚐 · 點菜系統網頁後台
              </h1>
              <p className="font-body text-body-md text-text-secondary">
                請輸入單店管理員帳號與密碼以進入系統
              </p>
            </div>
          </header>

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-space-2 p-space-3 rounded-md bg-danger-bg text-danger border border-danger/30"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="font-label text-label-sm">{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form className="flex flex-col gap-space-4" noValidate onSubmit={handleSubmit}>
            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="login-account" className="font-label text-label-md text-on-surface">
                管理員帳號 <span className="text-danger">*</span>
              </label>
              <input
                id="login-account"
                name="account"
                type="text"
                autoComplete="username"
                required
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="請輸入管理員帳號"
                className="h-11 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md placeholder:text-text-muted focus:border-focus focus:ring-focus"
              />
            </div>

            <div className="flex flex-col gap-space-1.5">
              <label htmlFor="login-password" className="font-label text-label-md text-on-surface">
                密碼 <span className="text-danger">*</span>
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="請輸入密碼（展示密碼：demo）"
                  className="w-full h-11 pl-space-3 pr-11 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md placeholder:text-text-muted focus:border-focus focus:ring-focus"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? '隱藏密碼' : '顯示密碼'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-sm text-text-muted hover:text-on-surface hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-space-2 w-full inline-flex items-center justify-center gap-space-2 h-11 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors duration-state-change"
            >
              登入後台
            </button>
          </form>
        </section>

        {/* Subtle Prototype Notice */}
        <p className="text-center font-label text-label-sm text-text-muted">
          原型範例頁面：尚未串接正式身份驗證 API（密碼輸入 <span className="font-mono text-on-surface">demo</span> 即可登入後台）
        </p>
      </div>
    </main>
  );
}
