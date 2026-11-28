import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Save, Trash2, Upload, Image as ImageIcon, MapPin, ExternalLink } from "lucide-react";
import { useOutletContext } from "react-router-dom";

const MAX_LOGO_SIZE = 450_000;
const ACCEPTED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export default function ClinicSettingsPage() {
  const { clinic, loading, load, request } = useOutletContext();
  const inputRef = useRef(null);
  const [logo, setLogo] = useState(undefined);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [mapsUrl, setMapsUrl] = useState(undefined);
  const currentLogo = logo === undefined ? clinic?.logo || "" : logo;
  const currentMapsUrl = mapsUrl === undefined ? clinic?.location?.googleMapsUrl || "" : mapsUrl;

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setNotice("");
    if (!ACCEPTED_TYPES.has(file.type)) {
      setError("اختاري صورة بصيغة PNG أو JPG أو WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("حجم الصورة كبير. اختاري صورة أقل من 5 ميجابايت.");
      return;
    }
    try {
      const dataUrl = await compressLogo(file);
      if (dataUrl.length > MAX_LOGO_SIZE) {
        setError("حجم الشعار بعد ضغطه ما زال كبيرًا. جرّبي صورة أبسط أو أصغر.");
        return;
      }
      setLogo(dataUrl);
    } catch {
      setError("تعذر قراءة الصورة. جرّبي ملف صورة آخر.");
    }
  }

  async function saveLogo() {
    if (!clinic?._id || currentLogo === (clinic.logo || "")) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await request("/clinic/me/logo", { method: "PATCH", body: { logo: currentLogo } });
      await load();
      setLogo(undefined);
      setNotice(currentLogo ? "تم حفظ شعار العيادة وسيظهر على موقعها." : "تم حذف شعار العيادة.");
    } catch (requestError) {
      setError(requestError?.message || "تعذر حفظ الشعار.");
    } finally {
      setBusy(false);
    }
  }

  async function saveMapsUrl() {
    if (!clinic?._id || currentMapsUrl === (clinic.location?.googleMapsUrl || "")) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await request("/clinic/me/location", { method: "PATCH", body: { googleMapsUrl: currentMapsUrl.trim() } });
      await load();
      setMapsUrl(undefined);
      setNotice(currentMapsUrl.trim() ? "تم حفظ رابط موقع العيادة على Google Maps." : "تم حذف رابط موقع العيادة.");
    } catch (requestError) {
      setError(requestError?.message || "تعذر حفظ رابط الموقع.");
    } finally {
      setBusy(false);
    }
  }

  if (loading && !clinic) return <div className="clinic-settings-loading">جارٍ تحميل إعدادات العيادة...</div>;

  return (
    <div className="clinic-resource-page clinic-settings-page" dir="rtl">
      <section className="clinic-resource-hero clinic-resource-hero--settings">
        <div className="clinic-resource-hero__copy"><span>تخصيص موقعك</span><h2>إعدادات العيادة</h2><p>أضيفي شعار العيادة وموقعها على الخريطة ليظهرا في الصفحة العامة.</p></div>
      </section>

      <section className="clinic-settings-card clinic-map-settings-card" aria-labelledby="clinic-map-title">
        <div className="clinic-settings-heading"><span><MapPin size={22} /></span><div><h3 id="clinic-map-title">موقع العيادة على Google Maps</h3><p>يظهر زر الموقع في الصفحة العامة ويفتح موقع العيادة مباشرة على الخريطة.</p></div></div>
        <div className="clinic-map-editor">
          <label className="field-label" htmlFor="clinic-maps-url">رابط Google Maps
            <input id="clinic-maps-url" type="url" value={currentMapsUrl} onChange={(event) => setMapsUrl(event.target.value)} placeholder="https://maps.app.goo.gl/..." dir="ltr" />
          </label>
          <small>انسخي رابط المشاركة من Google Maps. اتركي الحقل فارغًا لإزالة زر الموقع.</small>
          {currentMapsUrl.trim() && <a className="secondary-button clinic-map-preview-link" href={currentMapsUrl} target="_blank" rel="noreferrer"><ExternalLink size={16} /> فتح الرابط للتأكد</a>}
        </div>
        <div className="clinic-settings-footer"><span>استخدمي رابط مشاركة يبدأ بـ https:// من Google Maps.</span><button className="primary-button" type="button" onClick={saveMapsUrl} disabled={busy || currentMapsUrl === (clinic?.location?.googleMapsUrl || "")}><Save size={17} />{busy ? <><LoaderCircle className="spin" size={16} /> جارٍ الحفظ...</> : "حفظ الموقع"}</button></div>
      </section>

      {error && <div className="form-error" role="alert">{error}</div>}
      {notice && <div className="form-success" role="status">{notice}</div>}

      <section className="clinic-settings-card" aria-labelledby="clinic-logo-title">
        <div className="clinic-settings-heading"><span><ImageIcon size={22} /></span><div><h3 id="clinic-logo-title">شعار العيادة</h3><p>يظهر الشعار تلقائيًا في الصفحة العامة للعيادة.</p></div></div>
        <div className="clinic-logo-editor">
          <div className={`clinic-logo-preview ${currentLogo ? "has-logo" : ""}`}>
            {currentLogo ? <img src={currentLogo} alt="معاينة شعار العيادة" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <div><ImagePlus size={32} /><span>لا يوجد شعار مضاف</span></div>}
          </div>
          <div className="clinic-logo-controls">
            <strong>{clinic?.name || "العيادة"}</strong>
            <p>ارفعي صورة واضحة بصيغة PNG أو JPG أو WebP. سنضغطها تلقائيًا لتناسب الموقع.</p>
            <input ref={inputRef} className="clinic-logo-file-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} aria-label="اختيار شعار العيادة" />
            <div className="clinic-logo-actions">
              <button className="primary-button" type="button" onClick={() => inputRef.current?.click()} disabled={busy}><Upload size={17} /> اختيار صورة</button>
              {currentLogo && <button className="secondary-button clinic-logo-remove" type="button" onClick={() => { setLogo(""); setError(""); setNotice(""); }} disabled={busy}><Trash2 size={16} /> إزالة الشعار</button>}
            </div>
            <small>الحد الأقصى للصورة الأصلية 5 ميجابايت. يفضّل استخدام شعار مربع بخلفية شفافة.</small>
          </div>
        </div>
        <div className="clinic-settings-footer"><span>الحفظ يحدّث شعار صفحة العيادة مباشرة.</span><button className="primary-button" type="button" onClick={saveLogo} disabled={busy || currentLogo === (clinic?.logo || "")}><Save size={17} />{busy ? <><LoaderCircle className="spin" size={16} /> جارٍ الحفظ...</> : "حفظ الشعار"}</button></div>
      </section>
    </div>
  );
}

async function compressLogo(file) {
  const bitmap = await createImageBitmap(file);
  const maxSide = 512;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let dataUrl = canvas.toDataURL("image/webp", 0.82);
  if (dataUrl.length > MAX_LOGO_SIZE) dataUrl = canvas.toDataURL("image/webp", 0.65);
  return dataUrl;
}
