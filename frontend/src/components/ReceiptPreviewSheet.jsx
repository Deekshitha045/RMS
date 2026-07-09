import { useState, useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Panel } from './ui';
import logo from '../Reciept_logo.jpeg';
import dayjs from 'dayjs';
import { numberToWords } from '../lib/utils';
import api, { getBaseUrl } from '../lib/api';

const money = (value) => Number(value || 0).toFixed(2);

export default function ReceiptPreviewSheet({ preview, actions, confirmed, error, type: forcedType }) {
  const data = confirmed || preview;
  const isSalary = forcedType === 'salary' || data?.type === 'salary' || !!data?.employee_name;
  const [sealUrl, setSealUrl] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const receiptRef = useRef(null);

  useEffect(() => {
    api.get('/settings').then(res => {
      const s = res.data.data;
      if (!s) return;
      
      const base = getBaseUrl();
      const t = new Date().getTime();
      
      const getUrl = (val) => {
        if (!val) return null;
        if (val.startsWith('data:')) return val;
        return `${base}${val}?t=${t}`;
      };

      // Try to get the specific seal, fallback to any available seal if the specific one is missing
      const salarySeal = getUrl(s.salary_seal);
      const feeSeal = getUrl(s.fee_seal);

      if (isSalary) {
        setSealUrl(salarySeal || feeSeal);
      } else {
        setSealUrl(feeSeal || salarySeal);
      }
    }).catch(err => {
      console.error('Failed to load receipt settings:', err);
    });
  }, [isSalary]);

  const handleDownload = async () => {
    if (!receiptRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 3,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${receiptNo}.pdf`);
    } catch (err) {
      console.error('Frontend PDF generation failed:', err);
      if (confirmed?.downloadUrl) window.open(confirmed.downloadUrl, '_blank');
    } finally {
      setDownloading(false);
    }
  };

  const totalVal = data?.amount || data?.net_salary || data?.netSalary || 0;
  const cleanTotal = Number(String(totalVal).replace(/[^0-9.-]+/g, ""));
  const amountInWords = data?.amount_in_words || numberToWords(cleanTotal);
  
  const feeRows = !isSalary ? [
    { label: 'School Maintenance Fee', value: data?.school_maintenance_fee },
    { label: 'Term Fee', value: data?.term_fee },
    { label: 'Tuition Fee', value: data?.tuition_fee },
    { label: 'Computer Fee', value: data?.computer_fee },
    { label: 'Library Fee', value: data?.library_fee },
    { label: 'Lab Fee', value: data?.lab_fee },
    { label: 'Smart Class Fee', value: data?.smart_class_fee },
    { label: 'Sports & Games Fee', value: data?.sports_games_fee },
    { label: 'Others', value: data?.others_fee || data?.others }
  ].map(row => ({
    ...row,
    value: (row.value === undefined || row.value === null || row.value === '' || Number(row.value) === 0) ? '-' : Number(row.value).toFixed(2)
  })) : [];

  const salaryRows = isSalary ? [
    { label: 'Basic Salary', value: money(data?.basic_salary) },
    { label: 'Allowances', value: money(data?.allowances) },
    { label: 'Deductions', value: `-${money(data?.deductions)}` }
  ] : [];

  const rows = isSalary ? salaryRows : feeRows;
  const total = money(data?.amount || data?.net_salary);
  const receiptNo = data?.receipt_no || data?.receiptNo || 'DRAFT-PREVIEW';
  const displayDate = dayjs(data?.date || data?.created_at).format('DD/MM/YYYY');

  const generatePdfBase64 = async () => {
    if (!receiptRef.current) return null;
    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 3,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      return pdf.output('datauristring').split(',')[1];
    } catch (err) {
      console.error('PDF generation failed:', err);
      return null;
    }
  };

  // Expose the capture function to the parent via the actions object
  if (actions && !actions.generatePdfBase64) {
    actions.generatePdfBase64 = generatePdfBase64;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-purple-700">{isSalary ? 'Salary module' : 'Fee module'}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{isSalary ? 'Salary receipt preview' : 'Fee receipt preview'}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            This preview uses the exact same template and styling as the final generated PDF.
          </p>
        </div>
        {confirmed ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 animate-pulse">
            Receipt generated successfully. Use the download button below to fetch the final PDF.
          </div>
        ) : null}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="overflow-x-auto pb-6" style={{
          fontFamily: "'Times New Roman', Times, serif",
          margin: '0',
          padding: '0',
          color: '#000',
          background: '#f1f5f9',
          display: 'flex',
          justifyContent: 'center'
        }}>
          <div 
            ref={receiptRef}
            style={{
              background: '#fff',
              width: '100%',
              maxWidth: '550px',
              border: '2px solid #000',
              padding: '15px',
              position: 'relative',
              minHeight: '600px',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)'
            }}>
            <img 
              src={logo} 
              style={{
                position: 'absolute',
                top: '55%',
                left: '50%',
                transform: 'translate(-50%, -50%) rotate(0deg)',
                width: '250px',
                opacity: '0.10',
                filter: 'brightness(1.1) contrast(1.1)',
                zIndex: '0',
                pointerEvents: 'none'
              }} 
              alt=""
            />
            <div style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderBottom: '2px double #000',
              paddingBottom: '12px',
              marginBottom: '25px',
              zIndex: '1',
              minHeight: '100px'
            }}>
              <div style={{
                position: 'absolute',
                left: '0',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '95px',
                height: '95px'
              }}>
                <img src={logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="Logo" />
              </div>
              <div style={{ textAlign: 'center', flex: '1', padding: '0 100px' }}>
                <h1 style={{ fontSize: '16px', fontWeight: '900', margin: '0', textTransform: 'uppercase' }}>DCS INTERNATIONAL SCHOOL</h1>
                <p style={{ fontSize: '11px', fontStyle: 'italic', margin: '2px 0' }}>Managed by DCS Education Trust ®</p>
                <p style={{ fontSize: '10px', margin: '2px 0', fontWeight: '700' }}>Affiliated to CBSE, New Delhi. Affiliation No. : 888888</p>
                <p style={{ fontSize: '9px', margin: '2px 0' }}>Dummy Layout, Electronic City, Bengaluru - 560 100</p>
                <p style={{ fontSize: '9px', margin: '2px 0', fontWeight: '700' }}>(M) : 9876543210, 9876543211</p>
              </div>
            </div>

            <div style={{
              textAlign: 'center',
              fontSize: '18px',
              fontWeight: '900',
              textDecoration: 'underline',
              margin: '0 auto 15px auto',
              textTransform: 'uppercase',
              position: 'relative',
              zIndex: '1',
              width: 'fit-content'
            }}>
              {isSalary ? 'SALARY RECEIPT' : 'RECEIPT'}
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'auto auto',
              justifyContent: 'start',
              gap: '40px',
              marginBottom: '15px',
              position: 'relative',
              zIndex: '1'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '5px', fontSize: '13px' }}>
                  <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '110px' }}>{isSalary ? 'Employee Name :' : "Student's Name :"}</span> 
                  <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', minWidth: '150px' }}>{isSalary ? data?.employee_name : data?.student_name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '5px', fontSize: '13px' }}>
                  <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '110px' }}>{isSalary ? 'Employee ID :' : "Parent's Name :"}</span> 
                  <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', minWidth: '150px' }}>{isSalary ? data?.employee_id : (data?.parent_name || '-')}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '5px', fontSize: '13px' }}>
                  <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '110px' }}>{isSalary ? 'Month :' : 'Class :'}</span> 
                  <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', minWidth: '100px' }}>{isSalary ? data?.month : (data?.class || data?.student_class)}</span>
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '5px', fontSize: '13px' }}>
                  <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '50px' }}>No. :</span> 
                  <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', color: 'red', fontFamily: 'monospace', minWidth: '100px' }}>{receiptNo}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '5px', fontSize: '13px' }}>
                  <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '50px' }}>Date :</span> 
                  <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', minWidth: '100px' }}>{displayDate}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '5px', fontSize: '13px' }}>
                  <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '50px' }}>{isSalary ? 'Type :' : 'Year :'}</span> 
                  <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', minWidth: '100px' }}>{isSalary ? 'Salary' : (data?.academic_year || '-')}</span>
                </div>
              </div>
            </div>

            <table style={{
              width: '100%',
              border: '1px solid #000',
              borderCollapse: 'collapse',
              position: 'relative',
              zIndex: '1',
              background: 'transparent'
            }}>
              <thead>
                <tr>
                  <th style={{ border: '1px solid #000', padding: '6px', fontSize: '11px', textTransform: 'uppercase', background: 'transparent', width: '10%' }}>Sl. No.</th>
                  <th style={{ border: '1px solid #000', padding: '6px', fontSize: '11px', textTransform: 'uppercase', background: 'transparent', width: '60%', textAlign: 'left' }}>DESCRIPTION</th>
                  <th style={{ border: '1px solid #000', padding: '6px', fontSize: '11px', textTransform: 'uppercase', background: 'transparent', width: '30%', textAlign: 'right' }}>AMOUNT (₹)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    <td style={{ borderBottom: '1px solid #000', borderRight: '1px solid #000', padding: '6px', fontSize: '12px', height: '25px', textAlign: 'center' }}>{i + 1}.</td>
                    <td style={{ borderBottom: '1px solid #000', borderRight: '1px solid #000', padding: '6px', paddingLeft: '10px', fontSize: '12px', height: '25px' }}>{row.label}</td>
                    <td style={{ borderBottom: '1px solid #000', padding: '6px', fontSize: '12px', height: '25px', textAlign: 'right', fontWeight: '700' }}>{row.value || '-'}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan="2" style={{ borderTop: '2px solid #000', borderRight: '1px solid #000', padding: '6px', paddingRight: '20px', textAlign: 'right', fontWeight: '900', fontSize: '14px' }}>TOTAL</td>
                  <td style={{ borderTop: '2px solid #000', padding: '6px', textAlign: 'right', fontWeight: '900', fontSize: '14px' }}>₹ {total}</td>
                </tr>
              </tbody>
            </table>

            <div style={{ marginTop: '15px', position: 'relative', zIndex: '1' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', minHeight: '80px' }}>
                <div style={{ fontSize: '12px', fontWeight: '700', marginBottom: '5px' }}>
                  Rupees in Words: <span style={{ borderBottom: '1px dotted #000', fontStyle: 'italic', padding: '0 8px' }}>{amountInWords}</span>
                </div>
                <div style={{ textAlign: 'center', width: '130px', position: 'relative' }}>
                  <div style={{ height: '75px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '5px' }}>
                    {sealUrl ? (
                      <img src={sealUrl} alt="Seal" style={{ maxWidth: '85px', maxHeight: '75px', objectFit: 'contain' }} />
                    ) : null}
                  </div>
                  <div style={{ borderTop: '1.5px solid #000', paddingTop: '6px', width: '100%', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}>
                    School Seal
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Panel className="space-y-5 h-fit">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Actions</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-950">Verify, edit, then confirm</h3>
          </div>
          <div className="space-y-3 text-sm leading-6 text-slate-600">
            <p>Use Edit if anything needs to change. Confirm &amp; Generate saves the receipt and creates the final PDF.</p>
          </div>
          <div className="space-y-3">
            <button
              type="button"
              onClick={actions.onConfirm}
              disabled={actions.loading || Boolean(confirmed)}
              className="inline-flex w-full items-center justify-center rounded-2xl bg-purple-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {actions.loading ? 'Generating...' : 'Confirm & Generate'}
            </button>
            <button
              type="button"
              onClick={actions.onEdit}
              className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Edit
            </button>
            {confirmed?.downloadUrl ? (
              <button
                type="button"
                onClick={actions.onDownload}
                className="inline-flex w-full items-center justify-center rounded-2xl border border-purple-200 bg-purple-50 px-4 py-3 text-sm font-semibold text-purple-800 transition hover:bg-purple-100"
              >
                Download PDF
              </button>
            ) : null}
          </div>
          {confirmed ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              Final receipt number: <span className="font-semibold text-slate-950">{receiptNo}</span>
            </div>
          ) : null}
          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 shadow-sm">
              {error}
            </div>
          ) : null}
        </Panel>
      </div>
    </div>
  );
}
