import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../lib/cart';
import { api, ApiError } from '../lib/api';
import { money } from '../lib/format';
import { usePageMeta } from '../lib/seo';
import { serviceMedia } from '../lib/media';
import { useToast } from '../components/Toast';
import { Field } from '../components/UI';

export function Cart() {
  usePageMeta('Your quotation basket, Reagansoft Innovation', 'Review the services you are interested in and request an itemised quotation.');
  const { items, removeService, setQuantity, clear } = useCart();
  const { push } = useToast();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', company: '', message: '', company_website: '' });
  const indicative = items.reduce((sum, item) => sum + (item.pricing_type === 'contact_for_quote' ? 0 : item.price_min * item.quantity), 0);
  const hasQuoteOnly = items.some((item) => item.pricing_type === 'contact_for_quote');

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!items.length) return;
    setSending(true); setError('');
    try {
      await api('public/quote', { method: 'POST', body: {
        ...form,
        items: items.map((item) => ({ service_id: item.id, quantity: item.quantity })),
      } });
      setSent(true); clear(); push('success', 'Your quotation request has been received.');
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'We could not submit your request. Please try again.';
      setError(message); push('error', message);
    } finally { setSending(false); }
  }

  return (
    <>
      <section className="bg-navy-950 py-14 text-white sm:py-16">
        <div className="container-x">
          <span className="eyebrow text-brand-300">Service selection</span>
          <h1 className="h1 mt-3">Your quotation basket.</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/65">Review the services you are considering. We will confirm the scope, availability and final price with you before any work begins.</p>
        </div>
      </section>
      <section className="py-12 sm:py-16">
        <div className="container-x grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            {sent ? (
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h2 className="mt-4 font-display text-2xl font-semibold text-navy-900">Request received.</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">Thank you. Our team will review your selected services and contact you to confirm the requirements and prepare a clear quotation.</p>
                <Link to="/services" className="btn-primary mt-6">Explore more services <ArrowRight className="h-4 w-4" /></Link>
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-brand-200 bg-brand-50/40 px-6 py-14 text-center">
                <ShoppingBag className="mx-auto h-10 w-10 text-brand-500" />
                <h2 className="mt-4 font-display text-xl font-semibold text-navy-900">Your basket is empty.</h2>
                <p className="mt-2 text-sm text-ink-muted">Add services you would like us to scope and quote.</p>
                <Link to="/services" className="btn-primary mt-6">Browse services <ArrowRight className="h-4 w-4" /></Link>
              </div>
            ) : items.map((item) => (
              <article key={item.id} className="flex flex-col gap-4 rounded-2xl border border-brand-100 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:p-5">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-brand-100 bg-brand-50">
                  <img src={serviceMedia(item.slug, item.icon)} alt={`${item.name} service`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/services/${item.slug}`} className="font-display text-base font-semibold text-navy-900 hover:text-brand-700">{item.name}</Link>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">{item.description}</p>
                  <p className="mt-2 text-xs font-semibold text-brand-700">{item.price_short}</p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="inline-flex items-center rounded-xl border border-brand-100 bg-brand-50/50 p-1" aria-label={`Quantity for ${item.name}`}>
                    <button type="button" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white" onClick={() => setQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-7 text-center text-sm font-semibold tabular-nums">{item.quantity}</span>
                    <button type="button" className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white" onClick={() => setQuantity(item.id, item.quantity + 1)} aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <button type="button" onClick={() => removeService(item.id)} className="grid h-9 w-9 place-items-center rounded-xl text-ink-faint transition hover:bg-rose-50 hover:text-rose-600" aria-label={`Remove ${item.name}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </article>
            ))}
          </div>

          <aside className="h-fit rounded-3xl border border-brand-100 bg-white p-5 shadow-soft sm:p-6">
            <h2 className="font-display text-lg font-semibold text-navy-900">Quotation summary</h2>
            <div className="mt-5 space-y-3 border-b border-brand-100 pb-5 text-sm">
              <div className="flex justify-between text-ink-muted"><span>Selected services</span><span className="font-semibold text-navy-900">{items.length}</span></div>
              <div className="flex justify-between text-ink-muted"><span>Items</span><span className="font-semibold text-navy-900">{items.reduce((sum, item) => sum + item.quantity, 0)}</span></div>
              <div className="flex justify-between gap-4"><span className="text-ink-muted">Starting-price subtotal</span><span className="text-right font-semibold text-navy-900">{indicative > 0 ? money(indicative, 'UGX') : 'To be scoped'}</span></div>
              <div className="flex justify-between gap-4 border-t border-brand-50 pt-3"><span className="font-semibold text-navy-900">Estimated starting total</span><span className="text-right font-display text-lg font-semibold text-brand-700">{indicative > 0 ? money(indicative, 'UGX') : 'To be scoped'}</span></div>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">{hasQuoteOnly ? 'At least one selected service requires a tailored quotation. ' : ''}Displayed starting prices and ranges are indicative only. Final scope, quantities and fees are confirmed in writing. No payment is taken here.</p>
            {items.length > 0 && !sent && (
              <form onSubmit={submit} className="mt-6 space-y-3">
                <h3 className="font-display text-sm font-semibold text-navy-900">Your details</h3>
                <Field label="Full name *"><input className="input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required autoComplete="name" /></Field>
                <Field label="Email address *"><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" /></Field>
                <Field label="Phone number *"><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required autoComplete="tel" /></Field>
                <Field label="Organisation"><input className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} autoComplete="organization" /></Field>
                <Field label="Project notes"><textarea className="input min-h-24" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us briefly what you need..." /></Field>
                <input className="hidden" tabIndex={-1} autoComplete="off" value={form.company_website} onChange={(e) => setForm({ ...form, company_website: e.target.value })} aria-hidden="true" />
                {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}
                <button type="submit" disabled={sending} className="btn-primary w-full">{sending ? 'Sending request…' : 'Request my quotation'} <ArrowRight className="h-4 w-4" /></button>
                <p className="flex items-center justify-center gap-1.5 text-[10px] text-ink-faint"><ShieldCheck className="h-3.5 w-3.5" /> Your details are sent securely to our team.</p>
              </form>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
