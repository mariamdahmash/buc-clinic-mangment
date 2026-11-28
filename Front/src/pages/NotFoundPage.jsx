import { ArrowRight, ClipboardX, HeartPulse, House, Stethoscope } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();
  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/login");
  };

  return (
    <main className="not-found-page" dir="rtl">
      <div className="not-found-wave not-found-wave--top" aria-hidden="true" />
      <div className="not-found-wave not-found-wave--bottom" aria-hidden="true"><HeartPulse size={84} strokeWidth={1.15} /></div>
      <Link className="not-found-brand" to="/login" aria-label="BUC Clinic Management">
        <span className="not-found-brand-mark"><HeartPulse size={30} /></span>
        <span><b>BUC</b><small>Clinic Management</small></span>
      </Link>

      <section className="not-found-content" aria-labelledby="not-found-title">
        <div className="not-found-illustration" aria-hidden="true">
          <Stethoscope className="not-found-stethoscope" size={142} strokeWidth={1.35} />
          <strong>404</strong>
          <div className="not-found-clipboard"><ClipboardX size={86} strokeWidth={1.5} /><span>PAGE NOT FOUND</span><i /></div>
          <span className="not-found-red-cross"><ArrowRight size={24} /></span>
        </div>
        <h1 id="not-found-title">عذرًا.. الصفحة غير موجودة</h1>
        <p>يبدو أن الرابط غير صحيح أو تم نقل الصفحة أو حذفها.</p>
        <div className="not-found-actions">
          <button type="button" className="not-found-back" onClick={goBack}><ArrowRight size={21} /> الرجوع للخلف</button>
          <Link className="not-found-home" to="/login">العودة إلى الرئيسية <House size={21} /></Link>
        </div>
      </section>
      <span className="not-found-caption">رعايتك الصحية تبدأ من المكان الصحيح</span>
    </main>
  );
}
