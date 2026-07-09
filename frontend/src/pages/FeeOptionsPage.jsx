import { ActionCard, SectionTitle } from '../components/ui';
import { PlusCircle, Search } from 'lucide-react';

export default function FeeOptionsPage() {
  return (
    <div className="space-y-12">
      <SectionTitle
        eyebrow="Accounts Department"
        title="Fee Management"
        description="Generate and manage student fee receipts and financial records."
      />

      <div className="grid gap-8 md:grid-cols-2 max-w-3xl mx-auto w-full">
        <ActionCard
          to="/fee-form"
          title="Create Fee Receipt"
          description="Generate a new digital receipt for student fees."
          icon={PlusCircle}
        />
        <ActionCard 
          to="/fees/list"
          title="View Fee Dashboard"
          description="Search and browse previously issued fee receipts."
          icon={Search}
        />
      </div>
    </div>
  );
}
