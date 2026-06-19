import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { queryClient, queryPersister } from "@/lib/queryClient";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CourseDetail from "./pages/CourseDetail";
import CourseLearning from "./pages/CourseLearning";
import Certificate from "./pages/Certificate";
import Certificates from "./pages/Certificates";
import Favorites from "./pages/Favorites";
import Progress from "./pages/Progress";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { Users } from "./pages/Users";
import { Roles } from "./pages/Roles";
import { Permissions } from "./pages/Permissions";
import Categories from "./pages/Categories";
import TeachOnNBM from "./pages/TeachOnNBM";
import Explore from "./pages/Explore";
import InstructorApplications from "./pages/InstructorApplications";
import InstructorSections from "./pages/InstructorSections";
import InstructorLessons from "./pages/InstructorLessons";
import InstructorCourses from "./pages/InstructorCourses";
import CourseAnalytics from "./pages/CourseAnalytics";
import CoursePreview from "./pages/CoursePreview";
import AdminCourses from "./pages/AdminCourses";
import EnrollRequests from "./pages/EnrollRequests";
import PublicProfile from "./pages/PublicProfile";
import VerifyCertificate from "./pages/VerifyCertificate";

const App = () => (
  <PersistQueryClientProvider
    client={queryClient}
    persistOptions={{
      persister: queryPersister,
      maxAge: 24 * 60 * 60 * 1000,
      buster: "v1",
    }}
  >
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <LanguageProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/course/:courseId" element={<CourseDetail />} />
              <Route path="/learn/:courseId" element={<CourseLearning />} />
              <Route path="/certificate/:courseId" element={<Certificate />} />
              <Route path="/certificates" element={<Certificates />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/users" element={<Users />} />
              <Route path="/roles" element={<Roles />} />
              <Route path="/permissions" element={<Permissions />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/teach" element={<TeachOnNBM />} />
              <Route path="/instructor-applications" element={<InstructorApplications />} />
              <Route path="/instructor/sections" element={<InstructorSections />} />
              <Route path="/instructor/lessons" element={<InstructorLessons />} />
              <Route path="/instructor/courses" element={<InstructorCourses />} />
              <Route path="/instructor/courses/:courseId/details" element={<CourseAnalytics />} />
              <Route path="/course/:courseId/preview" element={<CoursePreview />} />
              <Route path="/admin/courses" element={<AdminCourses />} />
              <Route path="/admin/enroll-requests" element={<EnrollRequests />} />
              <Route path="/public-profile/:userId" element={<PublicProfile />} />
              <Route path="/verify-certificate" element={<VerifyCertificate />} />
              <Route path="/verify-certificate/:number" element={<VerifyCertificate />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </LanguageProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </PersistQueryClientProvider>
);

export default App;
