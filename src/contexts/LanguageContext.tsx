import { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'bn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Header
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    dashboard: 'Dashboard',
    explore: 'Explore',
    teachOnNBM: 'Teach on NBM',

    // Landing
    welcomeTitle: 'Welcome to NBM Academy',
    welcomeSubtitle: 'Enhance your skills with our comprehensive courses',
    allCategories: 'All Categories',
    searchPlaceholder: 'Search courses...',

    // Course
    notStarted: 'Not Started',
    onProgress: 'On Progress',
    completed: 'Completed',
    enroll: 'Enroll Now',
    startCourse: 'Start Course',
    continueCourse: 'Continue Learning',
    courseDetails: 'Course Details',
    courseSummary: 'Summary',
    courseParts: 'Course Parts',
    enrollmentDetails: 'Enrollment Details',
    totalDuration: 'Total Duration',
    totalParts: 'Total Parts',
    courseId: 'Course ID',
    instructor: 'Instructor',

    // Learning
    quizRequired: 'Complete the quiz to unlock next part',
    takeQuiz: 'Take Quiz',
    nextPart: 'Next Part',
    previousPart: 'Previous Part',
    downloadCertificate: 'Download Certificate',

    // Certificate
    certificateTitle: 'Certificate of Completion',
    congratulations: 'Congratulations!',
    completedCourse: 'You have successfully completed',

    // Footer
    aboutUs: 'About Us',
    contactUs: 'Contact Us',
    privacyPolicy: 'Privacy Policy',
    termsOfService: 'Terms of Service',
  },
  bn: {
    // Header
    login: 'লগইন',
    register: 'নিবন্ধন',
    logout: 'লগআউট',
    dashboard: 'ড্যাশবোর্ড',
    explore: 'অন্বেষণ করুন',
    teachOnNBM: 'পড়ান NBM-এ',

    // Landing
    welcomeTitle: 'লার্ন প্ল্যাটফর্মে স্বাগতম',
    welcomeSubtitle: 'আমাদের ব্যাপক কোর্সগুলির সাথে আপনার দক্ষতা বাড়ান',
    allCategories: 'সকল বিভাগ',
    searchPlaceholder: 'কোর্স খুঁজুন...',

    // Course
    notStarted: 'শুরু হয়নি',
    onProgress: 'চলমান',
    completed: 'সম্পন্ন',
    enroll: 'এখনই নথিভুক্ত করুন',
    startCourse: 'কোর্স শুরু করুন',
    continueCourse: 'শেখা চালিয়ে যান',
    courseDetails: 'কোর্সের বিবরণ',
    courseSummary: 'সারসংক্ষেপ',
    courseParts: 'কোর্সের অংশ',
    enrollmentDetails: 'নথিভুক্তির বিবরণ',
    totalDuration: 'মোট সময়কাল',
    totalParts: 'মোট অংশ',
    courseId: 'কোর্স আইডি',
    instructor: 'প্রশিক্ষক',

    // Learning
    quizRequired: 'পরবর্তী অংশ আনলক করতে কুইজ সম্পূর্ণ করুন',
    takeQuiz: 'কুইজ নিন',
    nextPart: 'পরবর্তী অংশ',
    previousPart: 'পূর্ববর্তী অংশ',
    downloadCertificate: 'সার্টিফিকেট ডাউনলোড করুন',

    // Certificate
    certificateTitle: 'সমাপ্তি সার্টিফিকেট',
    congratulations: 'অভিনন্দন!',
    completedCourse: 'আপনি সফলভাবে সম্পন্ন করেছেন',

    // Footer
    aboutUs: 'আমাদের সম্পর্কে',
    contactUs: 'যোগাযোগ করুন',
    privacyPolicy: 'গোপনীয়তা নীতি',
    termsOfService: 'সেবা পাবার শর্ত',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.en] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};
