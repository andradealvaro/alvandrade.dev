import * as pt from "@/data/resumeData";
import * as en from "@/data/resumeData.en";
import { uiEn, uiPt, type Ui } from "./ui";

export type Locale = "pt" | "en";

export const locales: Locale[] = ["pt", "en"];

// Path of the home page for each language.
export const localePath: Record<Locale, string> = { pt: "/", en: "/en" };

export interface Content {
  locale: Locale;
  ui: Ui;
  personal: pt.PersonalInfo;
  skills: pt.SkillCategory[];
  experience: pt.Experience[];
  education: pt.Education[];
  projects: pt.Project[];
  languages: pt.Language[];
  productionSnapshot: typeof pt.productionSnapshot;
  aboutLead: string;
  aboutLayers: pt.AboutLayer[];
  howIWork: string;
  courses: pt.Course[];
  fortinetTrack: pt.CertificationTrack;
  fortinetCourses: pt.FortinetCourse[];
  ciscoCourses: pt.AcademyCourse[];
  coursesInProgress: string[];
}

const pick = (data: typeof pt | typeof en) => ({
  personal: data.personal,
  skills: data.skills,
  experience: data.experience,
  education: data.education,
  projects: data.projects,
  languages: data.languages,
  productionSnapshot: data.productionSnapshot,
  aboutLead: data.aboutLead,
  aboutLayers: data.aboutLayers,
  howIWork: data.howIWork,
  courses: data.courses,
  fortinetTrack: data.fortinetTrack,
  fortinetCourses: data.fortinetCourses,
  ciscoCourses: data.ciscoCourses,
  coursesInProgress: data.coursesInProgress,
});

export const content: Record<Locale, Content> = {
  pt: { locale: "pt", ui: uiPt, ...pick(pt) },
  en: { locale: "en", ui: uiEn, ...pick(en) },
};
