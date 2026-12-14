import Link from 'next/link';
import { Mail, MessageCircle, MapPin, Instagram } from 'lucide-react';
import { siteConfig, DESTINATION_LINKS } from '@/lib/config';
import { fmt, getDict } from '@/lib/i18n/dict';
import { localizePath, type Lang } from '@/lib/i18n/core';
import { COLLECTIONS } from '@/lib/hotels/collections';
import NewsletterSignup from '@/components/email/NewsletterSignup';
import BrandMark from '@/components/brand/BrandMark';
import GoogleFavoritesButton from '@/components/layout/GoogleFavoritesButton';

const GUIDE_SLUGS = [
  'dharamshala-complete-travel-guide', 'places-to-visit-in-dharamshala', 'things-to-do-in-mcleod-ganj',
  'how-to-reach-dharamshala', 'best-time-to-visit-dharamshala', 'triund-trek-complete-guide',
  'dharamshala-in-winter-snowfall', 'palampur-travel-guide', 'himachal-itinerary-delhi-dharamshala-manali',
] as const;

// Server component: the root layout already knows the language, so no client JS is needed.
export default function Footer({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const href = (p: string) => localizePath(p, lang);
  const quick = [
    { label: t.nav.hotels, href: '/hotels' }, { label: t.nav.treks, href: '/treks' },
    { label: t.nav.paragliding, href: '/paragliding' }, { label: t.nav.taxi, href: '/taxi' },
    { label: t.nav.guides, href: '/blog' }, { label: t.nav.monasteries, href: '/monasteries-meditation' }, { label: t.nav.essentials, href: '/essentials' },
    { label: t.nav.faq, href: '/faq' },
    { label: t.nav.contact, href: '/contact' }, { label: t.footer.allDestinations, href: '/destinations' },
    { label: t.footer.aboutUs, href: '/about' },
  ];

  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="max-w-[2400px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <NewsletterSignup lang={lang} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link href={href('/')} className="flex items-center gap-2 mb-4"><BrandMark className="h-8 w-8 text-white" /><span className="text-lg font-heading font-bold text-white">Dharamshala Stay</span></Link>
            <p className="text-sm text-slate-400 mb-4">{t.footer.description}</p>
            <div className="space-y-2 text-sm">
              <a href={`https://wa.me/${siteConfig.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-orange-400"><MessageCircle className="h-4 w-4 text-orange-500" /> WhatsApp {siteConfig.whatsappDisplay}</a>
              <a href={`mailto:${siteConfig.email}`} className="flex items-center gap-2 hover:text-orange-400"><Mail className="h-4 w-4 text-orange-500" /> {siteConfig.email}</a>
              <p className="flex items-start gap-2"><MapPin className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />{t.footer.address}</p>
              <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-orange-400"><Instagram className="h-4 w-4 text-orange-500" /> @{siteConfig.instagramHandle}</a>
            </div>
            <div className="mt-5">
              <p className="text-xs text-slate-400 mb-2">{lang === 'hi' ? 'Google पर हमारी गाइड ज़्यादा देखें:' : 'See our guides more often on Google:'}</p>
              <GoogleFavoritesButton label={lang === 'hi' ? 'Google पर पसंदीदा में जोड़ें' : 'Add us to Google favorites'} />
            </div>
          </div>
          <div>
            <h2 className="text-white font-semibold mb-4">{t.footer.quickLinks}</h2>
            <ul className="space-y-2 text-sm">
              {quick.map((l) => <li key={l.href}><Link href={href(l.href)} className="hover:text-orange-400">{l.label}</Link></li>)}
              {lang === 'en' && <li><Link href="/facts" className="hover:text-orange-400">Facts & figures</Link></li>}
              {lang === 'en' && <li><Link href="/travel-updates" className="hover:text-orange-400">Travel updates</Link></li>}
              {lang === 'en' && <li><Link href="/stories" className="hover:text-orange-400">Traveller stories</Link></li>}
              {lang === 'en' && <li><Link href="/events" className="hover:text-orange-400">Event packages</Link></li>}
              {lang === 'en' && <li><Link href="/groups" className="hover:text-orange-400">Groups & offsites</Link></li>}
              {lang === 'en' && <li><Link href="/workation" className="hover:text-orange-400">Monthly stays</Link></li>}
              {lang === 'en' && <li><Link href="/new-year-parties" className="hover:text-orange-400">New Year party 2026</Link></li>}
              {lang === 'en' && <li><Link href="/play" className="hover:text-orange-400">Free tambola game</Link></li>}
              {lang === 'en' && <li><Link href="/travel-partners" className="hover:text-orange-400">Verified travel partners</Link></li>}
              {lang === 'en' && <li><Link href="/luggage-storage" className="hover:text-orange-400">Luggage storage</Link></li>}
              {lang === 'en' && <li><Link href="/medicine-delivery-dharamshala" className="hover:text-orange-400">Emergency medicine delivery</Link></li>}
              {lang === 'en' && <li><Link href="/local-guides/register" className="hover:text-orange-400">Become a local guide</Link></li>}
              <li><Link href="/partner/register" className="hover:text-orange-400">{t.nav.listProperty}</Link></li>
              <li><Link href="/for-hotels" className="hover:text-orange-400">{lang === 'hi' ? 'होटल मालिकों के लिए' : 'For hotel owners'}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-white font-semibold mb-4">{t.footer.whereToStay}</h2>
            <ul className="space-y-2 text-sm">
              {DESTINATION_LINKS.map((l) => (
                <li key={l.href}><Link href={href(l.href)} className="hover:text-orange-400">{fmt(t.footer.hotelsIn, { place: t.places[l.slug] })}</Link></li>
              ))}
              <li><Link href={href('/blog/dharamshala-vs-mcleod-ganj')} className="hover:text-orange-400">{t.footer.dharamshalaVsMcleod}</Link></li>
              {lang === 'en' && COLLECTIONS.map((c) => <li key={c.slug}><Link href={'/hotels/' + c.slug} className="hover:text-orange-400">{c.title}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2 className="text-white font-semibold mb-4">{t.footer.travelGuides}</h2>
            <ul className="space-y-2 text-sm">
              {GUIDE_SLUGS.map((s) => <li key={s}><Link href={href('/blog/' + s)} className="hover:text-orange-400">{t.footer.guides[s]}</Link></li>)}
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 mt-10 pt-8 pb-20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} {siteConfig.name}. {t.footer.rights}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/privacy" className="hover:text-slate-300">{t.footer.privacy}</Link>
            <Link href="/terms" className="hover:text-slate-300">{t.footer.terms}</Link>
            <Link href="/cancellation-policy" className="hover:text-slate-300">{t.footer.cancellation}</Link>
            <Link href="/disclaimer" className="hover:text-slate-300">{t.footer.disclaimer}</Link>
            <Link href="/photo-credits" className="hover:text-slate-300">{t.footer.photoCredits}</Link>
            <Link href="/sitemap-html" className="hover:text-slate-300">{t.footer.sitemap}</Link>
            {lang === 'en'
              ? <Link href="/hi" hrefLang="hi-IN" lang="hi" className="hover:text-slate-300">हिन्दी में पढ़ें</Link>
              : <Link href="/" hrefLang="en-IN" lang="en" className="hover:text-slate-300">Read in English</Link>}
          </div>
        </div>
      </div>
    </footer>
  );
}
