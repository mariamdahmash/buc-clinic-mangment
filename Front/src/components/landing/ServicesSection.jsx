import { Activity, ArrowLeft, Clock3, Layers3, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';

const icons = [Activity, Sparkles, Stethoscope, ShieldCheck, Layers3, Clock3];
export default function ServicesSection({ services = [] }) {
  const active = services.filter((item) => item.isActive !== false);
  return (
    <section id="services" className="landing-services" dir="rtl">
      <div className="landing-section-heading"><div><span>رعاية متكاملة</span><h2>خدمات العيادة</h2><p>مجموعة متكاملة من الخدمات الطبية التي تلبي احتياجاتك.</p></div><a href="#contact">عرض جميع الخدمات <ArrowLeft size={17} /></a></div>
      {active.length ? <div className="landing-service-grid">{active.slice(0, 6).map((service, index) => { const Icon = icons[index % icons.length]; return <a className="landing-service-card" href="#booking" key={service._id}><span><Icon size={24} /></span><b>{service.title}</b>{service.price > 0 && <small>{service.price} جنيه</small>}</a>; })}</div> : <div className="landing-empty-line">سيتم عرض الخدمات المتاحة هنا قريبًا.</div>}
    </section>
  );
}
