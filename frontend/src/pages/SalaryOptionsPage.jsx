import { ActionCard, SectionTitle } from '../components/ui';
import { Upload, PlusCircle, Search } from 'lucide-react';

export default function SalaryOptionsPage() {
  return (
    <div className="space-y-12">
      <SectionTitle
        eyebrow="Accounts Department"
        title="Salary Generation"
        description="Select your preferred method to generate staff salary receipts."
      />

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <ActionCard
          to="/salary/upload"
          title="Bulk Upload (Excel)"
          description="Generate multiple receipts from an Excel workbook."
          icon={Upload}
        />
        <ActionCard
          to="/salary-form"
          title="Create Salary Receipt"
          description="Enter details manually for a single salary receipt."
          icon={PlusCircle}
        />
        <ActionCard
          to="/salary/list"
          title="View Salary Dashboard"
          description="Browse and download staff payroll history."
          icon={Search}
        />
      </div>
    </div>
  );
}
