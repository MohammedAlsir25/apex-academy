import type { Metadata } from 'next';
import { ApexAcademyApp } from '@/components/ApexAcademyApp';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

export default function HomePage() {
  return <ApexAcademyApp />;
}
