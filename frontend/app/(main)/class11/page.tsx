import type { Metadata } from 'next';
import Link from 'next/link';
import ResultFinder from '@/components/ResultFinder';
import JsonLd from '@/components/JsonLd';
import Icon from '@/lib/icons';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://resultsahulat.vercel.app';

export const metadata: Metadata = {
  title: 'Class 11 Result - BIEK Karachi Board',
  description:
    'Find Class 11 (HSC Part 1 / First Year) BIEK Karachi Board exam results. Search by roll number, name, or faculty. Get marks, percentage, and grade instantly.',
  alternates: {
    canonical: `${baseUrl}/class11`,
  },
  openGraph: {
    title: 'Class 11 Result - BIEK Karachi Board',
    description:
      'Find Class 11 (HSC Part 1 / First Year) BIEK Karachi Board exam results. Search by roll number, name, or faculty.',
    url: `${baseUrl}/class11`,
  },
};

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
    { '@type': 'ListItem', position: 2, name: 'Class 11 Result' },
  ],
};

const relatedPages = [
  { num: 9, label: 'Class 9 (SSC Part 1) Results', desc: 'BSEK Karachi Board' },
  { num: 10, label: 'Class 10 (Matric) Results', desc: 'BSEK Karachi Board SSC Part 2' },
  { num: 12, label: 'Class 12 (Second Year) Results', desc: 'BIEK Intermediate Part 2' },
];

const currentYear = new Date().getFullYear();

export default function Class11Page() {
  return (
    <>
      <JsonLd data={breadcrumb} />
      <ResultFinder
        classNum={11}
        hasFaculty={true}
        hasInstitute={false}
        facultyOptions={{
          sm: 'Pre-Medical',
          se: 'Pre-Engineering',
          sg: 'Science General',
          com: 'Commerce',
          hmt: 'Humanities',
        }}
        defaultFaculty="sm"
        resultTypeOptions={{
          [`reg-p1-a-${currentYear}`]: `Regular Part I ${currentYear} Annual`,
          [`pvt-p1-a-${currentYear}`]: `Private Part I ${currentYear} Annual`,
        }}
        defaultResultType={`reg-p1-a-${currentYear}`}
      />
      <section className="max-w-[1100px] mx-auto px-3 sm:px-5 pb-10">
        <div className="bg-secondary-background rounded-base border-2 border-border shadow-shadow p-5 sm:p-7">
          <h2 className="text-lg sm:text-xl font-heading text-foreground mb-4">Also Check Other Classes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {relatedPages.map((p) => (
              <Link
                key={p.num}
                href={`/class${p.num}`}
                className="flex items-center gap-3 p-4 bg-background rounded-base border-2 border-border hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none transition-all shadow-shadow no-underline"
              >
                <div className="w-10 h-10 bg-main rounded-base flex items-center justify-center text-main-foreground shrink-0 border-2 border-border">
                  <Icon name="arrowRight" />
                </div>
                <div>
                  <span className="text-sm font-heading text-foreground">{p.label}</span>
                  <span className="text-xs text-foreground/60 font-base block">{p.desc}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
