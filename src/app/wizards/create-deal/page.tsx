import { AppBarShell } from '@/components/ui/ScreenShell';
import { MultiStepWizard } from '@/components/ui/WizardTemplates';

export default function CreateDealWizardPage() {
  return (
    <AppBarShell>
      <MultiStepWizard
        title="Create Deal Wizard"
        submitLabel="Create Enterprise Deal"
        steps={[
          { title: 'Deal Info', subtitle: 'Define client deal name and domain.', fields: [{ name: 'Deal Name', label: 'Deal Name', placeholder: 'Meridian CBS Modernization' }] },
          { title: 'Scope & Value', subtitle: 'Estimate contract value and timeline.', fields: [{ name: 'Value', label: 'Estimated Value ($)', placeholder: '250,000' }, { name: 'Duration', label: 'Duration (Weeks)', placeholder: '16' }] },
          { title: 'Stakeholders', subtitle: 'Assign executive sponsor and delivery lead.', fields: [{ name: 'Sponsor', label: 'Client Sponsor', placeholder: 'Vikramaditya Rao' }] }
        ]}
      />
    </AppBarShell>
  );
}
