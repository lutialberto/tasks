/**
 * Crea una fecha local desde una cadena YYYY-MM-DD evitando problemas de zona horaria
 */
const createLocalDate = (dateString: string): Date => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day); // month - 1 porque los meses van de 0-11
};

import { RangeWindowConfig } from '../models/task';

export interface PeriodInfo {
  start: string; // YYYY-MM-DD
  end: string;   // YYYY-MM-DD
}

export interface RangeInfo {
  rangeStart: string; // YYYY-MM-DD
  rangeEnd: string;   // YYYY-MM-DD
  isInRange: boolean;
  daysLeft: number;
  status: 'waiting' | 'available' | 'warning' | 'alert' | 'completed' | 'completedOutOfRange';
  completedInRange: boolean;
  bestCompletedDate?: string; // La mejor fecha seleccionada para mostrar
}

/**
 * Calcula el período actual basado en la configuración
 */
export const getCurrentPeriod = (config: RangeWindowConfig, date: string): PeriodInfo => {
  const currentDate = createLocalDate(date);
  const periodLength = config.periodLength || 1;
  
  switch (config.periodType) {
    case 'weekly': {
      const startOfWeek = new Date(currentDate);
      const dayOfWeek = startOfWeek.getDay(); // 0=domingo, 1=lunes, etc.
      
      // Empezar la semana en domingo (como en el calendario)
      startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + (7 * periodLength) - 1);
      
      return {
        start: startOfWeek.toISOString().split('T')[0],
        end: endOfWeek.toISOString().split('T')[0]
      };
    }
    
    case 'monthly': {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      
      // Calcular el mes base considerando periodLength
      const baseMonth = Math.floor(month / periodLength) * periodLength;
      
      const startDate = new Date(year, baseMonth, 1);
      const endDate = new Date(year, baseMonth + periodLength, 0); // Último día del período
      
      return {
        start: startDate.toISOString().split('T')[0],
        end: endDate.toISOString().split('T')[0]
      };
    }
    
    case 'quarterly': {
      const year = currentDate.getFullYear();
      const quarter = Math.floor(currentDate.getMonth() / 3);
      
      const startDate = new Date(year, quarter * 3, 1);
      const endDate = new Date(year, quarter * 3 + 3, 0);
      
      return {
        start: startDate.toISOString().split('T')[0],
        end: endDate.toISOString().split('T')[0]
      };
    }
    
    case 'yearly': {
      const year = currentDate.getFullYear();
      
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31);
      
      return {
        start: startDate.toISOString().split('T')[0],
        end: endDate.toISOString().split('T')[0]
      };
    }
  }
};

/**
 * Calcula el rango específico dentro del período
 */
export const getCurrentRange = (config: RangeWindowConfig, date: string): { start: string; end: string } => {
  const period = getCurrentPeriod(config, date);
  const periodStart = createLocalDate(period.start);
  
  if (config.periodType === 'weekly') {
    // Para períodos semanales, startDay y endDay son días de la semana (1=domingo, 2=lunes, etc.)
    const rangeStartDate = new Date(periodStart);
    rangeStartDate.setDate(periodStart.getDate() + config.startDay - 1);
    
    const rangeEndDate = new Date(periodStart);
    rangeEndDate.setDate(periodStart.getDate() + config.endDay - 1);
    
    return {
      start: rangeStartDate.toISOString().split('T')[0],
      end: rangeEndDate.toISOString().split('T')[0]
    };
  } else {
    // Para otros períodos (mensual, etc.), usar la lógica original
    const rangeStartDate = new Date(periodStart);
    rangeStartDate.setDate(periodStart.getDate() + config.startDay - 1);
    
    const rangeEndDate = new Date(periodStart);
    rangeEndDate.setDate(periodStart.getDate() + config.endDay - 1);
    
    // Asegurarse de que no exceda el período
    const periodEndDate = createLocalDate(period.end);
    if (rangeEndDate > periodEndDate) {
      rangeEndDate.setTime(periodEndDate.getTime());
    }
    
    return {
      start: rangeStartDate.toISOString().split('T')[0],
      end: rangeEndDate.toISOString().split('T')[0]
    };
  }
};

