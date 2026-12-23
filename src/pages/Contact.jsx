import { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import WhatsappIcon from '../components/WhatsappIcon';

const FIELD =
  'w-full rounded-xl border border-line bg-bg px-4 py-3 text-[12.5px] outline-none transition placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/20';

export default function Contact() {
  const { profile } = useContent();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio enquiry from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  // Local Ugandan format (07…) → international wa.me format (2567…)
  const rawWhatsapp = String(profile.whatsapp || profile.phone || '').replace(/\D/g, '');
  const whatsappNumber = rawWhatsapp.startsWith('0') ? `256${rawWhatsapp.slice(1)}` : rawWhatsapp;
  const whatsappDisplay = profile.whatsapp || profile.phone;

  const sendOnWhatsapp = () => {
    if (!whatsappNumber) return;
    const text = `Hi ${profile.name}, I'm ${form.name}${form.email ? ` (${form.email})` : ''}.\n\n${form.message}`;
    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const info = [
    { icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { icon: Phone, label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}` },
    ...(whatsappNumber.length > 5
      ? [
          {
            icon: WhatsappIcon,
            label: 'WhatsApp',
            value: whatsappDisplay,
            href: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi ${profile.name}, I found your portfolio and would like to chat.`)}`,
            external: true,
          },
        ]
      : []),
    { icon: MapPin, label: 'Location', value: `${profile.city}, ${profile.residence}` },
  ];

  return (
    <>
      <div className="mb-8">
        <span className="mb-2 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-primary">
          <span className="h-0.5 w-[18px] rounded-sm bg-linear-to-r from-primary via-accent to-primary-2" />
          Contact
        </span>
        <h2 className="text-[30px] font-bold tracking-tight">Let's talk</h2>
        <p className="mt-1.5 max-w-[520px] text-[12.5px] text-muted">
          Have a project, a question or just want to say hello? Send me a message and I'll get back to you.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {info.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-4 rounded-[20px] border border-line bg-surface p-5 shadow-[0_4px_18px_rgba(43,20,16,.04)]"
            >
              <span className="brand-grad flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white">
                <item.icon size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {item.label}
                </p>
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noreferrer' : undefined}
                    className="break-all text-[13px] font-medium"
                  >
                    {item.value}
                  </a>
                ) : (
                  <p className="text-[13px] font-medium">{item.value}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-line bg-surface p-6 shadow-[0_12px_34px_rgba(43,20,16,.06)] sm:p-8"
        >
          <div className="mb-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                Name
              </span>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Your name"
                className={FIELD}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                Email
              </span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                className={FIELD}
              />
            </label>
          </div>
          <label className="mb-5 block">
            <span className="mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
              Message
            </span>
            <textarea
              name="message"
              rows={5}
              value={form.message}
              onChange={handleChange}
              required
              placeholder="Tell me about your project..."
              className={FIELD}
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="brand-grad inline-flex items-center gap-2 rounded-[14px] px-6 py-3.5 text-[12.5px] font-semibold text-white shadow-[0_10px_26px_rgba(222,100,73,.3)] transition hover:-translate-y-0.5"
            >
              <Send size={15} /> Send message
            </button>
            {whatsappNumber.length > 5 && (
              <button
                type="button"
                onClick={sendOnWhatsapp}
                className="inline-flex items-center gap-2 rounded-[14px] border border-line bg-surface px-6 py-3.5 text-[12.5px] font-semibold text-ink transition hover:-translate-y-0.5 hover:border-[#25D366] hover:text-[#1DA851]"
              >
                <WhatsappIcon size={15} /> Send on WhatsApp
              </button>
            )}
          </div>
          {sent && (
            <p className="mt-4 text-[11.5px] text-primary-2">
              Opening your email app — once your message is ready, send it and I'll get back to you.
            </p>
          )}
        </form>
      </div>
    </>
  );
}
