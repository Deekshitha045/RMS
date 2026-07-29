import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../lib/api';
import { Button, Input, Panel, SectionTitle, Select, Textarea } from '../components/ui';
import {
  buildDefaultFeeForm,
  clearFeeDraft,
  loadFeeDraft,
  normalizeFeeForm,
  saveFeeDraft,
  saveFeePreview
} from '../lib/receiptDraft';

const defaultForm = buildDefaultFeeForm();

export default function FeeFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [hasInitialized, setHasInitialized] = useState(false);
  const isEdit = Boolean(id);

  useEffect(() => {
    if (!id) {
      setHasInitialized(true);
      return;
    }
    api.get(`/fees/${id}`).then((response) => {
      setForm(normalizeFeeForm(response.data.data));
      setHasInitialized(true);
    });
  }, [id]);

  useEffect(() => {
    if (isEdit) return;
    const searchParams = new URLSearchParams(location.search);
    const qStudentId = searchParams.get('studentId');
    const qName = searchParams.get('name');
    const qClass = searchParams.get('class');

    const draft = location.state || loadFeeDraft();
    if (draft) {
      setForm((current) => ({ ...current, ...normalizeFeeForm(draft) }));
    } else if (qStudentId || qName || qClass) {
      setForm((current) => ({
        ...current,
        student_id: qStudentId || current.student_id,
        student_name: qName || current.student_name,
        class: qClass || current.class
      }));
    }
  }, [isEdit, location.state, location.search]);

  // Auto-calculate total amount and words (Strict Sync)
  useEffect(() => {
    if (!hasInitialized) return;

    const total = [
      form.school_maintenance_fee,
      form.term_fee,
      form.tuition_fee,
      form.computer_fee,
      form.library_fee,
      form.lab_fee,
      form.smart_class_fee,
      form.sports_games_fee,
      form.others_fee
    ].reduce((acc, curr) => acc + Number(curr || 0), 0);
    
    // Strict sync: amount must always equal the sum of categories
    const needsAmountUpdate = total !== Number(form.amount);
    const needsWordsUpdate = !form.amount_in_words || form.amount_in_words === 'Zero Only' || needsAmountUpdate;

    if (needsAmountUpdate || needsWordsUpdate) {
      setForm(prev => ({
        ...prev,
        amount: total,
        amount_in_words: numberToWords(total) + ' Only'
      }));
    }
  }, [
    hasInitialized,
    form.school_maintenance_fee,
    form.term_fee,
    form.tuition_fee,
    form.computer_fee,
    form.library_fee,
    form.lab_fee,
    form.smart_class_fee,
    form.sports_games_fee,
    form.others_fee
  ]);

  const saveChanges = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/fees/${id}`, form);
      } else {
        await api.post('/fees', form);
      }
      clearFeeDraft();
      navigate('/fees/list');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save fee receipt');
    } finally {
      setLoading(false);
    }
  };

  const previewReceipt = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/fees/preview', form);
      const preview = response.data.data;
      saveFeeDraft(form);
      saveFeePreview(preview);
      navigate('/fee-preview', { state: { preview } });
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to preview fee receipt');
    } finally {
      setLoading(false);
    }
  };

  const updateForm = (key, value) => {
    let err = '';
    if (['student_name', 'parent_name'].includes(key)) {
      if (value && !/^[A-Za-z\s\.]+$/.test(value)) {
        err = 'Numbers or special characters not allowed; use alphabets only';
      }
    } else if (['school_maintenance_fee', 'term_fee', 'tuition_fee', 'computer_fee', 'library_fee', 'lab_fee', 'smart_class_fee', 'sports_games_fee', 'others_fee'].includes(key)) {
      if (value && Number(value) < 0) {
        err = 'Amount cannot be negative';
      }
    }

    setFieldErrors(prev => ({ ...prev, [key]: err }));
    setForm(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow="Fee module"
        title={isEdit ? 'Edit fee receipt' : 'Capture fee payment'}
        description="Fill in the student details and fee breakdown as per the physical receipt structure."
      />

      <form onSubmit={isEdit ? saveChanges : previewReceipt} className="space-y-8">
        <Panel className="relative">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <div className="h-5 w-1 bg-purple-600 rounded-full" />
            Basic Information
          </h3>
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <Input label="Student Name" value={form.student_name} error={fieldErrors.student_name} onChange={(e) => updateForm('student_name', e.target.value)} pattern="^[A-Za-z\s\.]+$" title="Only letters and spaces are allowed" required />
            <Input label="Parent's Name" value={form.parent_name} error={fieldErrors.parent_name} onChange={(e) => updateForm('parent_name', e.target.value)} pattern="^[A-Za-z\s\.]+$" title="Only letters and spaces are allowed" required />
            <Input label="Class" value={form.class} error={fieldErrors.class} onChange={(e) => updateForm('class', e.target.value)} required />
            <Input label="Academic Year" value={form.academic_year} error={fieldErrors.academic_year} onChange={(e) => updateForm('academic_year', e.target.value)} placeholder="e.g. 2026-27" required />
            <Input label="Date" type="date" value={form.date} error={fieldErrors.date} onChange={(e) => updateForm('date', e.target.value)} required />
            <Select label="Payment Mode" value={form.payment_mode} error={fieldErrors.payment_mode} onChange={(e) => updateForm('payment_mode', e.target.value)}>
              <option>Cash</option>
              <option>UPI</option>
              <option>Bank</option>
              <option>Card</option>
              <option>Cheque</option>
            </Select>
          </div>
        </Panel>

        <Panel className="relative border-purple-100 bg-purple-50/10">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <div className="h-5 w-1 bg-purple-600 rounded-full" />
            Fee Breakdown
          </h3>
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <Input label="1. School Maintenance Fee" type="number" min="0" value={form.school_maintenance_fee} error={fieldErrors.school_maintenance_fee} onChange={(e) => updateForm('school_maintenance_fee', e.target.value)} />
            <Input label="2. Term Fee" type="number" min="0" value={form.term_fee} error={fieldErrors.term_fee} onChange={(e) => updateForm('term_fee', e.target.value)} />
            <Input label="3. Tuition Fee" type="number" min="0" value={form.tuition_fee} error={fieldErrors.tuition_fee} onChange={(e) => updateForm('tuition_fee', e.target.value)} />
            <Input label="4. Computer Fee" type="number" min="0" value={form.computer_fee} error={fieldErrors.computer_fee} onChange={(e) => updateForm('computer_fee', e.target.value)} />
            <Input label="5. Library Fee" type="number" min="0" value={form.library_fee} error={fieldErrors.library_fee} onChange={(e) => updateForm('library_fee', e.target.value)} />
            <Input label="6. Lab Fee" type="number" min="0" value={form.lab_fee} error={fieldErrors.lab_fee} onChange={(e) => updateForm('lab_fee', e.target.value)} />
            <Input label="7. Smart Class Fee" type="number" min="0" value={form.smart_class_fee} error={fieldErrors.smart_class_fee} onChange={(e) => updateForm('smart_class_fee', e.target.value)} />
            <Input label="8. Sports & Games Fee" type="number" min="0" value={form.sports_games_fee} error={fieldErrors.sports_games_fee} onChange={(e) => updateForm('sports_games_fee', e.target.value)} />
            <Input label="9. Others" type="number" min="0" value={form.others_fee} error={fieldErrors.others_fee} onChange={(e) => updateForm('others_fee', e.target.value)} />
          </div>
        </Panel>

        <Panel className="relative border-amber-100 bg-amber-50/10">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <div className="h-5 w-1 bg-amber-500 rounded-full" />
            Final Calculation
          </h3>
          <div className="grid gap-5 lg:grid-cols-2">
            <Input label="Total Amount (Auto)" type="number" value={form.amount} readOnly className="bg-slate-50 font-bold text-lg" />
            <Input label="Amount in Words (Auto)" value={form.amount_in_words} onChange={(e) => updateForm('amount_in_words', e.target.value)} placeholder="Auto-calculated" required />
            <Textarea className="lg:col-span-2" label="Internal Remarks" value={form.remarks} onChange={(e) => updateForm('remarks', e.target.value)} />
          </div>
        </Panel>

        {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-4 text-sm font-bold text-rose-700 shadow-sm">{error}</div>}

        <div className="flex flex-wrap gap-4 pt-4">
          <Button type="submit" className="h-14 px-10" disabled={loading}>
            {loading ? (isEdit ? 'Saving...' : 'Processing...') : (isEdit ? 'Save Changes' : 'Preview & Generate')}
          </Button>
          <Button type="button" variant="secondary" className="h-14 px-10" onClick={() => navigate('/fees/list')}>Cancel</Button>
          {!isEdit && <Button type="button" variant="soft" className="h-14 px-10" onClick={() => setForm(defaultForm)}>Reset Form</Button>}
        </div>
      </form>
    </div>
  );
}

function numberToWords(num) {
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  let str = '';
  str += (Number(n[1]) !== 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
  str += (Number(n[2]) !== 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
  str += (Number(n[3]) !== 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
  str += (Number(n[4]) !== 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
  str += (Number(n[5]) !== 0) ? ((str !== '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
  return str.trim() || 'Zero';
}