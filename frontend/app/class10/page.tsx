'use client';

import ResultFinder from '@/components/ResultFinder';

export default function Class10Page() {
  return (
    <ResultFinder
      classNum={10}
      hasFaculty={false}
      hasInstitute={true}
      hasFailedSubjects={true}
    />
  );
}
