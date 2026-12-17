import { AppBarShell } from '@/components/ui/ScreenShell';
import { MultiStepWizard } from '@/components/ui/WizardTemplates';

export default function CheckoutWizardPage() {
  return (
    <AppBarShell>
      <MultiStepWizard
        title="Checkout Wizard"
        submitLabel="Confirm Order"
        steps={[
          { title: 'Plan', subtitle: 'Select your subscription tier.', fields: [{ name: 'Plan', label: 'Selected Plan', placeholder: 'Pro (3+ Years) — $29/mo' }] },
          { title: 'Billing', subtitle: 'Enter billing address.', fields: [{ name: 'Company', label: 'Organization', placeholder: 'Meridian Consulting' }, { name: 'Country', label: 'Country', placeholder: 'India' }] },
          { title: 'Payment', subtitle: 'Simulated payment confirmation.', fields: [{ name: 'Cardholder', label: 'Cardholder Name', placeholder: 'Ananya Rao' }] }
        ]}
      />
    </AppBarShell>
  );
}
