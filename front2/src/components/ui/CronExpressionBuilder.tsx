import React, { useState, useEffect, useRef } from 'react';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

interface CronExpressionBuilderProps {
  value: string;
  onChange: (newExpression: string) => void;
}

const CronExpressionBuilder = ({ value, onChange }: CronExpressionBuilderProps) => {
  const [activeTab, setActiveTab] = useState('simple');
  const [expression, setExpression] = useState(value || '* * * * *');
  const [humanReadable, setHumanReadable] = useState('');
  
  // Parse cron expression
  const [minute, setMinute] = useState('*');
  const [hour, setHour] = useState('*');
  const [dayOfMonth, setDayOfMonth] = useState('*');
  const [month, setMonth] = useState('*');
  const [dayOfWeek, setDayOfWeek] = useState('*');

  // Simple patterns
  const [simplePattern, setSimplePattern] = useState('hourly');
  
  // Prevent update loops with refs
  const isInternalUpdate = useRef(false);

  // Common patterns
  const simplePatterns = [
    { value: 'hourly', label: 'Hourly', cron: '0 * * * *' },
    { value: 'daily', label: 'Daily (midnight)', cron: '0 0 * * *' },
    { value: 'daily-noon', label: 'Daily (noon)', cron: '0 12 * * *' },
    { value: 'weekly', label: 'Weekly (Sunday)', cron: '0 0 * * 0' },
    { value: 'monthly', label: 'Monthly (1st)', cron: '0 0 1 * *' },
    { value: 'quarterly', label: 'Quarterly', cron: '0 0 1 1,4,7,10 *' },
    { value: 'yearly', label: 'Yearly (Jan 1)', cron: '0 0 1 1 *' },
    { value: 'weekdays', label: 'Weekdays (9 AM)', cron: '0 9 * * 1-5' },
  ];

  // Minutes options (0-59)
  const minuteOptions = [
    { value: '*', label: 'Every minute' },
    { value: '*/5', label: 'Every 5 minutes' },
    { value: '*/10', label: 'Every 10 minutes' },
    { value: '*/15', label: 'Every 15 minutes' },
    { value: '*/30', label: 'Every 30 minutes' },
    { value: '0', label: 'At the start of the hour' },
    { value: '30', label: 'At 30 minutes past the hour' },
  ];

  // Hours options (0-23)
  const hourOptions = [
    { value: '*', label: 'Every hour' },
    { value: '*/2', label: 'Every 2 hours' },
    { value: '*/3', label: 'Every 3 hours' },
    { value: '*/4', label: 'Every 4 hours' },
    { value: '*/6', label: 'Every 6 hours' },
    { value: '*/12', label: 'Every 12 hours' },
    { value: '0', label: 'At midnight' },
    { value: '12', label: 'At noon' },
  ];

  // Day of Month options (1-31)
  const dayOfMonthOptions = [
    { value: '*', label: 'Every day' },
    { value: '1', label: 'First day of month' },
    { value: '15', label: 'Middle of month (15th)' },
    { value: 'L', label: 'Last day of month' },
  ];

  // Month options (1-12)
  const monthOptions = [
    { value: '*', label: 'Every month' },
    { value: '*/3', label: 'Every quarter' },
    { value: '*/6', label: 'Every 6 months' },
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  // Day of Week options (0-6, where 0 is Sunday)
  const dayOfWeekOptions = [
    { value: '*', label: 'Every day' },
    { value: '1-5', label: 'Weekdays' },
    { value: '0,6', label: 'Weekends' },
    { value: '1', label: 'Monday' },
    { value: '2', label: 'Tuesday' },
    { value: '3', label: 'Wednesday' },
    { value: '4', label: 'Thursday' },
    { value: '5', label: 'Friday' },
  ];

  // Parse a cron string into component parts
  const parseCronExpression = (cronString: string) => {
    try {
      const parts = cronString.trim().split(' ');
      if (parts.length === 5) {
        setMinute(parts[0]);
        setHour(parts[1]);
        setDayOfMonth(parts[2]);
        setMonth(parts[3]);
        setDayOfWeek(parts[4]);
        
        // Check if it matches any of our predefined patterns
        const matchedPattern = simplePatterns.find(pattern => pattern.cron === cronString);
        if (matchedPattern) {
          setSimplePattern(matchedPattern.value);
          setActiveTab('simple');
        } else {
          setActiveTab('advanced');
        }
        
        // Generate readable description
        try {
          const readableDesc = generateReadableDescription(parts[0], parts[1], parts[2], parts[3], parts[4]);
          setHumanReadable(readableDesc);
        } catch (e) {
          setHumanReadable('Invalid cron expression');
        }
      } else {
        setHumanReadable('Invalid cron expression format');
      }
    } catch (e) {
      setHumanReadable('Error parsing cron expression');
    }
  };

  // Parse cron expression when value changes from parent
  useEffect(() => {
    // Skip if this was triggered by our own internal update
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false;
      return;
    }
    
    if (value && value !== expression) {
      setExpression(value);
      parseCronExpression(value);
    }
  }, [value, simplePatterns]);

  // Update cron expression when any component changes
  useEffect(() => {
    const newExpression = `${minute} ${hour} ${dayOfMonth} ${month} ${dayOfWeek}`;
    
    // Only update if the expression has changed from our current internal state
    if (newExpression !== expression) {
      setExpression(newExpression);
      
      // Generate human-readable description
      const readableDescription = generateReadableDescription(minute, hour, dayOfMonth, month, dayOfWeek);
      setHumanReadable(readableDescription);
      
      // Signal that the next value change is coming from us
      isInternalUpdate.current = true;
      
      // Call the parent's onChange handler
      onChange(newExpression);
    }
  }, [minute, hour, dayOfMonth, month, dayOfWeek]);

  // Handle simple pattern selection
  const handleSimplePatternChange = (pattern: string) => {
    setSimplePattern(pattern);
    const selectedPattern = simplePatterns.find(p => p.value === pattern);
    if (selectedPattern) {
      const parts = selectedPattern.cron.split(' ');
      setMinute(parts[0]);
      setHour(parts[1]);
      setDayOfMonth(parts[2]);
      setMonth(parts[3]);
      setDayOfWeek(parts[4]);
    }
  };

  // Handle direct expression input
  const handleExpressionChange = (newExpression: string) => {
    setExpression(newExpression);
    
    // Parse the expression to update all component parts
    parseCronExpression(newExpression);
    
    // Call the parent's onChange handler
    isInternalUpdate.current = true;
    onChange(newExpression);
  };

  // Generate human-readable description
  const generateReadableDescription = (min: string, hr: string, dom: string, mon: string, dow: string) => {
    // Check for common patterns first
    const patternCron = `${min} ${hr} ${dom} ${mon} ${dow}`;
    const matchedPattern = simplePatterns.find(pattern => pattern.cron === patternCron);
    
    if (matchedPattern) {
      return matchedPattern.label;
    }
    
    // Build a readable description
    let desc = "Runs ";
    
    // Time of day (minute and hour)
    if (min === '*' && hr === '*') {
      desc += "every minute";
    } else if (min === '0' && hr === '*') {
      desc += "at the start of every hour";
    } else if (min.startsWith('*/')) {
      const interval = min.substring(2);
      desc += `every ${interval} minutes`;
    } else if (hr === '*') {
      desc += `at minute ${min} of every hour`;
    } else if (min === '0') {
      if (hr === '0') {
        desc += "at midnight";
      } else if (hr === '12') {
        desc += "at noon";
      } else {
        desc += `at ${hr}:00`;
      }
    } else {
      desc += `at ${hr}:${min.padStart(2, '0')}`;
    }
    
    // Day constraints
    if (dow !== '*') {
      if (dow === '1-5') {
        desc += " on weekdays";
      } else if (dow === '0,6') {
        desc += " on weekends";
      } else {
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        if (dow.includes(',')) {
          const dayList = dow.split(',').map(d => days[parseInt(d)]);
          desc += ` on ${dayList.join(', ')}`;
        } else {
          desc += ` on ${days[parseInt(dow)]}`;
        }
      }
    }
    
    // Month and day of month
    if (mon !== '*') {
      const months = ["January", "February", "March", "April", "May", "June", 
                      "July", "August", "September", "October", "November", "December"];
      if (mon.includes(',')) {
        const monthList = mon.split(',').map(m => months[parseInt(m) - 1]);
        desc += ` in ${monthList.join(', ')}`;
      } else if (mon.startsWith('*/')) {
        const interval = mon.substring(2);
        desc += ` every ${interval} months`;
      } else {
        desc += ` in ${months[parseInt(mon) - 1]}`;
      }
    }
    
    if (dom !== '*' && dom !== '?') {
      if (dom === 'L') {
        desc += " on the last day of the month";
      } else if (dom.startsWith('*/')) {
        const interval = dom.substring(2);
        desc += ` every ${interval} days`;
      } else {
        desc += ` on the ${dom}${getDaySuffix(parseInt(dom))} day`;
      }
    }
    
    return desc;
  };

  // Get day suffix (1st, 2nd, 3rd, etc.)
  const getDaySuffix = (day: number) => {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  };

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-2">
          <TabsTrigger value="simple">Simple</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>
        
        <TabsContent value="simple" className="space-y-4 mt-2">
          <div className="grid grid-cols-1 gap-2">
            <Label>Common Schedules</Label>
            <div className="flex flex-wrap gap-2">
              {simplePatterns.map((pattern) => (
                <Badge 
                  key={pattern.value} 
                  variant={simplePattern === pattern.value ? "default" : "outline"}
                  className="text-white bg-blue-500 hover:bg-blue-600 active:to-blue-950 cursor-pointer"
                  onClick={() => handleSimplePatternChange(pattern.value)}
                >
                  {pattern.label}
                </Badge>
              ))}
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="advanced" className="space-y-4 mt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Minute</Label>
              <select 
                value={minute} 
                onChange={(e) => setMinute(e.target.value)}
                className="block w-full p-2 border rounded mt-1"
              >
                {minuteOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
                {!minuteOptions.some(opt => opt.value === minute) && (
                  <option value={minute}>{minute} (Custom)</option>
                )}
              </select>
            </div>
            
            <div>
              <Label>Hour</Label>
              <select 
                value={hour} 
                onChange={(e) => setHour(e.target.value)}
                className="block w-full p-2 border rounded mt-1"
              >
                {hourOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
                {!hourOptions.some(opt => opt.value === hour) && (
                  <option value={hour}>{hour} (Custom)</option>
                )}
              </select>
            </div>
            
            <div>
              <Label>Day of Month</Label>
              <select 
                value={dayOfMonth} 
                onChange={(e) => setDayOfMonth(e.target.value)}
                className="block w-full p-2 border rounded mt-1"
              >
                {dayOfMonthOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
                {!dayOfMonthOptions.some(opt => opt.value === dayOfMonth) && (
                  <option value={dayOfMonth}>{dayOfMonth} (Custom)</option>
                )}
              </select>
            </div>
            
            <div>
              <Label>Month</Label>
              <select 
                value={month} 
                onChange={(e) => setMonth(e.target.value)}
                className="block w-full p-2 border rounded mt-1"
              >
                {monthOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
                {!monthOptions.some(opt => opt.value === month) && (
                  <option value={month}>{month} (Custom)</option>
                )}
              </select>
            </div>
            
            <div>
              <Label>Day of Week</Label>
              <select 
                value={dayOfWeek} 
                onChange={(e) => setDayOfWeek(e.target.value)}
                className="block w-full p-2 border rounded mt-1"
              >
                {dayOfWeekOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
                {!dayOfWeekOptions.some(opt => opt.value === dayOfWeek) && (
                  <option value={dayOfWeek}>{dayOfWeek} (Custom)</option>
                )}
              </select>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      
      <div className="space-y-2">
        <div className="flex justify-between">
          <Label>Cron Expression</Label>
          <span className="text-sm text-muted-foreground">
            minute hour day-of-month month day-of-week
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input 
            type="text"
            value={expression}
            onChange={(e) => handleExpressionChange(e.target.value)}
            className="w-full p-2 bg-muted rounded text-sm font-mono"
          />
        </div>
      </div>
      
      {humanReadable && (
        <div className="bg-green-50 p-3 rounded border border-green-200">
          <p className="text-green-700 text-sm font-medium">{humanReadable}</p>
        </div>
      )}
    </div>
  );
};

export default CronExpressionBuilder;