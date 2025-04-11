"use client";
import React, { useState, useEffect } from 'react';
import { useDashboard } from '@/hooks/useDashboard';
import AuthService from "@/services/api/authService";
import { 
  Users, 
  ShieldCheck, 
  Phone, 
  FileText, 
  Send,
  // UserGroup
} from 'lucide-react';
import { Stats } from '@/types/types';
import { useTranslations } from 'next-intl';

const CustomCard = (props: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div {...props} className={`rounded-lg shadow ${props.className || ""}`}>
      {props.children}
    </div>
  );
}

const CustomCardContent = (props: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div {...props} className={`p-4 ${props.className || ""}`}>
      {props.children}
    </div>
  );
}

const CustomCardHeader = (props: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div {...props} className={`flex items-center justify-between ${props.className || ""}`}>
      {props.children}
    </div>
  );
}

const CustomCardTitle = (props: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div {...props} className={`text-lg font-semibold ${props.className || ""}`}>
      {props.children}
    </div>
  );
}

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  
  // Get user permissions on component mount
  useEffect(() => {
    const user = AuthService.getUser();
    if (user) {
      setUserPermissions(user.permissions || []);
    }
  }, []);
  
  // Permission check helper functions
  const hasPermission = (permission: string): boolean => {
    return userPermissions.includes(permission);
  };
  
  const hasAnyPermission = (permissionList: string[]): boolean => {
    return permissionList.some(permission => userPermissions.includes(permission));
  };

  const { stats, loading, error } = useDashboard() as {
    stats: Stats,
    loading: boolean,
    error: string | null
  };

  if (loading) {
    return (
      <div className="bg-white p-4 flex-1 rounded-md m-3 mt-0">
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-4 flex-1 rounded-md m-3 mt-0">
        <div className="text-red-600 text-center py-8">
          {error}
        </div>
      </div>
    );
  }
  
  // Check what permissions the user has to determine what stats to show
  const canViewUsers = hasAnyPermission(['view_users', 'manage_users']);
  const canViewContacts = hasAnyPermission(['view_contacts', 'manage_contacts']);
  const canViewTemplates = hasAnyPermission(['view_templates', 'manage_templates']);
  const canViewCampaigns = hasAnyPermission(['view_campaigns', 'manage_campaigns']);

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
      {/* Top */}
      <div className="flex items-center justify-between pb-2">
        <h1 className="hidden md:block text-lg font-semibold">{t("title")}</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          {/* Role indicator */}
          {stats.userRole && (
            <div className="text-sm font-medium text-gray-600">
              {t("role")}: <span className="font-bold text-red-600">{stats.userRole}</span>
            </div>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6 mt-4">
        {/* Admin Stats */}
        {canViewUsers && stats.totalUsers !== undefined && (
          <>
            <CustomCard className="bg-gradient-to-br from-blue-50 to-blue-100">
              <CustomCardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600">{t("totalUsers")}</p>
                  <p className="text-2xl font-bold text-blue-800">{stats.totalUsers}</p>
                </div>
                <div className="p-4 bg-blue-500 rounded-full">
                  <Users className="h-6 w-6 text-white" />
                </div>
              </CustomCardContent>
            </CustomCard>

            <CustomCard className="bg-gradient-to-br from-green-50 to-green-100">
              <CustomCardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">{t("totalRoles")}</p>
                  <p className="text-2xl font-bold text-green-800">{stats.totalRoles}</p>
                </div>
                <div className="p-4 bg-green-500 rounded-full">
                  <ShieldCheck className="h-6 w-6 text-white" />
                </div>
              </CustomCardContent>
            </CustomCard>
          </>
        )}
        
        {/* Contact Manager Stats */}
        {canViewContacts && stats.totalContacts !== undefined && (
          <>
            <CustomCard className="bg-gradient-to-br from-purple-50 to-purple-100">
              <CustomCardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600">{t("totalContacts")}</p>
                  <p className="text-2xl font-bold text-purple-800">{stats.totalContacts}</p>
                  {stats.contactsThisMonth && (
                    <p className="text-xs text-purple-600 mt-1">
                      +{stats.contactsThisMonth} this month
                    </p>
                  )}
                </div>
                <div className="p-4 bg-purple-500 rounded-full">
                  <Phone className="h-6 w-6 text-white" />
                </div>
              </CustomCardContent>
            </CustomCard>
            
            {/* {stats.totalContactGroups && (
              <CustomCard className="bg-gradient-to-br from-pink-50 to-pink-100">
                <CustomCardContent className="p-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-pink-600">{t("contactGroups")}</p>
                    <p className="text-2xl font-bold text-pink-800">{stats.totalContactGroups}</p>
                  </div>
                  <div className="p-4 bg-pink-500 rounded-full">
                    <UserGroup className="h-6 w-6 text-white" />
                  </div>
                </CustomCardContent>
              </CustomCard>
            )} */}
          </>
        )}
        
        {/* Template Manager Stats */}
        {canViewTemplates && stats.totalTemplates !== undefined && (
          <CustomCard className="bg-gradient-to-br from-yellow-50 to-yellow-100">
            <CustomCardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-600">{t("totalTemplates")}</p>
                <p className="text-2xl font-bold text-yellow-800">{stats.totalTemplates}</p>
                {stats.templatesThisMonth && (
                  <p className="text-xs text-yellow-600 mt-1">
                    +{stats.templatesThisMonth} this month
                  </p>
                )}
              </div>
              <div className="p-4 bg-yellow-500 rounded-full">
                <FileText className="h-6 w-6 text-white" />
              </div>
            </CustomCardContent>
          </CustomCard>
        )}
        
        {/* Campaign Manager Stats */}
        {canViewCampaigns && stats.totalCampaigns !== undefined && (
          <>
            <CustomCard className="bg-gradient-to-br from-indigo-50 to-indigo-100">
              <CustomCardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-indigo-600">{t("totalCampaigns")}</p>
                  <p className="text-2xl font-bold text-indigo-800">{stats.totalCampaigns}</p>
                  {stats.campaignsThisMonth && (
                    <p className="text-xs text-indigo-600 mt-1">
                      +{stats.campaignsThisMonth} this month
                    </p>
                  )}
                </div>
                <div className="p-4 bg-indigo-500 rounded-full">
                  <Send className="h-6 w-6 text-white" />
                </div>
              </CustomCardContent>
            </CustomCard>
            
            {stats.activeCampaigns !== undefined && (
              <CustomCard className="bg-gradient-to-br from-teal-50 to-teal-100">
                <CustomCardContent className="p-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-teal-600">{t("activeCampaigns")}</p>
                    <p className="text-2xl font-bold text-teal-800">{stats.activeCampaigns}</p>
                    <p className="text-xs text-teal-600 mt-1">
                      {Math.round((stats.activeCampaigns / stats.totalCampaigns) * 100)}% of total
                    </p>
                  </div>
                  <div className="p-4 bg-teal-500 rounded-full">
                    <Send className="h-6 w-6 text-white" />
                  </div>
                </CustomCardContent>
              </CustomCard>
            )}
          </>
        )}
      </div>

      {/* Users by Role Table - Only for admins */}
      {canViewUsers && stats.usersByRole && stats.usersByRole.length > 0 && (
        <CustomCard>
          <CustomCardHeader>
            <CustomCardTitle className="text-lg font-semibold ml-4 mt-2">{t("usersByRole")}</CustomCardTitle>
          </CustomCardHeader>
          <CustomCardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="text-xs text-zinc-500 uppercase bg-gray-50">
                  <tr>
                    <th className="text-left p-4">{t("Role")}</th>
                    <th className="text-left p-4">{t("userCount")}</th>
                    <th className="text-left p-4">{t("percentage")}</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.usersByRole.map((item) => (
                    <tr key={item.role} className="border-b">
                      <td className="p-4">
                        <span className="font-medium">{item.role}</span>
                      </td>
                      <td className="p-4 text-gray-600">{item.count}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-red-600 rounded-full"
                              style={{ width: `${(item.count / stats.totalUsers) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">
                            {Math.round((item.count / stats.totalUsers) * 100)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CustomCardContent>
        </CustomCard>
      )}
    </div>
  );
}