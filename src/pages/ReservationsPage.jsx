import { PageLayout } from '../layouts/PageLayout';
import { TableLayout } from '../layouts/TableLayout';
import { ContentPanel } from '../layouts/ContentPanel';
import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  UserX,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ReservationsPage() {
  const {
    reservations,
    preOrders,
    reservationInitialFilter,
    setReservationInitialFilter,
    markReservationCheckedIn,
    markReservationNoShow,
    cancelReservation,
    saveReservation,
    advancePreOrderStatus,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState('bookings');
  const [selectedDate, setSelectedDate] = useState('2026-12-10');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(reservationInitialFilter || 'all');

  useEffect(() => {
    if (reservationInitialFilter && reservationInitialFilter !== 'all') {
      setStatusFilter(reservationInitialFilter);
      setReservationInitialFilter('all');
    }
  }, [reservationInitialFilter, setReservationInitialFilter]);

  // Booking Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(undefined);
  const [bkName, setBkName] = useState('');
  const [bkPhone, setBkPhone] = useState('');
  const [bkTime, setBkTime] = useState('18:30');
  const [bkGuests, setBkGuests] = useState(2);
  const [bkTable, setBkTable] = useState('A3');
  const [bkNote, setBkNote] = useState('');

  const hasConflict = bkTime === '18:30' && (bkTable === 'A3' || bkTable === 'B2');

  const openModal = (record) => {
    if (record) {
      setEditingId(record.id);
      setBkName(record.customerName);
      setBkPhone(record.phone);
      setBkTime(record.time);
      setBkGuests(record.guests);
      setBkTable(
        record.table.includes('待安排')
          ? 'A3'
          : record.table.replace(' 桌', '').trim() || 'A3'
      );
      setBkNote(record.note);
    } else {
      setEditingId(undefined);
      setBkName('');
      setBkPhone('');
      setBkTime('18:30');
      setBkGuests(2);
      setBkTable('A3');
      setBkNote('');
    }
    setModalOpen(true);
  };

  const handleSaveBooking = (e) => {
    e.preventDefault();
    if (hasConflict) return;
    saveReservation({
      id: editingId,
      customerName: bkName.trim(),
      phone: bkPhone.trim(),
      time: bkTime,
      guests: bkGuests,
      table: bkTable,
      note: bkNote.trim(),
    });
    setModalOpen(false);
  };

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reservations.filter((r) => {
      const matchQ =
        !q ||
        r.customerName.toLowerCase().includes(q) ||
        r.phone.replace(/-/g, '').includes(q.replace(/-/g, ''));
      const matchSt = statusFilter === 'all' || r.status === statusFilter;
      return matchQ && matchSt;
    });
  }, [reservations, searchQuery, statusFilter]);

  const overdueCount = reservations.filter((r) => r.status === '已逾時').length;
  const upcomingCount = reservations.filter((r) => r.status === '即將到店').length;

  return (
    <PageLayout
      title="訂位與預訂"
      description="管理今日桌位預約、電話手動訂位、報到狀態與餐點預訂取餐"
      notice="原型範例資料：訂位與預訂列表為模擬數據，尚未串接正式後端 API。"
      status="Asia/Taipei · 2026/12/10 18:28"
      actions={
        <div className="flex flex-wrap items-center gap-space-3">
          <div className="flex items-center gap-space-2">
            <label htmlFor="res-date" className="sr-only">
              選擇日期
            </label>
            <input
              id="res-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
            />
          </div>

          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex items-center justify-center gap-space-2 h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>新增電話訂位</span>
          </button>
        </div>
      }
    >

      {/* Two Tabs */}
      <div role="tablist" aria-label="訂位與預訂分頁" className="flex items-center gap-space-2 border-b border-border">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'bookings'}
          onClick={() => setActiveTab('bookings')}
          className={`px-space-4 py-space-3 border-b-2 transition-colors duration-state-change whitespace-nowrap ${
            activeTab === 'bookings'
              ? 'border-primary-solid text-on-surface font-label text-label-lg'
              : 'border-transparent text-text-secondary hover:text-on-surface font-label text-label-md'
          }`}
        >
          訂位管理（{reservations.length}）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'preorders'}
          onClick={() => setActiveTab('preorders')}
          className={`px-space-4 py-space-3 border-b-2 transition-colors duration-state-change whitespace-nowrap ${
            activeTab === 'preorders'
              ? 'border-primary-solid text-on-surface font-label text-label-lg'
              : 'border-transparent text-text-secondary hover:text-on-surface font-label text-label-md'
          }`}
        >
          餐點預訂（{preOrders.length}）
        </button>
      </div>

      {/* Panel 1: 訂位管理 */}
      {activeTab === 'bookings' && (
        <ContentPanel role="tabpanel">
          <div className="bg-surface border border-border rounded-lg p-space-4 flex flex-col lg:flex-row lg:items-center justify-between gap-space-3">
            <div className="flex flex-wrap items-center gap-space-3 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search
                  className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="搜尋顧客姓名或電話"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜尋姓名或電話末四碼..."
                  className="w-full h-10 pl-9 pr-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md placeholder:text-text-muted focus:border-focus focus:ring-focus"
                />
              </div>

              <select
                aria-label="篩選訂位狀態"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
              >
                <option value="all">全部狀態</option>
                <option value="已逾時">已逾時</option>
                <option value="即將到店">即將到店</option>
                <option value="已確認">已確認</option>
                <option value="已報到">已報到</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-space-2">
              <span className="inline-flex items-center gap-space-1.5 px-space-3 py-1 rounded-full bg-danger-bg text-danger font-label text-label-sm whitespace-nowrap">
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>逾時未到：{overdueCount} 組</span>
              </span>
              <span className="inline-flex items-center gap-space-1.5 px-space-3 py-1 rounded-full bg-info-bg text-info font-label text-label-sm whitespace-nowrap">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>即將到店：{upcomingCount} 組</span>
              </span>
            </div>
          </div>

          <TableLayout>
            <table className="w-full border-collapse text-left min-w-[900px]">
              <thead>
                <tr className="border-b border-border bg-background/60">
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-36">
                    預約時間
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    顧客姓名／電話
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right w-20">
                    人數
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-28">
                    桌位
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    特殊需求／訂金
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-32">
                    狀態
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right w-56">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBookings.map((r) => {
                  const isMuted = r.status === '已報到' || r.status === '未到店' || r.status === '已取消';
                  return (
                    <tr
                      key={r.id}
                      className="hover:bg-surface-hover transition-colors duration-state-change"
                    >
                      <td className="py-space-3 px-space-4">
                        <div className="flex flex-col gap-0.5">
                          <span
                            className={`font-body text-body-md tabular-nums ${
                              isMuted ? 'text-text-secondary' : 'text-on-surface'
                            }`}
                          >
                            {r.time}
                          </span>
                          {r.urgencyText && (
                            <span
                              className={`font-label text-label-sm ${
                                r.urgencyTone === 'danger' ? 'text-danger' : 'text-info'
                              }`}
                            >
                              {r.urgencyText}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-space-3 px-space-4">
                        <div className="flex flex-col gap-0.5">
                          <span
                            className={`font-body text-body-md ${
                              isMuted ? 'text-text-secondary' : 'text-on-surface'
                            }`}
                          >
                            {r.customerName}
                          </span>
                          <span className="font-label text-label-sm text-text-muted tabular-nums">
                            {r.phone}
                          </span>
                        </div>
                      </td>
                      <td
                        className={`py-space-3 px-space-4 font-body text-body-md text-right tabular-nums whitespace-nowrap ${
                          isMuted ? 'text-text-secondary' : 'text-on-surface'
                        }`}
                      >
                        {r.guests} 位
                      </td>
                      <td
                        className={`py-space-3 px-space-4 font-body text-body-md whitespace-nowrap ${
                          r.table === '待安排'
                            ? 'text-warning'
                            : isMuted
                            ? 'text-text-secondary'
                            : 'text-on-surface'
                        }`}
                      >
                        {r.table}
                      </td>
                      <td className="py-space-3 px-space-4 font-body text-body-md text-text-secondary">
                        {r.note}
                      </td>
                      <td className="py-space-3 px-space-4 w-32">
                        {r.status === '已逾時' && (
                          <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-danger-bg text-danger font-label text-label-sm whitespace-nowrap">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>已逾時</span>
                          </span>
                        )}
                        {r.status === '即將到店' && (
                          <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-info-bg text-info font-label text-label-sm whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>即將到店</span>
                          </span>
                        )}
                        {r.status === '已確認' && (
                          <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-warning-bg text-warning font-label text-label-sm whitespace-nowrap">
                            <CalendarCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>已確認</span>
                          </span>
                        )}
                        {r.status === '已報到' && (
                          <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-success-bg text-success font-label text-label-sm whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>已報到</span>
                          </span>
                        )}
                        {(r.status === '未到店' || r.status === '已取消') && (
                          <span className="inline-flex items-center gap-space-1 px-space-2 py-space-1 rounded-full bg-disabled-bg text-text-secondary font-label text-label-sm whitespace-nowrap">
                            <UserX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{r.status}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-space-3 px-space-4 text-right whitespace-nowrap">
                        {isMuted ? (
                          <span className="font-label text-label-sm text-text-muted">
                            {r.actionNote}
                          </span>
                        ) : r.status === '已逾時' ? (
                          <div className="inline-flex items-center justify-end gap-space-2">
                            <button
                              type="button"
                              onClick={() => markReservationCheckedIn(r.id)}
                              className="h-8 px-space-3 rounded-md bg-primary-solid text-on-primary-solid hover:bg-primary-active font-label text-label-sm"
                            >
                              報到入座
                            </button>
                            <button
                              type="button"
                              onClick={() => markReservationNoShow(r.id)}
                              className="h-8 px-space-3 rounded-md bg-surface text-danger border border-danger/40 hover:bg-danger-bg font-label text-label-sm"
                            >
                              未到店
                            </button>
                          </div>
                        ) : r.table === '待安排' ? (
                          <div className="inline-flex items-center justify-end gap-space-2">
                            <button
                              type="button"
                              onClick={() => openModal(r)}
                              className="h-8 px-space-3 rounded-md bg-primary-light text-primary-solid hover:bg-secondary/40 font-label text-label-sm"
                            >
                              安排桌位
                            </button>
                            <button
                              type="button"
                              onClick={() => markReservationCheckedIn(r.id)}
                              className="h-8 px-space-3 rounded-md bg-primary-solid text-on-primary-solid hover:bg-primary-active font-label text-label-sm"
                            >
                              報到
                            </button>
                          </div>
                        ) : r.status === '即將到店' ? (
                          <div className="inline-flex items-center justify-end gap-space-2">
                            <button
                              type="button"
                              onClick={() => markReservationCheckedIn(r.id)}
                              className="h-8 px-space-3 rounded-md bg-primary-solid text-on-primary-solid hover:bg-primary-active font-label text-label-sm"
                            >
                              報到入座
                            </button>
                            <button
                              type="button"
                              onClick={() => cancelReservation(r.id)}
                              className="h-8 px-space-3 rounded-md bg-surface text-on-surface border border-border hover:bg-surface-hover font-label text-label-sm"
                            >
                              取消
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-space-2">
                            <button
                              type="button"
                              onClick={() => openModal(r)}
                              className="h-8 px-space-3 rounded-md bg-surface text-on-surface border border-border hover:bg-surface-hover font-label text-label-sm"
                            >
                              換桌
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                showToast(`已發送訂位提醒簡訊給${r.customerName}`)
                              }
                              className="h-8 px-space-3 rounded-md bg-surface text-on-surface border border-border hover:bg-surface-hover font-label text-label-sm"
                            >
                              提醒
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableLayout>
        </ContentPanel>
      )}

      {/* Panel 2: 餐點預訂 */}
      {activeTab === 'preorders' && (
        <ContentPanel role="tabpanel">
          <TableLayout>
            <table className="w-full border-collapse text-left min-w-[880px]">
              <thead>
                <tr className="border-b border-border bg-background/60">
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-36">
                    預計取餐時間
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    顧客姓名／電話
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary">
                    預訂餐點與數量
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right">
                    總金額
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-28">
                    付款狀態
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary w-28">
                    處理狀態
                  </th>
                  <th scope="col" className="py-space-3 px-space-4 font-label text-label-md text-text-secondary text-right w-44">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {preOrders.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-hover">
                    <td className="py-space-3 px-space-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-body text-body-md text-on-surface tabular-nums">
                          {p.pickupTime}
                        </span>
                        {p.urgencyText && (
                          <span className="font-label text-label-sm text-info">
                            {p.urgencyText}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-space-3 px-space-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-body text-body-md text-on-surface">
                          {p.customerName}
                        </span>
                        <span className="font-label text-label-sm text-text-muted tabular-nums">
                          {p.phone}
                        </span>
                      </div>
                    </td>
                    <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface">
                      {p.itemsSummary}
                    </td>
                    <td className="py-space-3 px-space-4 font-body text-body-md text-on-surface text-right tabular-nums whitespace-nowrap">
                      NT$ {p.total.toLocaleString()}
                    </td>
                    <td className="py-space-3 px-space-4">
                      {p.paymentStatus === '已付款' ? (
                        <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-success-bg text-success font-label text-label-sm whitespace-nowrap">
                          已付款
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-space-2 py-space-1 rounded-full bg-warning-bg text-warning font-label text-label-sm whitespace-nowrap">
                          未付款
                        </span>
                      )}
                    </td>
                    <td className="py-space-3 px-space-4">
                      <span
                        className={`inline-flex items-center px-space-2 py-space-1 rounded-full font-label text-label-sm whitespace-nowrap ${
                          p.status === '已取餐' || p.status === '已備妥'
                            ? 'bg-success-bg text-success'
                            : p.status === '製作中'
                            ? 'bg-info-bg text-info'
                            : 'bg-warning-bg text-warning'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-space-3 px-space-4 text-right whitespace-nowrap">
                      {p.status === '已取餐' ? (
                        <span className="font-label text-label-sm text-text-muted">已完成取餐</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => advancePreOrderStatus(p.id)}
                          className="h-8 px-space-3 rounded-md bg-primary-solid text-on-primary-solid hover:bg-primary-active font-label text-label-sm"
                        >
                          {p.status === '待確認'
                            ? '確認預訂'
                            : p.status === '製作中'
                            ? '標記已備妥'
                            : '完成取餐'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableLayout>
        </ContentPanel>
      )}

      {/* Add / Assign Table Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-space-4"
        >
          <div className="bg-surface border border-border rounded-lg p-space-6 max-w-lg w-full shadow-lg flex flex-col gap-space-4">
            <header className="flex items-center justify-between gap-space-3 pb-space-3 border-b border-border">
              <h2 id="booking-modal-title" className="font-title text-title-lg text-on-surface">
                {editingId ? `安排桌位：${bkName}` : '新增電話訂位'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="關閉訂位視窗"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-text-muted hover:bg-surface-hover hover:text-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <form className="flex flex-col gap-space-4" onSubmit={handleSaveBooking}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-4">
                <div className="flex flex-col gap-space-1.5">
                  <label htmlFor="bk-name" className="font-label text-label-md text-on-surface">
                    顧客姓名 <span className="text-danger">*</span>
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    value={bkName}
                    onChange={(e) => setBkName(e.target.value)}
                    placeholder="例如：林先生"
                    className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                  />
                </div>
                <div className="flex flex-col gap-space-1.5">
                  <label htmlFor="bk-phone" className="font-label text-label-md text-on-surface">
                    聯絡電話 <span className="text-danger">*</span>
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    required
                    value={bkPhone}
                    onChange={(e) => setBkPhone(e.target.value)}
                    placeholder="09xx-xxx-xxx"
                    className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-4">
                <div className="flex flex-col gap-space-1.5">
                  <label htmlFor="bk-time" className="font-label text-label-md text-on-surface">
                    預約時段 <span className="text-danger">*</span>
                  </label>
                  <select
                    id="bk-time"
                    value={bkTime}
                    onChange={(e) => setBkTime(e.target.value)}
                    className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                  >
                    <option value="18:30">18:30</option>
                    <option value="19:00">19:00</option>
                    <option value="19:30">19:30</option>
                    <option value="20:00">20:00</option>
                  </select>
                </div>
                <div className="flex flex-col gap-space-1.5">
                  <label htmlFor="bk-guests" className="font-label text-label-md text-on-surface">
                    用餐人數 <span className="text-danger">*</span>
                  </label>
                  <input
                    id="bk-guests"
                    type="number"
                    min="1"
                    max="12"
                    value={bkGuests}
                    onChange={(e) => setBkGuests(Number(e.target.value))}
                    className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md tabular-nums focus:border-focus focus:ring-focus"
                  />
                </div>
                <div className="flex flex-col gap-space-1.5">
                  <label htmlFor="bk-table" className="font-label text-label-md text-on-surface">
                    指定桌位
                  </label>
                  <select
                    id="bk-table"
                    value={bkTable}
                    onChange={(e) => setBkTable(e.target.value)}
                    className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                  >
                    <option value="A3">A3 桌（4 人座）</option>
                    <option value="B2">B2 桌（4 人座）</option>
                    <option value="B4">B4 桌（2 人座 · 空桌）</option>
                    <option value="C2">C2 桌（6 人座 · 空桌）</option>
                  </select>
                </div>
              </div>

              {hasConflict && (
                <div
                  role="alert"
                  className="flex items-start gap-space-2 p-space-3 rounded-md bg-danger-bg text-danger border border-danger/30"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-label text-label-sm">
                    桌位衝突：{bkTable} 桌於 18:30 時段已有現場用餐客人（預計 19:10 釋出），請改選 B4 桌、C2 桌或調整時段。
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-space-1.5">
                <label htmlFor="bk-note" className="font-label text-label-md text-on-surface">
                  特殊需求備註
                </label>
                <input
                  id="bk-note"
                  type="text"
                  value={bkNote}
                  onChange={(e) => setBkNote(e.target.value)}
                  placeholder="例如：兒童座椅、過敏食材或慶生需求"
                  className="h-10 px-space-3 rounded-sm border border-control-border bg-surface text-on-surface font-body text-body-md focus:border-focus focus:ring-focus"
                />
              </div>

              <footer className="flex items-center justify-end gap-space-3 pt-space-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-space-4 rounded-md bg-surface text-on-surface border border-control-border font-label text-label-lg hover:bg-surface-hover"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={hasConflict}
                  className={
                    hasConflict
                      ? 'h-10 px-space-4 rounded-md bg-disabled-bg text-disabled-text font-label text-label-lg cursor-not-allowed'
                      : 'h-10 px-space-4 rounded-md bg-primary-solid text-on-primary-solid font-label text-label-lg hover:bg-primary-active'
                  }
                >
                  儲存訂位
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
