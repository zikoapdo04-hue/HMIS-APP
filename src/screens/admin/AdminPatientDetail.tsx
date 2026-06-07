import { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { medicalRecordService } from '../../services/medical-record.service';
import { formatDate } from '../../utils/timestamp.utils';
import type { Screen, PatientInfo } from '../../types';
import type { MedicalRecordDoc } from '../../firebase/types/models';

interface Props {
  setScreen: (s: Screen) => void;
  patient?:  PatientInfo | null;
  onBack?:   () => void;
}

export function AdminPatientDetail({ setScreen, patient, onBack }: Props) {
  const { lang } = useSettings();
  const patientName  = patient?.name  ?? (lang === 'ar' ? 'احمد محمد' : 'Ahmed Mohamed');
  const patientEmail = patient?.email ? patient.email : (lang === 'ar' ? 'لا يوجد بريد إلكتروني' : 'No email provided');
  const patientPhone = patient?.phone ?? '01234567890';
  const patientId    = patient?.id ? (patient.id.length > 8 ? patient.id.slice(0, 8).toUpperCase() : patient.id) : '—';

  const [records, setRecords] = useState<MedicalRecordDoc[]>([]);

  useEffect(() => {
    if (!patient?.id) return;
    const unsub = medicalRecordService.subscribeByPatient(patient.id, (data) => {
      setRecords(data);
    });
    return unsub;
  }, [patient?.id]);

  return (
    <div className="admin-dash-screen" style={{ overflowY: 'auto' }}>

      {/* Header */}
      <div className="admin-detail-header" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <button className="admin-detail-back" onClick={() => onBack ? onBack() : setScreen('admin-patients')}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: lang === 'en' ? 'rotate(180deg)' : 'none' }}>
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        <span className="admin-detail-title">{lang === 'ar' ? 'بيانات المريض' : 'Patient Details'}</span>
        <button className="admin-detail-print" onClick={() => window.print()}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 6 2 18 2 18 9"></polyline>
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
            <rect x="6" y="14" width="12" height="8"></rect>
          </svg>
        </button>
      </div>

      <div className="admin-detail-body">

        {/* Profile */}
        <div className="admin-detail-profile">
          <span className="admin-detail-name">{patientName}</span>
          <img
            src={patient?.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(patientName)}&background=0D9BAB&color=fff&size=150`}
            alt={patientName}
            className="admin-detail-avatar"
            style={{ objectFit: 'cover' }}
          />
        </div>

        {/* Contact Info */}
        <div className="admin-detail-section" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <h2 className="admin-detail-section-title">{lang === 'ar' ? 'معلومات التواصل' : 'Contact Information'}</h2>
          <div className="admin-detail-card">
            <div className="admin-detail-row">
              <span className="admin-detail-value" dir="ltr">{patientEmail}</span>
              <span className="admin-detail-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                </svg>
              </span>
            </div>
            <div className="admin-detail-row">
              <span className="admin-detail-value" dir="ltr">{patientPhone}</span>
              <span className="admin-detail-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                </svg>
              </span>
            </div>
            <div className="admin-detail-row">
              <span className="admin-detail-value" dir="ltr">{patientId}</span>
              <span className="admin-detail-icon" style={{ fontFamily: 'Inter', fontWeight: 800, fontSize: 14, color: 'var(--text-muted)' }}>#ID</span>
            </div>
          </div>
        </div>



        {/* Medical History */}
        <div className="admin-detail-section" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <h2 className="admin-detail-section-title">{lang === 'ar' ? 'التاريخ المرضي' : 'Medical History'}</h2>

          {records.length === 0 && (
            <p style={{ fontFamily: 'Cairo', color: '#718096', textAlign: 'center', padding: '20px' }}>
              {lang === 'ar' ? 'لا يوجد تاريخ مرضي بعد' : 'No medical history yet'}
            </p>
          )}

          {records.map(rx => (
            <div key={rx.id} className="admin-detail-card" style={{ padding: '24px', position: 'relative', marginBottom: '12px' }}>
              <button className="admin-history-print" onClick={() => window.print()}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9"></polyline>
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                  <rect x="6" y="14" width="12" height="8"></rect>
                </svg>
              </button>

              <div className="admin-history-header">{lang === 'ar' ? `تم الكشف يوم ${formatDate(rx.date)}` : `Examined on ${formatDate(rx.date)}`}</div>

              <div className="admin-history-doctor">
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(rx.doctorName)}&background=random&size=80`}
                  alt={rx.doctorName}
                  className="admin-history-doc-avatar"
                />
                <div className="admin-history-doc-info">
                  <span className="admin-history-doc-name">{rx.doctorName}</span>
                </div>
              </div>

              <div className="admin-history-details">
                {rx.diagnosis && <p>{lang === 'ar' ? 'حالة الحالة' : 'Diagnosis'} : {rx.diagnosis}</p>}
                {rx.medications?.length > 0 && <p>{lang === 'ar' ? 'الادوية المطلوبة' : 'Medications'} : {rx.medications.join(' — ')}</p>}
                {rx.tests?.length > 0     && <p style={{ marginTop: 8 }}>{lang === 'ar' ? 'التحاليل والاشعات' : 'Tests & Scans'} : {rx.tests.join(' — ')}</p>}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
