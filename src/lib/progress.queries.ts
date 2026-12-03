import { queryOptions } from "@tanstack/react-query";
import { listStudents, studentStatus, teacherStatus, getDashboard } from "./progress.functions";
export const studentListOptions = queryOptions({ queryKey: ["student-list"], queryFn: () => listStudents(), staleTime: 0 });
export const studentStatusOptions = queryOptions({ queryKey: ["selected-student"], queryFn: () => studentStatus(), staleTime: 0 });
export const teacherStatusOptions = queryOptions({ queryKey: ["teacher-status"], queryFn: () => teacherStatus(), staleTime: 0 });
export const dashboardOptions = queryOptions({ queryKey: ["teacher-dashboard"], queryFn: () => getDashboard(), staleTime: 0 });
