import { CLIENT_PREVIEW_ENABLED, ORDERS_ENABLED, RESERVATIONS_ENABLED } from '../constants/features';
import { useState } from 'react';
import {
  AlertCircle,
  Bell,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  Settings,
  Smartphone,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function LayoutShell({ children }) {
  const {
    currentPage,
    setCurrentPage,
    settings,
    isPaused,
    togglePauseOrders,
    pendingOrdersCount,
    lastUpdated,
    notifications,
    setClientPreviewOpen,
    toastMessage,
    logoutToLoginScreen,
    resetDemoData,
  } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [pauseDialogOpen, setPauseDialogOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const navigateTo = (page) => {
    setCurrentPage(page);
    setMobileOpen(false);
    setNotificationsOpen(false);
    setAccountMenuOpen(false);
  };

  const handlePauseClick = () => {
    if (isPaused) {
      togglePauseOrders(false);
    } else {
      setPauseDialogOpen(true);
    }
  };

  const navLinkClass = (page) =>
    currentPage === page
      ? 'flex items-center gap-space-3 px-space-3 py-space-2 rounded-md bg-sidebar-active text-primary-solid font-label text-label-lg transition-colors duration-state-change whitespace-nowrap'
      : 'flex items-center gap-space-3 px-space-3 py-space-2 rounded-md text-sidebar-muted hover:bg-sidebar-active/60 hover:text-on-sidebar font-label text-label-md transition-colors duration-state-change whitespace-nowrap';

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-on-surface/40 z-30 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="主導航"
        className={`fixed inset-y-0 left-0 z-40 min-h-screen bg-sidebar text-on-sidebar border-r border-border flex flex-col shrink-0 transition-all duration-surface-enter ease-surface-enter lg:static lg:translate-x-0 ${
          isCollapsed ? 'w-sidebar-collapsed' : 'w-sidebar-width'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Brand & Collapse */}
        <div className="h-header-height px-space-4 flex items-center justify-between border-b border-sidebar-active/60 shrink-0">
          <div className="flex items-center gap-space-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-primary-solid text-on-primary-solid shrink-0">
              <Utensils className="w-5 h-5" aria-hidden="true" />
            </span>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="font-title text-title-md text-on-sidebar text-balance">鮮甜日嚐</p>
                <p className="font-label text-label-sm text-sidebar-muted truncate">點菜系統網頁後台</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsCollapsed((v) => !v)}
            aria-label="收合或展開側邊欄"
            className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-md text-sidebar-muted hover:bg-sidebar-active hover:text-on-sidebar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-sidebar transition-colors duration-state-change shrink-0"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="關閉導航選單"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-md text-sidebar-muted hover:bg-sidebar-active hover:text-on-sidebar"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto py-space-4 px-space-3 flex flex-col gap-space-6">
          {/* Group: 營運管理 */}
          <div className="flex flex-col gap-space-1">
            {!isCollapsed && (
              <p className="px-space-3 pb-space-1 font-label text-label-sm text-sidebar-muted">
                營運管理
              </p>
            )}
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              aria-current={currentPage === 'dashboard' ? 'page' : undefined}
              title="營運總覽"
              className={navLinkClass('dashboard')}
            >
              <LayoutDashboard className="w-5 h-5 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>營運總覽</span>}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('menu')}
              aria-current={currentPage === 'menu' ? 'page' : undefined}
              title="菜單管理"
              className={navLinkClass('menu')}
            >
              <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>菜單管理</span>}
            </button>
            {ORDERS_ENABLED && (
            <button
              type="button"
              onClick={() => navigateTo('orders')}
              aria-current={currentPage === 'orders' ? 'page' : undefined}
              title="訂單管理"
              className={
                currentPage === 'orders'
                  ? 'flex items-center justify-between gap-space-2 px-space-3 py-space-2 rounded-md bg-sidebar-active text-primary-solid font-label text-label-lg transition-colors duration-state-change whitespace-nowrap'
                  : 'flex items-center justify-between gap-space-2 px-space-3 py-space-2 rounded-md text-sidebar-muted hover:bg-sidebar-active/60 hover:text-on-sidebar font-label text-label-md transition-colors duration-state-change whitespace-nowrap'
              }
            >
              <span className="flex items-center gap-space-3 min-w-0">
                <ClipboardList className="w-5 h-5 shrink-0" aria-hidden="true" />
                {!isCollapsed && <span>訂單管理</span>}
              </span>
              {!isCollapsed && pendingOrdersCount > 0 && (
                <span
                  role="status"
                  className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-danger text-on-danger font-label text-label-sm tabular-nums"
                >
                  {pendingOrdersCount}
                </span>
              )}
            </button>
            )}
            {RESERVATIONS_ENABLED && (
            <button
              type="button"
              onClick={() => navigateTo('reservations')}
              aria-current={currentPage === 'reservations' ? 'page' : undefined}
              title="訂位與預訂"
              className={navLinkClass('reservations')}
            >
              <CalendarClock className="w-5 h-5 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>訂位與預訂</span>}
            </button>
            )}
          </div>

          {/* Group: 店鋪經營 */}
          <div className="flex flex-col gap-space-1">
            {!isCollapsed && (
              <p className="px-space-3 pb-space-1 font-label text-label-sm text-sidebar-muted">
                店鋪經營
              </p>
            )}
            <button
              type="button"
              onClick={() => navigateTo('inventory')}
              aria-current={currentPage === 'inventory' ? 'page' : undefined}
              title="庫存採購"
              className={navLinkClass('inventory')}
            >
              <Package className="w-5 h-5 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>庫存採購</span>}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('finance')}
              aria-current={currentPage === 'finance' ? 'page' : undefined}
              title="財務管理"
              className={navLinkClass('finance')}
            >
              <Wallet className="w-5 h-5 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>財務管理</span>}
            </button>
          </div>

          {/* Group: 系統設定 */}
          <div className="flex flex-col gap-space-1">
            {!isCollapsed && (
              <p className="px-space-3 pb-space-1 font-label text-label-sm text-sidebar-muted">
                系統設定
              </p>
            )}
            <button
              type="button"
              onClick={() => navigateTo('settings')}
              aria-current={currentPage === 'settings' ? 'page' : undefined}
              title="店鋪設定"
              className={navLinkClass('settings')}
            >
              <Settings className="w-5 h-5 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>店鋪設定</span>}
            </button>
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-space-4 border-t border-sidebar-active/60 shrink-0">
          <div className="flex items-center gap-space-2 text-sidebar-muted">
            <span
              className="inline-block w-2 h-2 rounded-full bg-secondary shrink-0"
              aria-hidden="true"
            />
            {!isCollapsed && (
              <span className="font-label text-label-sm tabular-nums">最後更新 {lastUpdated}</span>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-header-height bg-surface border-b border-border px-space-4 lg:px-space-6 flex items-center justify-between gap-space-4 sticky top-0 z-20 shrink-0">
          <div className="flex items-center gap-space-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="開啟導航選單"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-border text-on-surface hover:bg-surface-hover shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-space-3 min-w-0">
              <span className="font-title text-title-md text-on-surface truncate">
                {settings.name}
              </span>
              {isPaused ? (
                <span
                  role="status"
                  className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-warning-bg text-warning font-label text-label-sm font-medium shrink-0 whitespace-nowrap"
                >
                  <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>暫停接單中</span>
                </span>
              ) : (
                <span
                  role="status"
                  className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-success-bg text-success font-label text-label-sm shrink-0 whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>營業中</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-space-2 sm:gap-space-3 shrink-0">
            {/* 一鍵暫停/恢復接單 */}
            <button
              type="button"
              onClick={handlePauseClick}
              className={
                isPaused
                  ? 'inline-flex items-center justify-center gap-space-2 h-9 px-space-3 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-md hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors duration-state-change whitespace-nowrap shrink-0'
                  : 'inline-flex items-center justify-center gap-space-2 h-9 px-space-3 rounded-md bg-surface text-danger border border-danger/40 font-label text-label-md hover:bg-danger-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger transition-colors duration-state-change whitespace-nowrap shrink-0'
              }
            >
              {isPaused ? (
                <>
                  <PlayCircle className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">恢復接單</span>
                </>
              ) : (
                <>
                  <PauseCircle className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">暫停接單</span>
                </>
              )}
            </button>

            {/* 客戶端預覽 */}
            {CLIENT_PREVIEW_ENABLED && (
              <button  
                type="button"  
                onClick={() => setClientPreviewOpen(true)}  
                className="hidden md:inline-flex items-center justify-center gap-space-2 h-9 px-space-3 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-md hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors duration-state-change whitespace-nowrap shrink-0"  
              >  
                <Smartphone className="w-4 h-4" aria-hidden="true" />  
                <span>客戶端預覽</span>  
              </button>
            )}

            {/* 通知 */}
            <div className="relative">
              <button
                type="button"
                aria-label="查看系統通知"
                aria-expanded={notificationsOpen}
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  setAccountMenuOpen(false);
                }}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface text-text-secondary border border-border hover:bg-surface-hover hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors duration-state-change"
              >
                <Bell className="w-5 h-5" aria-hidden="true" />
                {notifications.length > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2 w-2 h-2 rounded-full bg-danger"
                  />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface border border-border rounded-lg shadow-lg z-40 overflow-hidden">
                  <div className="px-space-4 py-space-3 border-b border-border flex items-center justify-between">
                    <span className="font-title text-title-md text-on-surface">
                      系統營運提醒（{notifications.length}）
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-text-muted hover:text-on-surface"
                      aria-label="關閉通知選單"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="divide-y divide-border max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-space-4 text-center font-body text-body-md text-text-muted">
                        目前無待處理系統通知
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => navigateTo(n.targetPage)}
                          className="w-full text-left px-space-4 py-space-3 hover:bg-surface-hover transition-colors flex flex-col gap-0.5"
                        >
                          <span className="font-label text-label-md text-on-surface">
                            {n.title}
                          </span>
                          <span className="font-label text-label-sm text-text-muted">
                            {n.detail}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 帳號選單 */}
            <div className="relative hidden sm:block pl-space-2 border-l border-border">
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen((v) => !v);
                  setNotificationsOpen(false);
                }}
                aria-expanded={accountMenuOpen}
                className="flex items-center gap-space-2 py-1 px-1.5 rounded-md hover:bg-surface-hover transition-colors"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-light text-primary-solid font-label text-label-md font-semibold">
                  林
                </span>
                <span className="font-label text-label-md text-on-surface whitespace-nowrap">
                  林店長
                </span>
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-surface border border-border rounded-lg shadow-lg z-40 py-1">
                  {CLIENT_PREVIEW_ENABLED && (
                    <button  
                      type="button"  
                      onClick={() => {  
                        setAccountMenuOpen(false);  
                        setClientPreviewOpen(true);  
                      }}  
                      className="w-full px-space-4 py-space-2 text-left font-label text-label-md text-on-surface hover:bg-surface-hover flex items-center gap-space-2"  
                    >  
                      <Smartphone className="w-4 h-4 text-text-secondary" />  
                      <span>客戶端手機預覽</span>  
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      resetDemoData();
                    }}
                    className="w-full px-space-4 py-space-2 text-left font-label text-label-md text-on-surface hover:bg-surface-hover flex items-center gap-space-2"
                  >
                    <RotateCcw className="w-4 h-4 text-text-secondary" />
                    <span>重置範例資料</span>
                  </button>
                  <div className="my-1 border-t border-border" />
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      logoutToLoginScreen();
                    }}
                    className="w-full px-space-4 py-space-2 text-left font-label text-label-md text-danger hover:bg-danger-bg flex items-center gap-space-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>登出／鎖定畫面</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PageWrapper */}
        <main className="flex-1 p-space-4 lg:p-space-6 max-w-[1440px] w-full mx-auto flex flex-col gap-space-6">
          {children}
        </main>
      </div>

      {/* Confirmation Dialog for Pause Orders */}
      {pauseDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-space-4"
        >
          <div className="bg-surface border border-border rounded-lg p-space-6 max-w-md w-full shadow-lg flex flex-col gap-space-4">
            <div className="flex items-start justify-between gap-space-3">
              <div className="flex items-center gap-space-3">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-danger-bg text-danger shrink-0">
                  <AlertCircle className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 id="pause-dialog-title" className="font-title text-title-lg text-on-surface">
                  確認暫停接單？
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPauseDialogOpen(false)}
                aria-label="關閉確認視窗"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-text-muted hover:bg-surface-hover hover:text-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="font-body text-body-md text-text-secondary">
              暫停接單後，客戶端點餐頁面將立即顯示「目前暫停接單」，已送出的進行中訂單不受影響。
            </p>
            <div className="flex items-center justify-end gap-space-3 pt-space-2">
              <button
                type="button"
                onClick={() => setPauseDialogOpen(false)}
                className="inline-flex items-center justify-center h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  setPauseDialogOpen(false);
                  togglePauseOrders(true);
                }}
                className="inline-flex items-center justify-center h-10 px-space-4 rounded-md bg-danger text-on-danger font-label text-label-lg hover:opacity-90"
              >
                確認暫停接單
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-space-6 right-space-6 z-50 flex items-center gap-space-2 px-space-4 py-space-3 rounded-lg bg-primary-solid text-on-primary-solid shadow-lg font-label text-label-md"
        >
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
