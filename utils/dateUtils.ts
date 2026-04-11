export const formatDate = (dateString: string): string => {
  // Parse the date string manually to avoid timezone issues
  const [year, month, day] = dateString.split('-').map(num => parseInt(num, 10));
  const date = new Date(year, month - 1, day); // month is 0-indexed
  return date.toLocaleDateString('es-ES', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

export const getCurrentDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const daysBetweenDates = (fromDate: string, toDate: string): number => {
  const [fromYear, fromMonth, fromDay] = fromDate.split('-').map(num => parseInt(num, 10));
  const [toYear, toMonth, toDay] = toDate.split('-').map(num => parseInt(num, 10));
  
  const from = new Date(fromYear, fromMonth - 1, fromDay);
  const to = new Date(toYear, toMonth - 1, toDay);
  
  const diffTime = to.getTime() - from.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};