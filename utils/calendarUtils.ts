import Task from '../models/task';
import TASK_TYPES from '../models/taskType';

export const generateCalendarData = (tasks: Task[]) => {
  const markedDates: any = {};
  
  tasks.forEach(task => {
    if (!markedDates[task.date]) {
      markedDates[task.date] = {
        dots: [],
        marked: true
      };
    }
    
    // Ahora cada tarea tiene solo un tipo
    task.types.forEach(typeId => {
      const taskType = TASK_TYPES.find(t => t.id === typeId);
      if (taskType && !markedDates[task.date].dots.find((dot: any) => dot.color === taskType.color)) {
        markedDates[task.date].dots.push({
          color: taskType.color
        });
      }
    });
  });
  
  return markedDates;
};