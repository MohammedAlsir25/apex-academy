import type { StaticImageData } from 'next/image';

import heroStudentOne from '@/src/assets/images/hero_showcase_student_one_1795406033572.jpg';
import heroStudentTwo from '@/src/assets/images/hero_showcase_student_two_1795406034203.jpg';
import courseSoftwareAi from '@/src/assets/images/course_software_ai_1795406032633.jpg';
import courseDataCloud from '@/src/assets/images/course_data_cloud_1795406033007.jpg';
import courseUxProduct from '@/src/assets/images/course_ux_product_1795406033160.jpg';

import thumbPython from '@/src/assets/images/course-python-2026.jpg';
import thumbPromptEng from '@/src/assets/images/course-prompt-engineering-2026.jpg';
import thumbMlEngineer from '@/src/assets/images/course-machine-learning-2026.jpg';
import thumbSqlDb from '@/src/assets/images/course-sql-2026.jpg';
import thumbDataAnalyst from '@/src/assets/images/course-data-analyst-2026.jpg';
import thumbFullstackWeb from '@/src/assets/images/course-fullstack-typescript-2026.jpg';
import thumbCybersecurity from '@/src/assets/images/course-cybersecurity-2026.jpg';
// Excel: new image held — its title text wrongly says "Cyber Security Analyst" (2026-12-15)
import thumbExcelFinancial from '@/src/assets/images/cover_excel_financial_1795868820219.jpg';
import thumbAiBusiness from '@/src/assets/images/course-ai-business-2026.jpg';
import thumbItSupport from '@/src/assets/images/course-it-support-2026.jpg';
import thumbUiUx from '@/src/assets/images/course-ui-ux-2026.jpg';
import thumbDigitalMktg from '@/src/assets/images/course-digital-marketing-2026.jpg';
import thumbSocialMedia from '@/src/assets/images/course-social-media-2026.jpg';
import thumbAgilePm from '@/src/assets/images/course-agile-pm-2026.jpg';

export const HERO_ASSETS = {
  studentLeft: heroStudentOne,
  studentRight: heroStudentTwo,
};

export const COURSE_THUMBNAILS: Record<string, StaticImageData> = {
  'software-ai': courseSoftwareAi,
  'data-cloud': courseDataCloud,
  'ux-product': courseUxProduct,
};

export const COURSE_THUMBNAILS_BY_ID: Record<string, StaticImageData> = {
  'python-programming-mastery': thumbPython,
  'prompt-engineering-systems': thumbPromptEng,
  'machine-learning-engineering': thumbMlEngineer,
  'fullstack-web-typescript': thumbFullstackWeb,
  'ai-for-business-leaders': thumbAiBusiness,
  'sql-relational-mastery': thumbSqlDb,
  'data-analyst-bi-track': thumbDataAnalyst,
  'cybersecurity-analyst-defense': thumbCybersecurity,
  'excel-financial-modeling': thumbExcelFinancial,
  'computer-support-specialist': thumbItSupport,
  'ui-ux-product-designer': thumbUiUx,
  'agile-project-management': thumbAgilePm,
  'digital-marketing-specialist': thumbDigitalMktg,
  'social-media-specialist': thumbSocialMedia,
};

export function getCourseThumbnail(course: {
  id: string;
  thumbnailKey: string;
}): StaticImageData {
  return (
    COURSE_THUMBNAILS_BY_ID[course.id] ??
    COURSE_THUMBNAILS[course.thumbnailKey] ??
    courseSoftwareAi
  );
}
