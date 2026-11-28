import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseMedical,
  CalendarCheck,
  CalendarDays,
  Clock3,
  Layers3,
  Plus,
  Stethoscope,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const EMPTY_DATA = {
  specialties: [],
  doctors: [],
  services: [],
  schedules: [],
  bookings: [],
};

export default function ClinicOverview() {
  const { data = EMPTY_DATA, clinic, loading } = useOutletContext();
  const { user } = useAuth();

  if (loading) {
    return (
      <div className="clinic-dashboard-loading" role="status">
        <span className="clinic-loading-ring" /> جارٍ تحميل ملخص العيادة...
      </div>
    );
  }

  const today = cairoDateKey(new Date());
  const activeSpecialties = data.specialties.filter((item) => item.isActive !== false).length;
  const activeDoctors = data.doctors.filter((item) => item.isActive !== false).length;
  const activeServices = data.services.filter((item) => item.isActive !== false).length;
  const activeSchedules = data.schedules.filter((item) => item.isActive !== false).length;
  const activeBookings = data.bookings.filter((item) => item.isActive !== false).length;
  const canceledBookings = data.bookings.length - activeBookings;
  const todaySchedules = data.schedules
    .filter((item) => item.date === today && item.isActive !== false)
    .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  const week = getWeekSeries(data.bookings, today);
  const latestBookings = [...data.bookings]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);
  const doctorById = new Map(data.doctors.map((doctor) => [idOf(doctor), doctor]));
  const specialtyById = new Map(data.specialties.map((item) => [idOf(item), item]));
  const bookingRatio = data.bookings.length
    ? Math.round((activeBookings / data.bookings.length) * 100)
    : 0;

  const statCards = [
    { label: "التخصصات", value: activeSpecialties, to: "/clinic-admin/specialties", icon: <Stethoscope size={21} />, tone: "blue" },
    { label: "الأطباء", value: activeDoctors, to: "/clinic-admin/doctors", icon: <Users size={21} />, tone: "sky" },
    { label: "الخدمات", value: activeServices, to: "/clinic-admin/services", icon: <Layers3 size={21} />, tone: "green" },
    { label: "جلسات العمل", value: activeSchedules, to: "/clinic-admin/schedules", icon: <CalendarDays size={21} />, tone: "amber" },
    { label: "الحجوزات النشطة", value: activeBookings, to: "/clinic-admin/bookings", icon: <CalendarCheck size={21} />, tone: "violet" },
  ];

  const quickActions = [
    { label: "إضافة تخصص", to: "/clinic-admin/specialties", icon: <Stethoscope size={22} />, tone: "blue" },
    { label: "إضافة طبيب", to: "/clinic-admin/doctors", icon: <UserRound size={22} />, tone: "green" },
    { label: "إضافة خدمة", to: "/clinic-admin/services", icon: <BriefcaseMedical size={22} />, tone: "violet" },
    { label: "إضافة جلسة", to: "/clinic-admin/schedules", icon: <CalendarDays size={22} />, tone: "amber" },
    { label: "عرض الحجوزات", to: "/clinic-admin/bookings", icon: <CalendarCheck size={22} />, tone: "sky" },
  ];

  const doctorName = (value) => {
    if (value && typeof value === "object" && value.name) return value.name;
    return doctorById.get(String(value || ""))?.name || "طبيب غير محدد";
  };
  const specialtyNameForDoctor = (value) => {
    const doctor = value && typeof value === "object" && value.name
      ? value
      : doctorById.get(String(value || ""));
    const specialtyId = doctor?.specialtyId;
    if (specialtyId && typeof specialtyId === "object" && specialtyId.name) return specialtyId.name;
    return specialtyById.get(String(specialtyId || ""))?.name || "";
  };

  return (
    <div className="clinic-dashboard">
      <section className="clinic-dashboard-hero">
        <div className="clinic-dashboard-hero__copy">
          <span>BUC CLINIC MANAGEMENT</span>
          <h2>مرحبًا {user?.name ? `، ${user.name}` : "بك"}</h2>
          <p>لوحة التحكم الخاصة بـ{clinic?.name || "عيادتك"}</p>
        </div>
        {clinic?.slug && (
          <a className="clinic-dashboard-hero__link" href={`/${clinic.slug}`} target="_blank" rel="noreferrer">
            عرض موقع العيادة <ArrowLeft size={17} />
          </a>
        )}
      </section>

      <section className="clinic-dashboard-stats" aria-label="ملخص العيادة">
        {statCards.map((card) => (
          <Link className={`clinic-dashboard-stat tone-${card.tone}`} to={card.to} key={card.label}>
            <span className="clinic-dashboard-stat__icon">{card.icon}</span>
            <span className="clinic-dashboard-stat__label">{card.label}</span>
            <strong>{card.value}</strong>
            <small>إجمالي المسجل النشط</small>
          </Link>
        ))}
      </section>

      <div className="clinic-dashboard-middle">
        <section className="clinic-dashboard-panel clinic-today-panel">
          <PanelHeading icon={<CalendarCheck size={20} />} title="جلسات اليوم" subtitle={formatArabicDate(today)} />
          {todaySchedules.length ? (
            <div className="clinic-today-list">
              {todaySchedules.slice(0, 5).map((schedule) => {
                const doctor = schedule.doctorId && typeof schedule.doctorId === "object"
                  ? schedule.doctorId
                  : doctorById.get(String(schedule.doctorId || ""));
                return (
                  <article className="clinic-today-row" key={schedule._id}>
                    <span className="clinic-doctor-avatar">
                      {doctor?.image ? <img src={doctor.image} alt="" /> : <Stethoscope size={19} />}
                    </span>
                    <span className="clinic-today-doctor">
                      <strong>{doctor?.name || doctorName(schedule.doctorId)}</strong>
                      <small>{specialtyNameForDoctor(schedule.doctorId) || "جلسة عمل"}</small>
                    </span>
                    <span className="clinic-time-pill"><Clock3 size={15} /> {schedule.startTime} – {schedule.endTime}</span>
                  </article>
                );
              })}
              {todaySchedules.length > 5 && (
                <Link className="clinic-panel-link" to="/clinic-admin/schedules">عرض كل جلسات اليوم <ArrowLeft size={15} /></Link>
              )}
            </div>
          ) : (
            <EmptyPanel icon={<CalendarDays size={22} />} text="لا توجد جلسات عمل مسجلة لهذا اليوم." link="/clinic-admin/schedules" action="إدارة الجلسات" />
          )}
        </section>

        <section className="clinic-dashboard-panel clinic-booking-status-panel">
          <PanelHeading icon={<CalendarCheck size={20} />} title="حالة الحجوزات" subtitle="إجمالي الحجوزات المسجلة" />
          <div className="clinic-booking-status-content">
            <div
              className="clinic-booking-donut"
              style={{ background: `conic-gradient(#27a87a ${bookingRatio}%, #f0a84f ${bookingRatio}% 100%)` }}
              role="img"
              aria-label={`${activeBookings} حجز نشط و${canceledBookings} حجز ملغي`}
            >
              <div><strong>{data.bookings.length}</strong><span>حجز</span></div>
            </div>
            <div className="clinic-booking-legend">
              <span><i className="clinic-legend-dot confirmed" /> نشط <b>{activeBookings}</b></span>
              <span><i className="clinic-legend-dot canceled" /> ملغي <b>{canceledBookings}</b></span>
            </div>
          </div>
          <Link className="clinic-panel-link" to="/clinic-admin/bookings">إدارة الحجوزات <ArrowLeft size={15} /></Link>
        </section>

        <section className="clinic-dashboard-panel clinic-week-panel">
          <div className="clinic-panel-heading-row">
            <PanelHeading icon={<TrendingUp size={20} />} title="إحصائيات الحجوزات" subtitle="الحجوزات حسب تاريخ الموعد" />
            <span className="clinic-period-chip">آخر 7 أيام</span>
          </div>
          {data.bookings.length ? (
            <>
              <div className="clinic-chart-wrap">
                <BookingTrend week={week} />
              </div>
              <div className="clinic-chart-labels">
                {week.map((day) => <span key={day.date}>{day.label}</span>)}
              </div>
            </>
          ) : (
            <div className="clinic-chart-empty">ستظهر حركة الحجوزات هنا بعد تسجيل أول حجز.</div>
          )}
        </section>
      </div>

      <div className="clinic-dashboard-bottom">
        <section className="clinic-dashboard-panel clinic-latest-panel">
          <div className="clinic-panel-heading-row">
            <PanelHeading icon={<Clock3 size={20} />} title="أحدث الحجوزات" subtitle="آخر الحجوزات المسجلة في العيادة" />
            <Link className="clinic-panel-link" to="/clinic-admin/bookings">عرض الكل <ArrowLeft size={15} /></Link>
          </div>
          {latestBookings.length ? (
            <div className="clinic-latest-table-wrap">
              <table className="clinic-latest-table">
                <thead><tr><th>المريض</th><th>الطبيب</th><th>التاريخ</th><th>الوقت</th><th>الحالة</th></tr></thead>
                <tbody>
                  {latestBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td><span className="clinic-patient-name"><UserRound size={16} /> {booking.patientName || "—"}</span></td>
                      <td>{doctorName(booking.doctorId)}</td>
                      <td>{formatArabicDate(booking.date)}</td>
                      <td dir="ltr">{booking.startTime || "—"}</td>
                      <td>
                        <span className={`clinic-booking-pill ${booking.isActive === false ? "is-canceled" : "is-confirmed"}`}>
                          {booking.isActive === false ? "ملغي" : "نشط"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyPanel icon={<CalendarCheck size={22} />} text="لا توجد حجوزات مسجلة حتى الآن." link="/clinic-admin/bookings" action="إدارة الحجوزات" />
          )}
        </section>

        <section className="clinic-dashboard-panel clinic-quick-panel">
          <PanelHeading icon={<Plus size={20} />} title="إجراءات سريعة" subtitle="انتقل مباشرةً إلى إدارة العيادة" />
          <div className="clinic-quick-grid">
            {quickActions.map((action) => (
              <Link className={`clinic-quick-action tone-${action.tone}`} to={action.to} key={action.label}>
                <span>{action.icon}</span><strong>{action.label}</strong>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function PanelHeading({ icon, title, subtitle }) {
  return (
    <div className="clinic-panel-heading">
      <span className="clinic-panel-heading__icon">{icon}</span>
      <div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>
    </div>
  );
}

function EmptyPanel({ icon, text, link, action }) {
  return (
    <div className="clinic-dashboard-empty">
      <span>{icon}</span><p>{text}</p>
      <Link to={link}>{action} <ArrowLeft size={14} /></Link>
    </div>
  );
}

function BookingTrend({ week }) {
  const width = 340;
  const height = 154;
  const paddingX = 18;
  const top = 12;
  const bottom = 23;
  const max = Math.max(1, ...week.map((day) => day.count));
  const points = week.map((day, index) => {
    const x = paddingX + index * ((width - paddingX * 2) / Math.max(week.length - 1, 1));
    const y = height - bottom - (day.count / max) * (height - top - bottom - 8);
    return { ...day, x, y };
  });
  const pointString = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPath = points.length
    ? `M ${points[0].x} ${height - bottom} L ${points.map((point) => `${point.x} ${point.y}`).join(" L ")} L ${points[points.length - 1].x} ${height - bottom} Z`
    : "";

  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="مخطط الحجوزات خلال آخر سبعة أيام">
      <defs><linearGradient id="clinic-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#3ea5d9" stopOpacity=".28" /><stop offset="100%" stopColor="#3ea5d9" stopOpacity=".02" /></linearGradient></defs>
      {[0, 1, 2, 3].map((line) => {
        const y = top + line * ((height - top - bottom) / 3);
        return <line key={line} x1={paddingX} x2={width - paddingX} y1={y} y2={y} className="clinic-chart-gridline" />;
      })}
      {areaPath && <path d={areaPath} fill="url(#clinic-chart-fill)" />}
      <polyline points={pointString} className="clinic-chart-line" />
      {points.map((point) => (
        <circle key={point.date} cx={point.x} cy={point.y} r="4" className="clinic-chart-point">
          <title>{`${point.label}: ${point.count} حجز`}</title>
        </circle>
      ))}
    </svg>
  );
}

function idOf(value) {
  return String(value && typeof value === "object" ? value._id || value.id || "" : value || "");
}

function cairoDateKey(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function getWeekSeries(bookings, todayKey) {
  const [year, month, day] = todayKey.split("-").map(Number);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1, day - 6 + index, 12));
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
    return {
      date: key,
      label: new Intl.DateTimeFormat("ar-EG", { weekday: "short", timeZone: "UTC" }).format(date),
      count: bookings.filter((booking) => booking.date === key).length,
    };
  });
}

function formatArabicDate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "—";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}
