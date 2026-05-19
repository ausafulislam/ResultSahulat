'use client';

import ResultFinder from '@/components/ResultFinder';

const currentYear = new Date().getFullYear();

export default function Class12Page() {
  return (
    <ResultFinder
      classNum={12}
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
        [`reg-p2-a-${currentYear}`]: `Regular Part II ${currentYear} Annual`,
        [`pvt-p2-a-${currentYear}`]: `Private Part II ${currentYear} Annual`,
      }}
      defaultResultType={`reg-p2-a-${currentYear}`}
    />
  );
}
