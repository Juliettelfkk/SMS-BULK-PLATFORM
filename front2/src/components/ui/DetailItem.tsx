export const DetailItem = ({ label, value, icon }: { label: string; value: any; icon?: React.ReactNode }) => (
  <div className="flex items-start space-x-3">
    {icon && <div className="mt-0.5">{icon}</div>}
    <div>
      <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-1 text-gray-900 dark:text-gray-100">{value}</dd>
    </div>
  </div>
);