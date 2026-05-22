import { Home, Heart, TrendingUp, User, Award, LogOut, Shield, Lock, GraduationCap, Library, Layout, ClipboardList, Tags } from 'lucide-react';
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

type MenuItem = {
  title: string;
  url: string;
  icon: any;
  key: string;
  requiredPermissions?: string[];
  requiredRoles?: string[];
};

const menuItems: MenuItem[] = [
  // { title: 'Home', url: '/', icon: Home, key: 'home' },
  { title: 'Dashboard', url: '/dashboard', icon: Home, key: 'dashboard' },
  { title: 'Certificates', url: '/certificates', icon: Award, key: 'certificates' },
  { title: 'Favorites', url: '/favorites', icon: Heart, key: 'favorites' },
  { title: 'Progress', url: '/progress', icon: TrendingUp, key: 'progress' },
  {
    title: 'Users',
    url: '/users',
    icon: User,
    key: 'users',
    requiredPermissions: ['view users', 'create users', 'edit users', 'delete users'],
    requiredRoles: ['admin', 'superadmin'],
  },
  {
    title: 'Roles',
    url: '/roles',
    icon: Shield,
    key: 'roles',
    requiredRoles: ['admin', 'superadmin'],
  },
  {
    title: 'Permissions',
    url: '/permissions',
    icon: Lock,
    key: 'permissions',
    requiredRoles: ['admin', 'superadmin'],
  },
  {
    title: 'Categories',
    url: '/categories',
    icon: Tags,
    key: 'categories',
    requiredRoles: ['admin', 'superadmin'],
  },
  {
    title: 'My Courses',
    url: '/instructor/courses',
    icon: Library,
    key: 'instructor-courses',
    requiredPermissions: ['view own courses', 'create courses', 'edit courses', 'delete courses'],
    requiredRoles: ['instructor', 'admin', 'superadmin'],
  },
  {
    title: 'Pending Courses',
    url: '/admin/courses',
    icon: Layout,
    key: 'pending-courses',
    requiredPermissions: ['approve courses', 'reject courses'],
    requiredRoles: ['admin', 'superadmin'],
  },
  {
    title: 'Enroll Requests',
    url: '/admin/enroll-requests',
    icon: ClipboardList,
    key: 'enroll-requests',
    requiredPermissions: ['view enroll requests', 'manage enroll requests'],
    requiredRoles: ['admin', 'superadmin'],
  },
  {
    title: 'Instructor Applications',
    url: '/instructor-applications',
    icon: GraduationCap,
    key: 'instructor-applications',
    requiredRoles: ['admin', 'superadmin'],
  },
  { title: 'Profile', url: '/profile', icon: User, key: 'profile' },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const { t } = useLanguage();
  const { logout, hasRole, hasPermission } = useAuth();
  const location = useLocation();
  const isCollapsed = state === 'collapsed';

  const canSeeItem = (item: MenuItem) => {
    const roleMatched = (item.requiredRoles || []).some((role) => hasRole(role));
    const permissionMatched = (item.requiredPermissions || []).some((permission) => hasPermission(permission));

    if (item.requiredRoles?.length && item.requiredPermissions?.length) {
      return roleMatched || permissionMatched;
    }

    if (item.requiredRoles?.length) {
      return roleMatched;
    }

    if (item.requiredPermissions?.length) {
      return permissionMatched;
    }

    return true;
  };

  const visibleMenuItems = menuItems.filter(canSeeItem);

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleMenuItems.map((item) => {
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
