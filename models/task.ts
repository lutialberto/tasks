import { TaskTypeCode } from './taskType';

export default interface Task {
  id: string;
  date: string;
  types: TaskTypeCode[];
  timestamp: number;
}
