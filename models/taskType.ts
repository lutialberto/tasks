export type TaskTypeCode = "office" | "exercise" | "bath" | "tooth" | "sex" | "plant" | "cook" | "mom" | "dad" | "brother" | "shave" | "nails" | "hair" | "medication" | "study" | "workout" | "relax" | "social" | "hobby" | "errand" | "selfcare" | "hair" | "laverap" | "code" | "alcohol" | "rent" | "bills";

export type TaskType = {
  id: TaskTypeCode;
  name: string;
  color: string;
  icon: string;
};

const TASK_TYPES_2: Record<TaskTypeCode, TaskType> = {
  office: { id: 'office', name: 'Oficina', color: '#007AFF', icon: 'briefcase-outline' },
  exercise: { id: 'exercise', name: 'Ejercicio', color: '#34C759', icon: 'fitness-outline' },
  bath: { id: 'bath', name: 'Baño', color: '#FF9500', icon: 'water-outline' },
  tooth: { id: 'tooth', name: 'Diente', color: '#FF3B30', icon: 'medical-outline' },
  plant: { id: 'plant', name: 'Planta', color: '#FF2D92', icon: 'leaf-outline' },
  cook: { id: 'cook', name: 'Cocinar', color: '#5AC8FA', icon: 'restaurant-outline' },
  mom: { id: 'mom', name: 'Mama', color: '#FFCC00', icon: 'woman-outline' },
  dad: { id: 'dad', name: 'Papa', color: '#32CD32', icon: 'man-outline' },
  brother: { id: 'brother', name: 'Dogor', color: '#FF6347', icon: 'people-outline' },
  shave: { id: 'shave', name: 'Afeitar', color: '#8E8E93', icon: 'cut-sharp' },
  nails: { id: 'nails', name: 'Uñas', color: '#FF2D55', icon: 'footsteps' },
  hair: { id: 'hair', name: 'Cabello', color: '#AF52DE', icon: 'cut-sharp' },
  laverap: { id: 'laverap', name: 'Laverap', color: '#A52A2A', icon: 'shirt-outline' },
  code: { id: 'code', name: 'Programing', color: '#FFD700', icon: 'code-outline' },
  alcohol: { id: 'alcohol', name: 'Alcohol', color: '#8B0000', icon: 'wine-outline' },
  sex: { id: 'sex', name: 'Paja', color: '#AF52DE', icon: 'heart-outline' },
  rent: { id: 'rent', name: 'Alquiler', color: '#4A90E2', icon: 'home-outline' },
  bills: { id: 'bills', name: 'Cuentas', color: '#F5A623', icon: 'card-outline' },
};

const TASK_TYPES = Object.values(TASK_TYPES_2);

export default TASK_TYPES;