import { Home, Heart, TrendingUp, User, Award, LogOut, Shield, Lock, GraduationCap, LayoutList, BookOpen, Library, Layout } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

const menuItems = [
  // { title: 'Home', url: '/', icon: Home, key: 'home' },
  { title: 'Dashboard', url: '/dashboard', icon: Home, key: 'dashboard' },
  { title: 'Certificates', url: '/certificates', icon: Award, key: 'certificates' },
  { title: 'Favorites', url: '/favorites', icon: Heart, key: 'favorites' },
  { title: 'Progress', url: '/progress', icon: TrendingUp, key: 'progress' },
  { title: 'Users', url: '/users', icon: User, key: 'users' },
  { title: 'Roles', url: '/roles', icon: Shield, key: 'roles' },
  { title: 'Permissions', url: '/permissions', icon: Lock, key: 'permissions' },
  { title: 'My Courses', url: '/instructor/courses', icon: Library, key: 'instructor-courses' },
  { title: "Pending Courses", url: "/admin/courses", icon: Layout, key: 'pending-courses' },
  { title: 'Instructor Applications', url: '/instructor-applications', icon: GraduationCap, key: 'instructor-applications' },
  { title: 'Profile', url: '/profile', icon: User, key: 'profile' },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const { t } = useLanguage();
  const { logout } = useAuth();
  const location = useLocation();
  const isCollapsed = state === 'collapsed';

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link
                        to={item.url}
                        className={isActive ? 'bg-primary/20 text-primary font-semibold border-l-4 border-primary' : ''}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout}>
              <LogOut className="h-4 w-4" />
              <span>{t('logout')}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
