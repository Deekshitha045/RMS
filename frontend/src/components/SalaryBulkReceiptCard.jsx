import { useState, useEffect, useRef } from 'react';
import logo from '../Reciept_logo.jpeg';
import dayjs from 'dayjs';
import { numberToWords } from '../lib/utils';
import api, { getBaseUrl } from '../lib/api';

const money = (value) => Number(value || 0).toFixed(2);

export default function SalaryBulkReceiptCard({ record, generated = false, sealUrl = null, actions = null }) {
  const receiptNo = generated ? record.receipt_no : 'DRAFT-PREVIEW';
  const displayDate = dayjs(record.created_at || new Date()).format('DD/MM/YYYY');
  const total = money(record.net_salary);
  const amountInWords = record.amount_in_words || numberToWords(Number(record.net_salary || 0));

  return (
    <section className="relative space-y-6">
      {/* THE EXACT PDF TEMPLATE CODE */}
      <div style={{
        fontFamily: "'Times New Roman', Times, serif",
        margin: '0 auto',
        padding: '20px',
        color: '#000',
        background: '#fff',
        width: '100%',
        maxWidth: '800px',
        border: '2px solid #000',
        position: 'relative',
        minHeight: '650px',
        overflow: 'hidden',
        boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)'
      }}>
        {/* Watermark */}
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
        
        {/* Header */}
        <div style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '2px double #000',
          paddingBottom: '10px',
          marginBottom: '20px',
          zIndex: '1'
        }}>
          <div style={{
            position: 'absolute',
            left: '0',
            top: '0',
            width: '100px',
            height: '100px'
          }}>
            <img src={logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="Logo" />
          </div>
          <div style={{ textAlign: 'center', flex: '1' }}>
            <h1 style={{ fontSize: '26px', fontWeight: '900', margin: '0', textTransform: 'uppercase' }}>DCS INTERNATIONAL SCHOOL</h1>
            <p style={{ fontSize: '14px', fontStyle: 'italic', margin: '2px 0' }}>Managed by DCS Education Trust ®</p>
            <p style={{ fontSize: '13px', margin: '2px 0', fontWeight: '700' }}>Affiliated to CBSE, New Delhi. Affiliation No. : 888888</p>
            <p style={{ fontSize: '12px', margin: '2px 0' }}>Dummy Layout, Electronic City, Bengaluru - 560 100</p>
            <p style={{ fontSize: '12px', margin: '2px 0', fontWeight: '700' }}>(M) : 9876543210, 9876543211</p>
          </div>
        </div>

        <div style={{
          textAlign: 'center',
          fontSize: '20px',
          fontWeight: '900',
          textDecoration: 'underline',
          margin: '10px 0',
          textTransform: 'uppercase',
          position: 'relative',
          zIndex: '1'
        }}>
          SALARY RECEIPT
        </div>

        {/* Info Grid */}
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
            <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '8px', fontSize: '15px' }}>
              <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '110px' }}>Employee Name :</span> 
              <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', minWidth: '250px' }}>{record.employee_name}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '8px', fontSize: '15px' }}>
              <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '110px' }}>Employee ID :</span> 
              <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', minWidth: '250px' }}>{record.employee_id}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '8px', fontSize: '15px' }}>
              <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '110px' }}>Month :</span> 
              <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', minWidth: '100px' }}>{record.month}</span>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '8px', fontSize: '15px' }}>
              <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '50px' }}>No. :</span> 
              <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', color: 'red', fontFamily: 'monospace', minWidth: '120px' }}>{receiptNo}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '8px', fontSize: '15px' }}>
              <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '50px' }}>Date :</span> 
              <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', minWidth: '120px' }}>{displayDate}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '8px', fontSize: '15px' }}>
              <span style={{ fontWeight: '700', whiteSpace: 'nowrap', marginRight: '5px', flexShrink: '0', width: '50px' }}>Type :</span> 
              <span style={{ borderBottom: '1px dotted #000', paddingLeft: '5px', fontStyle: 'italic', fontWeight: '600', whiteSpace: 'nowrap', minWidth: '120px' }}>Salary</span>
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
              <th style={{ border: '1px solid #000', padding: '8px', fontSize: '13px', textTransform: 'uppercase', background: 'transparent', width: '10%' }}>Sl. No.</th>
              <th style={{ border: '1px solid #000', padding: '8px', fontSize: '13px', textTransform: 'uppercase', background: 'transparent', width: '60%', textAlign: 'left' }}>DESCRIPTION</th>
              <th style={{ border: '1px solid #000', padding: '8px', fontSize: '13px', textTransform: 'uppercase', background: 'transparent', width: '30%', textAlign: 'right' }}>AMOUNT (Rs.)</th>
            </tr>
          </thead>
          <tbody>
            {[
              { label: 'Basic Salary', value: money(record.basic_salary) },
              { label: 'Allowances', value: money(record.allowances) },
              { label: 'Deductions', value: `-${money(record.deductions)}` }
            ].map((row, i) => (
              <tr key={i}>
                <td style={{ borderBottom: '1px solid #000', borderRight: '1px solid #000', padding: '8px', fontSize: '14px', height: '35px', textAlign: 'center' }}>{i + 1}.</td>
                <td style={{ borderBottom: '1px solid #000', borderRight: '1px solid #000', padding: '8px', paddingLeft: '10px', fontSize: '14px', height: '35px' }}>{row.label}</td>
                <td style={{ borderBottom: '1px solid #000', padding: '8px', fontSize: '14px', height: '35px', textAlign: 'right', fontWeight: '700' }}>{row.value}</td>
              </tr>
            ))}
            <tr>
              <td colSpan="2" style={{ borderTop: '2px solid #000', borderRight: '1px solid #000', padding: '8px', paddingRight: '20px', textAlign: 'right', fontWeight: '900', fontSize: '16px' }}>TOTAL</td>
              <td style={{ borderTop: '2px solid #000', padding: '8px', textAlign: 'right', fontWeight: '900', fontSize: '16px' }}>Rs. {total}</td>
            </tr>
          </tbody>
        </table>

        <div style={{ marginTop: '15px', position: 'relative', zIndex: '1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div style={{ fontSize: '14px', fontWeight: '700', marginBottom: '5px' }}>
              Rupees in Words: <span style={{ borderBottom: '1px dotted #000', fontStyle: 'italic', padding: '0 10px' }}>{amountInWords}</span>
            </div>
            {/* Seal - bottom right */}
            <div style={{ textAlign: 'center', width: '120px' }}>
              {sealUrl && (
                <img src={sealUrl} alt="Seal" style={{ maxWidth: '65px', maxHeight: '65px', objectFit: 'contain', display: 'block', margin: '0 auto 4px auto', mixBlendMode: 'multiply' }} />
              )}
              <div style={{ borderTop: '1px solid #000', paddingTop: '4px', marginTop: sealUrl ? '0px' : '65px', fontSize: '11px', fontWeight: '700' }}>School Seal</div>
            </div>
          </div>
        </div>
      </div>

      {record.issues?.length ? (
        <div className="mx-auto max-w-[800px] rounded-3xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-700">
          <strong className="mb-2 block">Needs attention</strong>
          <ul className="space-y-1">
            {record.issues.map((issue) => <li key={issue}>{issue}</li>)}
          </ul>
        </div>
      ) : null}

      {actions ? (
        <div className="mx-auto flex max-w-[800px] flex-wrap gap-3 border-t border-slate-100 pt-4">
          {actions.primary ? (
            <button
              type="button"
              onClick={actions.primary.onClick}
              disabled={actions.primary.disabled}
              className={`inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold text-white transition ${actions.primary.disabled ? 'cursor-not-allowed bg-slate-400' : 'bg-slate-950 hover:bg-slate-800'}`}
            >
              {actions.primary.label}
            </button>
          ) : null}
          {actions.secondary ? (
            <button
              type="button"
              onClick={actions.secondary.onClick}
              disabled={actions.secondary.disabled}
              className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actions.secondary.label}
            </button>
          ) : null}
          {actions.tertiary ? (
            <button
              type="button"
              onClick={actions.tertiary.onClick}
              disabled={actions.tertiary.disabled}
              className="inline-flex items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60 shadow-sm"
            >
              {actions.tertiary.label}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

