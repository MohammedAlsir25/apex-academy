import type { StaticImageData } from 'next/image';

import heroStudentOne from '@/src/assets/images/hero_showcase_student_one_1795406033572.jpg';
import heroStudentTwo from '@/src/assets/images/hero_showcase_student_two_1795406034203.jpg';
import courseSoftwareAi from '@/src/assets/images/course_software_ai_1795406032633.jpg';
import courseDataCloud from '@/src/assets/images/course_data_cloud_1795406033007.jpg';
import courseUxProduct from '@/src/assets/images/course_ux_product_1795406033160.jpg';

import thumbPython from '@/public/assets/aistudio/image_95e49471.png';
import thumbPromptEng from '@/public/assets/aistudio/image_59301dc7.png';
import thumbMlEngineer from '@/public/assets/aistudio/image_fcd704e5.png';
import thumbSqlDb from '@/public/assets/aistudio/image_9ae2c1db.png';
import thumbDataAnalyst from '@/public/assets/aistudio/photo_1_2026-11-29_12-57-14_ea95742b.jpg';
import thumbFullstackWeb from '@/public/assets/aistudio/photo_2_2026-11-29_12-57-14_0d7b12ea.jpg';
import thumbCybersecurity from '@/public/assets/aistudio/photo_3_2026-11-29_12-57-14_1615f939.jpg';
import thumbExcelFinancial from '@/public/assets/aistudio/photo_4_2026-11-29_12-57-14_c69cd4f0.jpg';
import thumbAiBusiness from '@/public/assets/aistudio/photo_5_2026-11-29_12-57-14_b4de8c03.jpg';
import thumbItSupport from '@/public/assets/aistudio/photo_6_2026-11-29_12-57-14_8f9b2723.jpg';
import thumbUiUx from '@/public/assets/aistudio/photo_3_2026-11-29_13-11-03_df82f238.jpg';
import thumbDigitalMktg from '@/public/assets/aistudio/photo_4_2026-11-29_13-11-03_8d754140.jpg';
import thumbSocialMedia from '@/public/assets/aistudio/photo_1_2026-11-29_13-11-02_498164fe.jpg';
import thumbAgilePm from '@/public/assets/aistudio/photo_2_2026-11-29_13-11-03_2f5066c9.jpg';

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
