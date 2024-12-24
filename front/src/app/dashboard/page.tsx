"use client";
import React from 'react';
import { useDashboard } from '@/hooks/useDashboard';

import { 
  Card as UiCard, 
  CardHeader as UiCardHeader, 
  CardTitle as UiCardTitle, 
  CardContent as UiCardContent 
} from "@/components/ui/card";

import { Users, ShieldCheck } from 'lucide-react';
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

  const { stats, loading, error } = useDashboard() as {
    stats: Stats,
    loading: boolean,
    error: string | null
  };

  if (loading) {
    return (
      <div className="bg-white p-4 flex-1 rounded-md m-3 mt-0">
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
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
  

  return (
    <div className="bg-white p-4 flex-1 rounded-md m-3 mt-0">
      {/* Top */}
      <div className="flex items-center justify-between pb-2">
        <h1 className="hidden md:block text-lg font-semibold">{t("title")}</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          {/* Additional content or filters can go here */}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6 mt-4">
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
      </div>

      {/* Users by Role Table */}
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
    </div>
  );
}
