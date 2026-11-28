import { useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CircleSlash2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Stethoscope,
  Trash2,
  X,
} from "lucide-react";
import { useAdminResource } from "../../hooks/useAdminResource";

const PAGE_SIZE = 7;

export default function SpecialtiesPage() {
  const {
    items,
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
  } = useAdminResource("specialties");

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");
  const [isActive, setIsActive] = useState(true);

  function openNew() {
    setEditingId(null);
    setName("");
    setDescription("");
    setIcon("");
    setIsActive(true);
    setError("");
    setNotice("");
    setIsFormOpen(true);
  }

  function openEdit(item) {
    setEditingId(item._id);
    setName(item.name || "");
    setDescription(item.description || "");
    setIcon(item.icon || "");
    setIsActive(item.isActive ?? true);
    setError("");
    setNotice("");
    setIsFormOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = { name, description, icon, isActive };
    const ok = editingId
      ? await updateItem(editingId, payload)
      : await createItem(payload);
    if (ok) setIsFormOpen(false);
  }

  const activeCount = items.filter((item) => item.isActive !== false).length;
  const inactiveCount = items.length - activeCount;
  const filtered = items.filter((item) => {
    const searchable = `${item.name || ""} ${item.description || ""}`.toLowerCase();
    const matchesQuery = searchable.includes(query.trim().toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && item.isActive !== false) ||
      (statusFilter === "inactive" && item.isActive === false);
    return matchesQuery && matchesStatus;
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visibleItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="clinic-resource-page">
      <section className="clinic-resource-hero clinic-resource-hero--specialties">
        <div className="clinic-resource-hero__copy">
          <span>إدارة العيادة</span>
          <h2>إدارة التخصصات</h2>
          <p>اعرض تخصصات العيادة وأضف تخصصات جديدة أو حدّث بياناتها.</p>
        </div>
      </section>

      <section className="specialty-stat-grid" aria-label="ملخص التخصصات">
        <SpecialtyStat icon={<Stethoscope size={22} />} label="إجمالي التخصصات" value={items.length} tone="blue" />
        <SpecialtyStat icon={<CheckCircle2 size={22} />} label="تخصصات نشطة" value={activeCount} tone="green" />
        <SpecialtyStat icon={<CircleSlash2 size={22} />} label="تخصصات غير نشطة" value={inactiveCount} tone="rose" />
      </section>

      {(error || notice) && (
        <div className="specialty-feedback-stack">
          {error && <div className="form-error" role="alert">{error}</div>}
          {notice && <div className="form-success" role="status">{notice}</div>}
        </div>
      )}

      {isFormOpen && (
        <section className="specialty-editor-card">
          <div className="specialty-editor-heading">
            <div>
              <span>{editingId ? "تحديث البيانات" : "تخصص جديد"}</span>
              <h3>{editingId ? "تعديل بيانات التخصص" : "إضافة تخصص جديد"}</h3>
            </div>
            <button className="icon-button" type="button" onClick={() => setIsFormOpen(false)} disabled={busy} aria-label="إغلاق النموذج">
              <X size={19} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="admin-form specialty-form">
            <div className="specialty-form-grid">
              <label className="field-label">
                اسم التخصص <i>*</i>
                <input type="text" required value={name} onChange={(event) => setName(event.target.value)} placeholder="مثال: طب الأسنان العام" />
              </label>
              <label className="field-label">
                رمز التخصص (اختياري)
                <input type="text" maxLength={20} placeholder="مثال: 🦷" value={icon} onChange={(event) => setIcon(event.target.value)} />
              </label>
              <label className="field-label specialty-description-field">
                وصف التخصص
                <textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="اكتب وصفًا مختصرًا للتخصص" />
              </label>
            </div>
            <div className="specialty-editor-actions">
              <button type="button" className="secondary-button" disabled={busy} onClick={() => setIsFormOpen(false)}>إلغاء</button>
              <button className="primary-button" disabled={busy}>
                {busy ? "جارٍ الحفظ..." : editingId ? "حفظ التعديلات" : "إضافة التخصص"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="specialty-table-panel">
        <div className="specialty-panel-heading">
          <div>
            <span>بيانات العيادة</span>
            <h2><Stethoscope size={21} /> التخصصات المسجلة</h2>
          </div>
          <button className="primary-button specialty-add-button" disabled={busy || loading} onClick={openNew}>
            <Plus size={18} /> إضافة تخصص جديد
          </button>
        </div>

        <div className="specialty-toolbar">
          <label className="specialty-search">
            <Search size={18} aria-hidden="true" />
            <input
              placeholder="البحث باسم التخصص أو الوصف..."
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }}
              aria-label="البحث عن تخصص"
            />
          </label>
          <label className="specialty-filter">
            <SlidersHorizontal size={17} aria-hidden="true" />
            <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} aria-label="تصفية حالة التخصص">
              <option value="all">كل الحالات</option>
              <option value="active">نشطة</option>
              <option value="inactive">غير نشطة</option>
            </select>
          </label>
          <button className="secondary-button specialty-refresh" disabled={loading || busy} onClick={load}>
            <RefreshCw size={16} className={loading ? "spin" : ""} /> تحديث
          </button>
        </div>

        {loading ? (
          <div className="specialty-empty-state" role="status">جارٍ تحميل التخصصات...</div>
        ) : filtered.length === 0 ? (
          <div className="specialty-empty-state">
            <span><Stethoscope size={26} /></span>
            <h3>{items.length ? "لا توجد نتائج مطابقة" : "ابدأ بإضافة أول تخصص"}</h3>
            <p>{items.length ? "غيّر كلمات البحث أو فلتر الحالة." : "أضف التخصصات لتسهيل تنظيم الأطباء والخدمات."}</p>
            {!items.length && <button className="primary-button" onClick={openNew}><Plus size={17} /> إضافة تخصص</button>}
          </div>
        ) : (
          <>
            <div className="specialty-table-wrap">
              <table className="specialty-table">
                <thead>
                  <tr><th>#</th><th>اسم التخصص</th><th>الوصف</th><th>الحالة</th><th>تاريخ الإضافة</th><th>الإجراءات</th></tr>
                </thead>
                <tbody>
                  {visibleItems.map((item, index) => (
                    <FragmentRow
                      key={item._id}
                      item={item}
                      index={(page - 1) * PAGE_SIZE + index + 1}
                      busy={busy}
                      deleting={deletingId === item._id}
                      onEdit={() => openEdit(item)}
                      onToggle={() => toggleStatus(item)}
                      onDeleteRequest={() => setDeletingId(item._id)}
                      onDeleteCancel={() => setDeletingId(null)}
                      onDelete={async () => { await deleteItem(item._id); setDeletingId(null); }}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="specialty-table-footer">
              <span>عرض {visibleItems.length} من {filtered.length} تخصص</span>
              {pageCount > 1 && (
                <nav className="specialty-pagination" aria-label="صفحات التخصصات">
                  <button type="button" onClick={() => setPage(1)} disabled={page === 1} aria-label="أول صفحة"><ChevronsRight size={17} /></button>
                  <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} aria-label="الصفحة السابقة"><ChevronRight size={17} /></button>
                  <span>{page} / {pageCount}</span>
                  <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount} aria-label="الصفحة التالية"><ChevronLeft size={17} /></button>
                  <button type="button" onClick={() => setPage(pageCount)} disabled={page === pageCount} aria-label="آخر صفحة"><ChevronsLeft size={17} /></button>
                </nav>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function SpecialtyStat({ icon, label, value, tone }) {
  return (
    <article className={`specialty-stat-card tone-${tone}`}>
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
    </article>
  );
}

function FragmentRow({ item, index, busy, deleting, onEdit, onToggle, onDeleteRequest, onDeleteCancel, onDelete }) {
  return (
    <>
      <tr>
        <td className="specialty-row-index">{index}</td>
        <td>
          <div className="specialty-name-cell">
            <span className="specialty-row-icon">{item.icon || <Stethoscope size={19} />}</span>
            <strong>{item.name}</strong>
          </div>
        </td>
        <td className="specialty-description-cell">{item.description || "بدون وصف"}</td>
        <td><span className={`specialty-status ${item.isActive === false ? "is-inactive" : "is-active"}`}><i />{item.isActive === false ? "غير نشط" : "نشط"}</span></td>
        <td>{formatDate(item.createdAt)}</td>
        <td>
          <div className="specialty-row-actions">
            <button type="button" className="specialty-action edit" disabled={busy} onClick={onEdit} aria-label={`تعديل ${item.name}`} title="تعديل"><Pencil size={16} /></button>
            <button type="button" className={`specialty-action ${item.isActive === false ? "activate" : "pause"}`} disabled={busy} onClick={onToggle} aria-label={item.isActive === false ? `تفعيل ${item.name}` : `تعطيل ${item.name}`} title={item.isActive === false ? "تفعيل" : "تعطيل"}><CircleSlash2 size={16} /></button>
            <button type="button" className="specialty-action delete" disabled={busy} onClick={onDeleteRequest} aria-label={`حذف ${item.name}`} title="حذف"><Trash2 size={16} /></button>
          </div>
        </td>
      </tr>
      {deleting && (
        <tr className="specialty-delete-row">
          <td colSpan={6}>
            <div role="alert">
              <span>حذف تخصص «{item.name}» نهائيًا؟</span>
              <small>لا يمكن الحذف إذا كان التخصص مرتبطًا بأطباء أو خدمات.</small>
              <button type="button" className="secondary-button" disabled={busy} onClick={onDeleteCancel}>رجوع</button>
              <button type="button" className="primary-button danger-bg" disabled={busy} onClick={onDelete}>{busy ? "جارٍ الحذف..." : "تأكيد الحذف"}</button>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-EG", { year: "numeric", month: "short", day: "numeric" }).format(date);
}