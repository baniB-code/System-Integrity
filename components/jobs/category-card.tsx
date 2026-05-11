import Link from 'next/link';
import { Code, ShoppingBag, Wrench, Briefcase, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { JobCategorySlug } from '@/lib/constants';

const ICONS: Record<JobCategorySlug, LucideIcon> = {
  digital: Code,
  service: ShoppingBag,
  blue_collar: Wrench,
  white_collar: Briefcase,
};

interface CategoryCardProps {
  slug: JobCategorySlug;
  title: string;
  description: string;
  color: string;
  jobCount?: number;
}

export function CategoryCard({ slug, title, description, color, jobCount }: CategoryCardProps) {
  const Icon = ICONS[slug];
  return (
    <Link href={`/jobs?category=${slug}`} className="block group">
      <Card className="p-6 hover:shadow-soft-lg transition-all cursor-pointer hover:-translate-y-1 h-full">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${color}`}>
          <Icon className="w-7 h-7" />
        </div>
        <h3 className="font-semibold mb-2 text-[#0B1B2B] group-hover:text-[#0F766E] transition-colors">
          {title}
        </h3>
        <p className="text-sm text-[#6B7280] mb-3">{description}</p>
        {typeof jobCount === 'number' && (
          <p className="text-xs text-[#0F766E] font-medium">
            {jobCount} open position{jobCount === 1 ? '' : 's'}
          </p>
        )}
      </Card>
    </Link>
  );
}
