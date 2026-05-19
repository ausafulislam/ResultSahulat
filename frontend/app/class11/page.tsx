'use client';

import ResultFinder from '@/components/ResultFinder';

const currentYear = new Date().getFullYear();

export default function Class11Page() {
  return (
    <ResultFinder
      classNum={11}
      hasFaculty={true}
      hasInstitute={false}
      hasFailedSubjects={false}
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
  );
}
