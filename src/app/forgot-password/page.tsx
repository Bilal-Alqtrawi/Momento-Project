import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { ForgotForm } from '@/components/auth/ForgotForm';

export const metadata: Metadata = { title: 'استعادة كلمة المرور', robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell back={{ href: '/login', label: 'العودة لتسجيل الدخول' }} headline="لا تقلقوا" lead="دعوتكم وضيوفكم محفوظون في حسابكم.">
      <ForgotForm />
    </AuthShell>
  );
}