/** * Verifica si una fecha específica está dentro del rango configurado
 */
export const isDateInConfiguredRange = (
  config: RangeWindowConfig,
  dateToCheck: string,
  referenceDate: string = dateToCheck
): boolean => {
  const checkDate = createLocalDate(dateToCheck);
  const range = getCurrentRange(config, referenceDate);
  const rangeStart = createLocalDate(range.start);
  const rangeEnd = createLocalDate(range.end);
  
  return checkDate >= rangeStart && checkDate <= rangeEnd;
};

/** * Verifica si estamos dentro del rango
 */
export const isInRange = (config: RangeWindowConfig, date: string): boolean => {
  const range = getCurrentRange(config, date);
  const currentDate = createLocalDate(date);
  const rangeStart = createLocalDate(range.start);
  const rangeEnd = createLocalDate(range.end);
  
  return currentDate >= rangeStart && currentDate <= rangeEnd;
};

/**
 * Calcula días restantes en el rango actual
 */
export const daysLeftInRange = (config: RangeWindowConfig, date: string): number => {
  const range = getCurrentRange(config, date);
  const currentDate = createLocalDate(date);
  const rangeEnd = createLocalDate(range.end);
  
  if (currentDate > rangeEnd) {
    return 0; // Rango ya pasó
  }
  
  const timeDiff = rangeEnd.getTime() - currentDate.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
  
  return Math.max(0, daysDiff);
};

/**
 * Verifica si se completó en el período actual
 */
export const isCompletedInCurrentPeriod = (
  config: RangeWindowConfig,
  lastCompleted: string | undefined,
  currentDate: string
): boolean => {
  if (!lastCompleted) {
    return false;
  }
  
  const period = getCurrentPeriod(config, currentDate);
  const completedDate = createLocalDate(lastCompleted);
  const periodStart = createLocalDate(period.start);
  const periodEnd = createLocalDate(period.end);
  
  return completedDate >= periodStart && completedDate <= periodEnd;
};

/**
 * Selecciona la mejor fecha de completado para mostrar en el dashboard
 * Prioriza fechas dentro del rango, luego la más antigua
 */
export const selectBestCompletedDate = (
  config: RangeWindowConfig,
  completedDates: string[],
  currentDate: string
): string | undefined => {
  if (completedDates.length === 0) {
    return undefined;
  }

  // Filtrar solo las fechas del período actual
  const currentPeriodDates = completedDates.filter(date => 
    isCompletedInCurrentPeriod(config, date, currentDate)
  );

  if (currentPeriodDates.length === 0) {
    return undefined;
  }

  // Separar fechas dentro y fuera del rango
  const datesInRange = currentPeriodDates.filter(date => 
    isDateInConfiguredRange(config, date, currentDate)
  );
  
  const datesOutOfRange = currentPeriodDates.filter(date => 
    !isDateInConfiguredRange(config, date, currentDate)
  );

  // Prioridad: si hay fechas dentro del rango, tomar la primera (más antigua)
  if (datesInRange.length > 0) {
    return datesInRange.sort((a, b) => a.localeCompare(b))[0];
  }

  // Si no hay fechas dentro del rango, tomar la primera fuera del rango
  if (datesOutOfRange.length > 0) {
    return datesOutOfRange.sort((a, b) => a.localeCompare(b))[0];
  }

  return undefined;
};

/**
 * Calcula información completa del rango
 */
