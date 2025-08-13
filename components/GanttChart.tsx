import React, { useMemo } from 'react';
import type { ProjectTask } from '../types';

const MONTH_NAMES = ["Thg 1", "Thg 2", "Thg 3", "Thg 4", "Thg 5", "Thg 6", "Thg 7", "Thg 8", "Thg 9", "Thg 10", "Thg 11", "Thg 12"];
const COLORS = [
  'bg-emerald-500', 'bg-sky-500', 'bg-fuchsia-500', 'bg-rose-500', 
  'bg-amber-500', 'bg-indigo-500', 'bg-pink-500', 'bg-cyan-500'
];

const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

interface GanttChartProps {
  tasks: ProjectTask[];
}

const GanttChart: React.FC<GanttChartProps> = ({ tasks }) => {
  const { projectStartDate, projectEndDate, totalDays, months } = useMemo(() => {
    if (tasks.length === 0) {
      const today = new Date();
      const month = today.getMonth();
      const year = today.getFullYear();
      const daysInMonth = getDaysInMonth(year, month);
       return { 
         projectStartDate: new Date(year, month, 1), 
         projectEndDate: new Date(year, month, daysInMonth), 
         totalDays: daysInMonth, 
         months: [{ name: `${MONTH_NAMES[month]} ${year}`, days: daysInMonth }]
       };
    }

    const startDates = tasks.map(t => new Date(t.startDate));
    const endDates = tasks.map(t => new Date(t.endDate));
    
    const projectStartDate = new Date(Math.min(...startDates.map(d => d.getTime())));
    const projectEndDate = new Date(Math.max(...endDates.map(d => d.getTime())));
    
    projectEndDate.setDate(projectEndDate.getDate() + 5);

    const totalDays = Math.ceil((projectEndDate.getTime() - projectStartDate.getTime()) / (1000 * 3600 * 24));

    const months = [];
    let currentDate = new Date(projectStartDate);
    currentDate.setDate(1); 
    while (currentDate <= projectEndDate) {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const daysInMonth = getDaysInMonth(year, month);
      months.push({ name: `${MONTH_NAMES[month]} ${year}`, days: daysInMonth });
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    return { projectStartDate, projectEndDate, totalDays, months };
  }, [tasks]);

  if (tasks.length === 0) {
    return <div className="p-10 text-center text-gray-400 bg-gray-800/50 rounded-lg border border-gray-700">Không có công việc nào để hiển thị.</div>;
  }

  return (
    <div className="w-full overflow-x-auto bg-gray-800/50 p-4 rounded-lg">
      <div className="gantt-chart min-w-[1200px]">
        {/* Timeline Header */}
        <div className="grid grid-cols-[250px_1fr] sticky top-0 bg-gray-800/50 z-10 pb-2 border-b-2 border-gray-700">
          <div className="font-semibold text-gray-400 pl-2">Công Việc / Người Phụ Trách</div>
          <div className="relative grid" style={{ gridTemplateColumns: `repeat(${totalDays}, minmax(0, 1fr))` }}>
            {months.map((month) => {
               const monthDate = new Date(month.name.split(' ')[1], MONTH_NAMES.indexOf(month.name.split(' ')[0]));
               let offsetDays = (monthDate.getTime() - projectStartDate.getTime()) / (1000 * 3600 * 24);
               if (offsetDays < 0) offsetDays = 0;
              
               return (
                <div key={month.name} className="text-center font-semibold text-xs text-gray-500 border-l border-gray-700" style={{ position: 'absolute', left: `${(offsetDays/totalDays) * 100}%`, width: `${(month.days/totalDays) * 100}%` }}>
                  {month.name}
                </div>
               );
            })}
          </div>
        </div>

        {/* Task Rows */}
        <div className="grid grid-cols-[250px_1fr] gap-y-1 mt-2">
          {tasks.map((task) => {
            const taskStartDate = new Date(task.startDate);
            const taskEndDate = new Date(task.endDate);

            const startDay = Math.max(0, Math.floor((taskStartDate.getTime() - projectStartDate.getTime()) / (1000 * 3600 * 24)));
            const durationDays = Math.ceil((taskEndDate.getTime() - taskStartDate.getTime()) / (1000 * 3600 * 24)) + 1;
            
            const color = COLORS[task.id % COLORS.length];

            return (
              <React.Fragment key={task.id}>
                <div className="text-sm font-medium text-gray-200 truncate pl-2 py-2.5">
                  {task.name}
                  <div className="text-xs text-gray-400 font-normal">{task.owner}</div>
                </div>
                <div className="relative py-1" style={{ gridColumn: '2 / -1'}}>
                  <div className="h-full relative">
                     <div
                        title={`${task.name}\n${task.startDate} to ${task.endDate}`}
                        className={`absolute ${color} h-8 rounded-md opacity-90 hover:opacity-100 transition-all flex items-center px-2 shadow-lg hover:scale-y-105`}
                        style={{
                          left: `${(startDay / totalDays) * 100}%`,
                          width: `${(durationDays / totalDays) * 100}%`,
                        }}
                     >
                        <span className="text-white text-xs font-semibold truncate hidden sm:inline">{task.name}</span>
                     </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GanttChart;