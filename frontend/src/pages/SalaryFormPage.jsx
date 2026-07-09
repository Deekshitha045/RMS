import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button, Input, Panel, SectionTitle, Textarea } from '../components/ui';
import api from '../lib/api';
import {
  buildDefaultSalaryForm,
  clearSalaryDraft,
  loadSalaryDraft,
  normalizeSalaryForm,
  saveSalaryDraft,
  saveSalaryPreview
} from '../lib/receiptDraft';

const defaultForm = buildDefaultSalaryForm();

export default function SalaryFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [hasInitialized, setHasInitialized] = useState(false);
  const isEdit = Boolean(id);

  const netSalary = useMemo(() => {
    const base = Number(form.basic_salary || 0);
    const allowances = Number(form.allowances || 0);
    const deductions = Number(form.deductions || 0);
    return base + allowances - deductions;
  }, [form.basic_salary, form.allowances, form.deductions]);

  useEffect(() => {
    if (!id) {
      setHasInitialized(true);
      return;
    }
    api.get(`/salary/${id}`).then((response) => {
      setForm(normalizeSalaryForm(response.data.data));
      setHasInitialized(true);
    });
  }, [id]);

  useEffect(() => {
    if (isEdit) return;
    const draft = location.state || loadSalaryDraft();
    if (draft) {
      setForm((current) => ({ ...current, ...normalizeSalaryForm(draft) }));
    }
  }, [isEdit, location.state]);

  const saveChanges = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...form, net_salary: netSalary };
      if (isEdit) {
        await api.put(`/salary/${id}`, payload);
      } else {
        await api.post('/salary/manual', payload);
      }
      clearSalaryDraft();
      navigate('/salary/list');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save salary receipt');
    } finally {
      setLoading(false);
    }
  };

  const previewReceipt = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/salary/manual/preview', { ...form, net_salary: netSalary });
      const preview = response.data.data;
      saveSalaryDraft(form);
      saveSalaryPreview(preview);
      navigate('/salary-preview', { state: { preview } });
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to preview salary receipt');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm(defaultForm);
    setFieldErrors({});
  };

  const updateForm = (key, value) => {
    let err = '';
    if (key === 'employee_name') {
      if (value && !/^[A-Za-z\s\.]+$/.test(value)) {
        err = 'Numbers or special characters not allowed; use alphabets only';
      }
    } else if (['basic_salary', 'allowances', 'deductions'].includes(key)) {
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
        eyebrow="Salary module"
        title={isEdit ? 'Edit salary receipt' : 'Preview salary receipt'}
        description={isEdit ? 'Update the details for the salary receipt.' : 'Create a salary receipt, inspect the final layout first, then confirm to save and generate the PDF.'}
      />

      <Panel>
        <form className="grid gap-5 xl:grid-cols-2" onSubmit={isEdit ? saveChanges : previewReceipt}>
          <Input label="Employee Name" value={form.employee_name} error={fieldErrors.employee_name} onChange={(event) => updateForm('employee_name', event.target.value)} pattern="^[A-Za-z\s\.]+$" title="Only letters and spaces are allowed" required />
          <Input label="Employee ID" value={form.employee_id} error={fieldErrors.employee_id} onChange={(event) => updateForm('employee_id', event.target.value)} required />
          <Input label="Basic Salary" type="number" min="0" value={form.basic_salary} error={fieldErrors.basic_salary} onChange={(event) => updateForm('basic_salary', event.target.value)} required />
          <Input label="Allowances" type="number" min="0" value={form.allowances} error={fieldErrors.allowances} onChange={(event) => updateForm('allowances', event.target.value)} />
          <Input label="Deductions" type="number" min="0" value={form.deductions} error={fieldErrors.deductions} onChange={(event) => updateForm('deductions', event.target.value)} />
          <Input label="Month" value={form.month} error={fieldErrors.month} onChange={(event) => updateForm('month', event.target.value)} required />
          <Textarea className="xl:col-span-2" label="Remarks" value={form.remarks} onChange={(event) => updateForm('remarks', event.target.value)} />
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-700 xl:col-span-2">
            Net salary preview: <strong className="text-slate-950">₹ {new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(netSalary)}</strong>
          </div>
          {error ? <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 xl:col-span-2">{error}</div> : null}
          <div className="flex gap-3 xl:col-span-2">
            <Button type="submit" disabled={loading}>
              {loading ? (isEdit ? 'Saving...' : 'Generating preview...') : (isEdit ? 'Save Changes' : 'Preview receipt')}
            </Button>
            {!isEdit && <Button type="button" variant="secondary" onClick={resetForm}>Reset form</Button>}
            <Button type="button" variant="secondary" onClick={() => {
              clearSalaryDraft();
              navigate('/salary/list');
            }}>Back to list</Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}