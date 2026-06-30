export interface SearchResult {
  rollNo: string;
  studentName: string;
  fatherName: string;
  dob?: string;
  obtMarks: number;
  totalMarks: number;
  grade: string;
  instituteCode: string;
  instituteName?: string;
  result: string;
  failedSubjects: string[] | string;
  classNum: number;
}

export interface SearchResponse {
  results: SearchResult[];
  count: number;
}

export interface ResultTypes {
  [key: string]: string;
}

export interface SearchPayload {
  type: string;
  query: string;
  startRoll: string;
  endRoll: string;
  year: string;
  faculty?: string;
  resultType?: string;
}

export interface ClassConfig {
  classNum: number;
  hasFaculty: boolean;
  hasInstitute: boolean;
  facultyOptions?: Record<string, string>;
  defaultFaculty?: string;
  resultTypeOptions?: Record<string, string>;
  defaultResultType?: string;
}
