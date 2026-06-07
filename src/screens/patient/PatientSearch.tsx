import { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { useSpecialtyContext } from '../../context/SpecialtyContext';
import { userService } from '../../services/user.service';
import { COLORS, GRADIENTS, SHADOWS, RADIUS, FONT } from '../../core/theme';
import type { UserModel } from '../../models/user.model';
import type { Screen } from '../../types';
import type { DoctorInfo } from './DoctorDetail';

interface Props { setScreen: (s: Screen) => void; onSelectDoctor?: (d: DoctorInfo) => void }

const NAV_ITEMS = [
  { key: 'patient-profile', label: 'حسابي',    labelEn: 'Profile', icon: (c: string) => <svg width="22" height="22" viewBox="0 0 24 24" fill={c}><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg> },
  { key: 'patient-appointments', label: 'المواعيد', labelEn: 'Appts', icon: (c: string) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  { key: 'search',            label: 'بحث',      labelEn: 'Search', active: true, icon: (c: string) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> },
  { key: 'patient-home',     label: 'الرئيسية', labelEn: 'Home', icon: (c: string) => <svg width="22" height="22" viewBox="0 0 24 24" fill={c}><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg> },
] as const

export function PatientSearch({ setScreen, onSelectDoctor }: Props) {
  const [query, setQuery]       = useState('');
  const [allDoctors, setAll]    = useState<UserModel[]>([]);
  const [loading, setLoading]   = useState(true);
  const { lang } = useSettings();
  const { getSpecialtyName } = useSpecialtyContext();

  useEffect(() => {
    userService.getApprovedDoctors().then(docs => { setAll(docs); setLoading(false); });
  }, []);

  const results = query.trim().length > 0
    ? allDoctors.filter(d => {
        const specName = getSpecialtyName(d.specialty);
        return d.name.toLowerCase().includes(query.toLowerCase()) || specName.toLowerCase().includes(query.toLowerCase());
      })
    : allDoctors;

  const handleSelect = (d: UserModel) => {
    onSelectDoctor?.({
      uid: d.id,
      name: d.name,
      specialty: getSpecialtyName(d.specialty),
      rating: d.rating ?? 0,
      phone: d.phone,
      address: d.hospitalAddress ?? '',
      avatar: d.imageUrl ?? undefined,
      workDays: d.workDays,
      workHoursStart: d.workHoursStart,
      workHoursEnd: d.workHoursEnd
    });
    setScreen('doctor-detail');
  };

  return (
    <div style={{ background: COLORS.bg, height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* Header */}
      <header style={{ background: GRADIENTS.heroBg, padding: '20px 20px 24px', flexShrink: 0, boxShadow: SHADOWS.header, borderRadius: `0 0 ${RADIUS.xxl} ${RADIUS.xxl}` }}>
        <p style={{ fontFamily: FONT.cairo, fontSize: 13, color: 'rgba(255,255,255,0.75)', margin: '0 0 4px', textAlign: lang === 'ar' ? 'right' : 'left' }}>{lang === 'ar' ? 'اعثر على طبيبك' : 'Find Your Doctor'}</p>
        <h2 style={{ fontFamily: FONT.cairo, fontSize: 24, fontWeight: 800, color: 'white', margin: '0 0 16px', textAlign: lang === 'ar' ? 'right' : 'left' }}>{lang === 'ar' ? 'ابحث عن طبيب' : 'Search for a Doctor'}</h2>
        {/* Search box */}
        <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.18)', borderRadius: RADIUS.lg, padding: '4px 8px 4px 4px', border: '1.5px solid rgba(255,255,255,0.28)', backdropFilter: 'blur(8px)' }} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <input
            type="text"
            placeholder={lang === 'ar' ? 'اسم الطبيب أو التخصص...' : 'Doctor name or specialty...'}
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="search-input-white"
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontFamily: FONT.cairo, fontSize: 15, color: 'white', padding: '10px 12px' }}
          />
          <div style={{ width: 40, height: 40, borderRadius: RADIUS.sm, background: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
        </div>
      </header>

      {/* Results */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 8px' }}>
        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 60 }}>
            <div style={{ width: 40, height: 40, border: `3px solid ${COLORS.primaryLight}`, borderTopColor: COLORS.primary, borderRadius: RADIUS.full, animation: 'spin 0.8s linear infinite' }} />
            <p style={{ fontFamily: FONT.cairo, color: COLORS.textMuted, marginTop: 16 }}>{lang === 'ar' ? 'جاري البحث...' : 'Searching...'}</p>
          </div>
        )}

        {!loading && results.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: 12 }}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke={COLORS.textMuted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <p style={{ fontFamily: FONT.cairo, color: COLORS.textMuted, fontSize: 16, fontWeight: 600 }}>{lang === 'ar' ? 'لا توجد نتائج' : 'No results found'}</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            <p style={{ fontFamily: FONT.cairo, fontSize: 13, color: COLORS.textMuted, margin: '0 4px 4px' }}>{results.length} {lang === 'ar' ? 'طبيب متاح' : 'Available Doctors'}</p>
            {results.map(dr => (
              <button
                key={dr.id}
                onClick={() => handleSelect(dr)}
                style={{
                  background: COLORS.card, border: `1.5px solid ${COLORS.cardBorder}`,
                  borderRadius: RADIUS.xl, padding: '14px 16px',
                  display: 'flex', alignItems: 'center', gap: 14,
                  cursor: 'pointer', boxShadow: SHADOWS.card,
                  transition: 'transform 0.18s, box-shadow 0.18s', width: '100%', textAlign: lang === 'ar' ? 'right' : 'left',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = SHADOWS.cardHov; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = SHADOWS.card; }}
              >
                <img
                  src={dr.imageUrl ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(dr.name)}&background=0D9BAB&color=fff&size=100`}
                  alt={dr.name}
                  style={{ width: 60, height: 60, borderRadius: RADIUS.full, objectFit: 'cover', flexShrink: 0, border: `2px solid ${COLORS.primaryLight}` }}
                />
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: FONT.cairo, fontSize: 17, fontWeight: 800, color: COLORS.textPrimary, margin: '0 0 3px' }}>{lang === 'ar' ? `د. ${dr.name}` : `Dr. ${dr.name}`}</p>
                  <p style={{ fontFamily: FONT.cairo, fontSize: 13, fontWeight: 600, color: COLORS.primary, margin: '0 0 6px' }}>{getSpecialtyName(dr.specialty)}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {/* Rating */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill={COLORS.star}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                      <span style={{ fontFamily: FONT.inter, fontSize: 13, fontWeight: 700, color: COLORS.textSec }}>{dr.rating ?? '—'}</span>
                    </div>
                    {/* Phone */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill={COLORS.textMuted}><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
                      <span style={{ fontFamily: FONT.inter, fontSize: 12, color: COLORS.textMuted }} dir="ltr">{dr.phone}</span>
                    </div>
                  </div>
                </div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={COLORS.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: lang === 'en' ? 'rotate(180deg)' : 'none' }}><polyline points="15 18 9 12 15 6"/></svg>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '12px 8px 16px', background: COLORS.navBg, borderTop: `1.5px solid ${COLORS.navBorder}`, boxShadow: SHADOWS.nav, flexShrink: 0 }}>
        {NAV_ITEMS.map(item => {
          const active = item.key === 'search';
          const color  = active ? COLORS.primary : COLORS.navInactive;
          return (
            <button key={item.key} onClick={() => !active && setScreen(item.key as Screen)} style={{ background: 'none', border: 'none', cursor: active ? 'default' : 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 44, height: 44, borderRadius: RADIUS.sm, background: active ? COLORS.primaryLight : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {item.icon(color)}
              </div>
              <span style={{ fontFamily: FONT.cairo, fontSize: 11, fontWeight: active ? 700 : 600, color }}>{lang === 'ar' ? item.label : item.labelEn}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
