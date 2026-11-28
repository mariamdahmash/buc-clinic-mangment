import { useMemo, useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CircleSlash2,
  Clock3,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Stethoscope,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { useAdminResource } from "../../hooks/useAdminResource";

export default function SchedulesPage() {
  const {
    items,
    allData,
    loading,
    load,
    busy,
    error,
    setError,
    notice,
    setNotice,
    createItem,
    updateItem,
    toggleStatus,
    deleteItem,
  } = useAdminResource("schedules");
  const doctors = allData.doctors || [];
  const bookings = allData.bookings || [];
  const today = cairoDateKey(new Date());
  const nowTime = cairoTime(new Date());

  const [monthCursor, setMonthCursor] = useState(() => {
    const [year, month] = today.split("-").map(Number);
    return new Date(year, month - 1, 1);
  });
  const [selectedDate, setSelectedDate] = useState(today);
  const [query, setQuery] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [slotMinutes, setSlotMinutes] = useState(30);
  const [isActive, setIsActive] = useState(true);

  const doctorById = useMemo(() => new Map(doctors.map((doctor) => [idOf(doctor), doctor])), [doctors]);
  const bookingsBySchedule = useMemo(() => {
    const map = new Map();
    for (const booking of bookings) {
      const id = idOf(booking.scheduleId);
      if (!id) continue;
      const current = map.get(id) || { all: 0, active: 0 };
      current.all += 1;
      if (booking.isActive !== false) current.active += 1;
      map.set(id, current);
    }
    return map;
  }, [bookings]);

  const getDoctor = (doctor) => {
    if (doctor && typeof doctor === "object" && doctor.name) return doctor;
    return doctorById.get(idOf(doctor)) || null;
  };
  const getDoctorName = (doctor) => getDoctor(doctor)?.name || "طبيب غير محدد";
  const getSpecialtyName = (doctor) => {
    const specialty = getDoctor(doctor)?.specialtyId;
    if (specialty && typeof specialty === "object") return specialty.name || "";
    return (allData.specialties || []).find((item) => idOf(item) === idOf(specialty))?.name || "";
  };
  const bookingsFor = (schedule) => bookingsBySchedule.get(idOf(schedule)) || { all: 0, active: 0 };

  function openNew() {
    setEditingId(null);
    setDoctorId("");
    setDate(selectedDate || "");
    setStartTime("");
    setEndTime("");
    setSlotMinutes(30);
    setIsActive(true);
    setError("");
    setNotice("");
    setIsFormOpen(true);
  }

  function openEdit(item) {
    setEditingId(item._id);
    setDoctorId(idOf(item.doctorId));
    setDate(item.date || "");
    setStartTime(item.startTime || "");
    setEndTime(item.endTime || "");
    setSlotMinutes(item.slotMinutes ?? 30);
    setIsActive(item.isActive ?? true);
    setError("");
    setNotice("");
    setIsFormOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = { doctorId, date, startTime, endTime, slotMinutes: Number(slotMinutes), isActive };
    const ok = editingId ? await updateItem(editingId, payload) : await createItem(payload);
    if (ok) {
      setIsFormOpen(false);
      setSelectedDate(date);
      const [year, month] = date.split("-").map(Number);
      setMonthCursor(new Date(year, month - 1, 1));
    }
  }

  const activeFuture = items.filter((item) => item.isActive !== false && !isPastSession(item, today, nowTime)).length;
  const completed = items.filter((item) => item.isActive !== false && isPastSession(item, today, nowTime)).length;
  const paused = items.filter((item) => item.isActive === false).length;
  const filteredForDate = items
    .filter((item) => item.date === selectedDate)
    .filter((item) => doctorFilter === "all" || idOf(item.doctorId) === doctorFilter)
    .filter((item) => statusFilter === "all" || (statusFilter === "active" ? item.isActive !== false : item.isActive === false))
    .filter((item) => `${getDoctorName(item.doctorId)} ${item.date} ${item.startTime} ${item.endTime}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));

  const dateSummary = new Map();
  for (const item of items) {
    const current = dateSummary.get(item.date) || { all: 0, active: 0 };
    current.all += 1;
    if (item.isActive !== false) current.active += 1;
    dateSummary.set(item.date, current);
  }
  const calendarCells = buildCalendarCells(monthCursor, dateSummary);
  const editingSchedule = editingId ? items.find((item) => item._id === editingId) : null;
  const editingActiveBookings = editingSchedule ? bookingsFor(editingSchedule).active : 0;

  const changeMonth = (offset) => {
    setMonthCursor((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  };

  return (
    <div className="clinic-resource-page">
      <section className="clinic-resource-hero clinic-resource-hero--schedules">
        <div className="clinic-resource-hero__copy">
          <span>إدارة العيادة</span>
          <h2>إدارة جلسات العمل</h2>
          <p>أضف جلسات الأطباء في تواريخ محددة، وتابع المواعيد المتاحة.</p>
        </div>
      </section>

      <section className="schedule-stat-grid" aria-label="ملخص جلسات العمل">
        <ScheduleStat icon={<CalendarDays size={22} />} label="إجمالي الجلسات" value={items.length} tone="blue" />
        <ScheduleStat icon={<CheckCircle2 size={22} />} label="جلسات نشطة قادمة" value={activeFuture} tone="green" />
        <ScheduleStat icon={<Clock3 size={22} />} label="جلسات منتهية" value={completed} tone="amber" />
        <ScheduleStat icon={<CircleSlash2 size={22} />} label="جلسات متوقفة" value={paused} tone="rose" />
      </section>

      {(error || notice) && <div className="specialty-feedback-stack">{error && <div className="form-error" role="alert">{error}</div>}{notice && <div className="form-success" role="status">{notice}</div>}</div>}

      {isFormOpen && (
        <section className="specialty-editor-card schedule-editor-card">
          <div className="specialty-editor-heading"><div><span>{editingId ? "تحديث الجلسة" : "جلسة جديدة"}</span><h3>{editingId ? "تعديل جلسة العمل" : "إضافة جلسة عمل"}</h3></div><button className="icon-button" type="button" onClick={() => setIsFormOpen(false)} disabled={busy} aria-label="إغلاق النموذج"><X size={19} /></button></div>
          {editingActiveBookings > 0 && <div className="form-error schedule-booking-warning" role="alert">هذه الجلسة مرتبطة بـ {editingActiveBookings} حجز نشط. ألغِ الحجوزات أو انقلها قبل تعديل الجلسة.</div>}
          <form onSubmit={handleSubmit} className="admin-form schedule-form">
            <div className="schedule-form-grid">
              <label className="field-label">الطبيب <i>*</i>
                <select required value={doctorId} onChange={(event) => setDoctorId(event.target.value)}><option value="">اختر الطبيب</option>{doctors.map((doctor) => <option key={doctor._id} value={doctor._id}>{doctor.name}{doctor.isActive === false ? " (متوقف)" : ""}</option>)}</select>
              </label>
              <label className="field-label">التاريخ <i>*</i><input type="date" required min={today} value={date} onChange={(event) => setDate(event.target.value)} /></label>
              <label className="field-label">من الساعة <i>*</i><input type="time" required value={startTime} onChange={(event) => setStartTime(event.target.value)} /></label>
              <label className="field-label">إلى الساعة <i>*</i><input type="time" required min={startTime || undefined} value={endTime} onChange={(event) => setEndTime(event.target.value)} /></label>
              <label className="field-label">مدة الكشف بالدقائق <i>*</i><input type="number" required min={5} max={120} step={5} value={slotMinutes} onChange={(event) => setSlotMinutes(event.target.value)} /></label>
            </div>
            <p className="schedule-form-hint"><Clock3 size={15} /> الجلسة مرتبطة بهذا التاريخ فقط، وجميع الأوقات بتوقيت القاهرة.</p>
            <div className="specialty-editor-actions"><button type="button" className="secondary-button" disabled={busy} onClick={() => setIsFormOpen(false)}>إلغاء</button><button className="primary-button" disabled={busy || editingActiveBookings > 0 || !doctors.length}>{busy ? "جارٍ الحفظ..." : editingId ? "حفظ التعديلات" : "إضافة الجلسة"}</button></div>
          </form>
        </section>
      )}

      <section className="schedule-workspace">
        <div className="schedule-workspace-toolbar">
          <div className="schedule-workspace-title"><div><span>المواعيد المسجلة</span><h2><CalendarDays size={21} /> جلسات العمل</h2></div><button className="primary-button specialty-add-button" disabled={busy || loading || !doctors.length} onClick={openNew}><Plus size={18} /> إضافة جلسة عمل</button></div>
          <div className="schedule-filter-row">
            <label className="specialty-search"><Search size={18} aria-hidden="true" /><input placeholder="ابحث باسم الطبيب أو الوقت..." value={query} onChange={(event) => setQuery(event.target.value)} aria-label="البحث في الجلسات" /></label>
            <label className="specialty-filter"><Stethoscope size={17} aria-hidden="true" /><select value={doctorFilter} onChange={(event) => setDoctorFilter(event.target.value)} aria-label="تصفية حسب الطبيب"><option value="all">كل الأطباء</option>{doctors.map((doctor) => <option key={doctor._id} value={doctor._id}>{doctor.name}</option>)}</select></label>
            <label className="specialty-filter"><SlidersHorizontal size={17} aria-hidden="true" /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="تصفية حسب الحالة"><option value="all">كل الحالات</option><option value="active">نشطة</option><option value="inactive">متوقفة</option></select></label>
            <button className="secondary-button specialty-refresh" disabled={loading || busy} onClick={load}><RefreshCw size={16} className={loading ? "spin" : ""} /> تحديث</button>
          </div>
        </div>

        <div className="schedule-content-grid">
          <section className="schedule-list-card">
            <div className="schedule-list-heading"><div><span>جلسات يوم</span><h3>{formatDateLong(selectedDate)}</h3></div><span className="schedule-day-count">{filteredForDate.length} جلسة</span></div>
            {loading ? (
              <div className="schedule-empty-state" role="status">جارٍ تحميل الجلسات...</div>
            ) : filteredForDate.length ? (
              <div className="schedule-session-list">
                {filteredForDate.map((item) => {
                  const doctor = getDoctor(item.doctorId);
                  const bookingCount = bookingsFor(item);
                  const isPast = isPastSession(item, today, nowTime);
                  return (
                    <article className="schedule-session-row" key={item._id}>
                      <div className="schedule-row-actions"><button type="button" className="specialty-action edit" disabled={busy} onClick={() => openEdit(item)} aria-label={`تعديل جلسة ${getDoctorName(item.doctorId)}`} title="تعديل"><Pencil size={15} /></button><button type="button" className={`specialty-action ${item.isActive === false ? "activate" : "pause"}`} disabled={busy} onClick={() => toggleStatus(item)} aria-label={item.isActive === false ? "تفعيل الجلسة" : "تعطيل الجلسة"} title={item.isActive === false ? "تفعيل" : "تعطيل"}><CircleSlash2 size={15} /></button><button type="button" className="specialty-action delete" disabled={busy} onClick={() => setDeletingId(item._id)} aria-label="حذف الجلسة" title="حذف"><Trash2 size={15} /></button></div>
                      <span className="schedule-session-avatar">{doctor?.image ? <img src={doctor.image} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <UserRound size={18} />}</span>
                      <div className="schedule-session-doctor"><strong>{getDoctorName(item.doctorId)}</strong><small>{getSpecialtyName(item.doctorId) || "جلسة عمل"}</small></div>
                      <span className="schedule-session-time"><Clock3 size={15} /> <b dir="ltr">{item.startTime} – {item.endTime}</b></span>
                      <span className="schedule-duration">{item.slotMinutes} دقيقة</span>
                      <span className={`schedule-status ${item.isActive === false ? "is-paused" : isPast ? "is-ended" : "is-upcoming"}`}><i />{item.isActive === false ? "متوقفة" : isPast ? "منتهية" : "نشطة"}</span>
                      <span className="schedule-booking-count">{bookingCount.active} حجز نشط</span>
                      {deletingId === item._id && <div className="schedule-delete-confirm" role="alert"><strong>حذف جلسة العمل؟</strong><span>إذا كانت مرتبطة بحجوزات، سيمنع النظام الحذف.</span><button type="button" className="secondary-button" disabled={busy} onClick={() => setDeletingId(null)}>رجوع</button><button type="button" className="primary-button danger-bg" disabled={busy} onClick={async () => { const ok = await deleteItem(item._id); if (ok) setDeletingId(null); }}>{busy ? "جارٍ الحذف..." : "تأكيد الحذف"}</button></div>}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="schedule-empty-state"><span><CalendarPlus size={25} /></span><h3>{items.length ? "لا توجد جلسات في هذا اليوم" : "لا توجد جلسات عمل بعد"}</h3><p>{items.length ? "اختر يومًا آخر من التقويم أو غيّر عوامل التصفية." : "حدد طبيبًا وتاريخًا وفترة زمنية لبدء استقبال المواعيد."}</p>{doctors.length > 0 && <button className="primary-button" onClick={openNew}><Plus size={17} /> إضافة جلسة</button>}</div>
            )}
          </section>

          <aside className="schedule-calendar-card">
            <div className="schedule-calendar-heading"><div><span>اختر التاريخ</span><h3>{formatMonth(monthCursor)}</h3></div><div><button type="button" onClick={() => changeMonth(-1)} aria-label="الشهر السابق"><ChevronRight size={18} /></button><button type="button" onClick={() => changeMonth(1)} aria-label="الشهر التالي"><ChevronLeft size={18} /></button></div></div>
            <div className="schedule-calendar-weekdays">{["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"].map((day) => <span key={day}>{day}</span>)}</div>
            <div className="schedule-calendar-grid">
              {calendarCells.map((cell) => <button type="button" key={cell.date} className={`schedule-calendar-day ${cell.inMonth ? "" : "out-month"} ${cell.date === selectedDate ? "selected" : ""} ${cell.date === today ? "today" : ""}`} onClick={() => { setSelectedDate(cell.date); if (!cell.inMonth) setMonthCursor(new Date(cell.year, cell.month - 1, 1)); }} aria-label={`${formatDateLong(cell.date)}${cell.count ? `، ${cell.count} جلسة` : ""}`} aria-pressed={cell.date === selectedDate}><span>{cell.day}</span>{cell.count > 0 && <i className={cell.activeCount ? "has-active" : "has-paused"} />}</button>)}
            </div>
            <div className="schedule-calendar-legend"><span><i className="has-active" /> توجد جلسات نشطة</span><span><i className="has-paused" /> جلسات متوقفة فقط</span></div>
            <button className="schedule-today-button" type="button" onClick={() => { setSelectedDate(today); const [year, month] = today.split("-").map(Number); setMonthCursor(new Date(year, month - 1, 1)); }}>العودة إلى اليوم</button>
          </aside>
        </div>
      </section>
    </div>
  );
}

function ScheduleStat({ icon, label, value, tone }) {
  return <article className={`specialty-stat-card tone-${tone}`}><span>{icon}</span><small>{label}</small><strong>{value}</strong></article>;
}

function idOf(value) {
  return String(value && typeof value === "object" ? value._id || value.id || "" : value || "");
}

function cairoDateKey(date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const values = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function cairoTime(date) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
}

function isPastSession(item, today, nowTime) {
  return item.date < today || (item.date === today && item.endTime <= nowTime);
}

function buildCalendarCells(cursor, dateSummary) {
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayOffset = new Date(Date.UTC(year, month, 1, 12)).getUTCDay();
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(Date.UTC(year, month, index - firstDayOffset + 1, 12));
    const dateKey = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
    const summary = dateSummary.get(dateKey) || { all: 0, active: 0 };
    return { date: dateKey, day: date.getUTCDate(), month: date.getUTCMonth() + 1, year: date.getUTCFullYear(), inMonth: date.getUTCMonth() === month, count: summary.all, activeCount: summary.active };
  });
}

function formatMonth(date) {
  return new Intl.DateTimeFormat("ar-EG", { month: "long", year: "numeric" }).format(date);
}

function formatDateLong(value) {
  if (!value) return "—";
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return "—";
  return new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}