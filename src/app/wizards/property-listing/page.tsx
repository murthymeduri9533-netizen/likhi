import { AppBarShell } from '@/components/ui/ScreenShell';
import { MultiStepWizard } from '@/components/ui/WizardTemplates';

export default function PropertyListingWizardPage() {
  return (
    <AppBarShell>
      <MultiStepWizard
        title="Property Listing Wizard"
        submitLabel="Publish Listing"
        steps={[
          { title: 'Type', subtitle: 'Choose property category.', fields: [{ name: 'Property Type', label: 'Property Type', placeholder: 'Commercial Office Space' }] },
          { title: 'Location', subtitle: 'Specify city and address.', fields: [{ name: 'City', label: 'City', placeholder: 'Bengaluru' }, { name: 'Area', label: 'Sq. Ft.', placeholder: '4,200' }] },
          { title: 'Pricing', subtitle: 'Set monthly lease or sale price.', fields: [{ name: 'Price', label: 'Monthly Lease ($)', placeholder: '3,500' }] }
        ]}
      />
    </AppBarShell>
  );
}
