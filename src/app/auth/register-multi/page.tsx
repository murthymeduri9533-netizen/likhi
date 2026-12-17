import { AppBarShell } from '@/components/ui/ScreenShell';
import { MultiStepWizard } from '@/components/ui/WizardTemplates';

export default function RegisterMultiPage() {
  return (
    <AppBarShell>
      <MultiStepWizard
        title="Register — Multi-Step Onboarding"
        submitLabel="Create Account & Launch"
        steps={[
          {
            title: 'Account',
            subtitle: 'Enter your workspace credentials.',
            fields: [
              { name: 'Full Name', label: 'Full Name', placeholder: 'Ananya Rao' },
              { name: 'Email', label: 'Work Email', placeholder: 'ananya@example.com', type: 'email' }
            ]
          },
          {
            title: 'Profile',
            subtitle: 'Set your BA/PM target role and experience level.',
            fields: [
              { name: 'Role', label: 'Primary Role (BA / PM / Both)', placeholder: 'Business Analyst' },
              { name: 'Experience', label: 'Experience Level', placeholder: '3+ Years Experienced' }
            ]
          },
          {
            title: 'Domain',
            subtitle: 'Lock your simulation industry domain.',
            fields: [
              { name: 'Domain', label: 'Industry Domain', placeholder: 'Banking / Financial Services' }
            ]
          }
        ]}
      />
    </AppBarShell>
  );
}
