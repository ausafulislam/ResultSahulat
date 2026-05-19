'use client';

import ResultFinder from '@/components/ResultFinder';

export default function Class9Page() {
  return (
    <ResultFinder
      classNum={9}
      hasFaculty={false}
      hasInstitute={true}
      hasFailedSubjects={true}
    />
  );
}