export const calculateRangeInfo = (
  config: RangeWindowConfig,
  completedDates: string[], // Cambiado de lastCompleted a array de fechas
  currentDate: string
): RangeInfo => {
  const range = getCurrentRange(config, currentDate);
  const isInCurrentRange = isInRange(config, currentDate);
  const daysLeft = daysLeftInRange(config, currentDate);
  
  // Seleccionar la mejor fecha para mostrar
  const bestCompletedDate = selectBestCompletedDate(config, completedDates, currentDate);
  const isCompletedThisPeriod = bestCompletedDate !== undefined;
  
  let status: RangeInfo['status'];
  let completedInRange = false;
  
  if (isCompletedThisPeriod && bestCompletedDate) {
    // Verificar si la mejor fecha está dentro del rango configurado
    completedInRange = isDateInConfiguredRange(config, bestCompletedDate, currentDate);
    
    if (completedInRange) {
      status = 'completed';
    } else {
      status = 'completedOutOfRange';
    }
  } else if (!isInCurrentRange) {
    if (daysLeft === 0) {
      status = 'alert'; // Rango ya pasó
    } else {
      status = 'waiting'; // Aún no es tiempo
    }
  } else {
    // Estamos en el rango
    if (daysLeft <= 2) {
      status = 'warning'; // Quedan pocos días
    } else {
      status = 'available'; // Tiempo disponible
    }
  }
  
  return {
    rangeStart: range.start,
    rangeEnd: range.end,
    isInRange: isInCurrentRange,
    daysLeft,
    status,
    completedInRange,
    bestCompletedDate // Agregar la mejor fecha seleccionada
  };
};

/**
 * Obtiene el nombre del día de la semana
 */
const getDayName = (date: Date): string => {
  const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  return days[date.getDay()];
};

/**
 * Formatea información del rango para mostrar al usuario
 */
export const formatRangeMessage = (
  config: RangeWindowConfig,
  rangeInfo: RangeInfo
): string => {
  const { status, daysLeft, rangeStart, rangeEnd, bestCompletedDate } = rangeInfo;
  
  switch (status) {
    case 'completed':
      if (bestCompletedDate) {
        const completedDate = createLocalDate(bestCompletedDate);
        if (config.periodType === 'weekly') {
          return `✓ Completado el ${getDayName(completedDate)}`;
        } else {
          return `✓ Completado el ${completedDate.getDate()} ${getMonthName(completedDate.getMonth())}`;
        }
      }
      return '✓ Completado';
      
    case 'completedOutOfRange':
      if (bestCompletedDate) {
        const completedDate = createLocalDate(bestCompletedDate);
        if (config.periodType === 'weekly') {
          return `⚠️ ${getDayName(completedDate)} (fuera de rango)`;
        } else {
          return `⚠️ ${completedDate.getDate()} ${getMonthName(completedDate.getMonth())} (fuera de rango)`;
        }
      }
      return '⚠️ Fuera de rango';
      
    case 'waiting':
      const startDate = createLocalDate(rangeStart);
      const endDate = createLocalDate(rangeEnd);
      if (config.periodType === 'weekly') {
        return `Próximo: ${getDayName(startDate)}-${getDayName(endDate)}`;
      } else {
        return `Próximo período: ${startDate.getDate()}-${endDate.getDate()} ${getMonthName(startDate.getMonth())}`;
      }
      
    case 'available':
      return `Días disponibles: ${daysLeft}`;
      
    case 'warning':
      if (daysLeft === 0) {
        return '¡Último día!';
      }
      return `¡Quedan ${daysLeft} día${daysLeft === 1 ? '' : 's'}!`;
      
    case 'alert':
      const alertEndDate = createLocalDate(rangeEnd);
      if (config.periodType === 'weekly') {
        return `Vencido ${getDayName(alertEndDate)}`;
      } else {
        return `Vencido! ${alertEndDate.getDate()} ${getMonthName(alertEndDate.getMonth())}`;
      }
      
    default:
      return '';
  }
};

const getMonthName = (month: number): string => {
  const months = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
  ];
  return months[month];
};