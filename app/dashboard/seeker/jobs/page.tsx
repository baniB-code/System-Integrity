import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = { title: 'Browse jobs' };

// Personalised browse is essentially the public /jobs board — keep one source of
// truth and forward there with the seeker's preferred categories pre-filled.
export default function SeekerBrowsePage() {
  redirect('/jobs');
}
