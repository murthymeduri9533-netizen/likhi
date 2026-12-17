import Link from 'next/link';
import { AppBarShell } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

const SCREEN_GROUPS = [
  {
    group: 'Authentication & Verification (15)',
    items: [
      { label: 'Pip Robot Login (Animated)', href: '/pip-login' },
      { label: 'Login v1', href: '/auth/login-v1' },
      { label: 'Login v2', href: '/auth/login-v2' },
      { label: 'Login with App Bar', href: '/auth/login-appbar' },
      { label: 'Register v1', href: '/auth/register-v1' },
      { label: 'Register v2', href: '/auth/register-v2' },
      { label: 'Register Multi-Steps', href: '/auth/register-multi' },
      { label: 'Forgot Password v1', href: '/auth/forgot-password-v1' },
      { label: 'Forgot Password v2', href: '/auth/forgot-password-v2' },
      { label: 'Reset Password v1', href: '/auth/reset-password-v1' },
      { label: 'Reset Password v2', href: '/auth/reset-password-v2' },
      { label: 'Verify Email v1', href: '/auth/verify-email-v1' },
      { label: 'Verify Email v2', href: '/auth/verify-email-v2' },
      { label: 'Two Steps Auth v1', href: '/auth/two-steps-v1' },
      { label: 'Two Steps Auth v2', href: '/auth/two-steps-v2' }
    ]
  },
  {
    group: 'User, Commerce & Help (5)',
    items: [
      { label: 'User Profile', href: '/profile' },
      { label: 'Account Settings', href: '/account-settings' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Help Center', href: '/help-center' }
    ]
  },
  {
    group: 'Wizards & Dialogs (4)',
    items: [
      { label: 'Checkout Wizard', href: '/wizards/checkout' },
      { label: 'Property Listing Wizard', href: '/wizards/property-listing' },
      { label: 'Create Deal Wizard', href: '/wizards/create-deal' },
      { label: 'Dialog Examples', href: '/dialogs' }
    ]
  },
  {
    group: 'Status & Error Pages (4)',
    items: [
      { label: 'Coming Soon', href: '/status/coming-soon' },
      { label: 'Under Maintenance', href: '/status/under-maintenance' },
      { label: 'Error - 404', href: '/status/404' },
      { label: 'Error - 401', href: '/status/401' }
    ]
  }
];

export default function ScreensDirectoryPage() {
  return (
    <AppBarShell title="LIKHI UI Screen Directory (27 Screens)">
      <div className={css({ display: 'flex', flexDirection: 'column', gap: '20px' })}>
        {SCREEN_GROUPS.map((g) => (
          <section key={g.group} className={css({ bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: '16px', p: '18px' })}>
            <h2 className={css({ m: '0 0 12px', fontSize: '15px', fontWeight: 700 })}>{g.group}</h2>
            <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '8px' })}>
              {g.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={css({
                    bg: 'navy.canvas',
                    border: '1px solid',
                    borderColor: 'navy.border',
                    borderRadius: '10px',
                    px: '12px',
                    py: '9px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'ink.primary',
                    textDecoration: 'none',
                    _hover: { borderColor: 'navy.cta', color: 'navy.cta' }
                  })}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppBarShell>
  );
}
