'use client';

import { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import PerformanceWidget from './PerformanceWidget';
import FinancialWidget from './FinancialDataWidget';
import MarketGainersWidget from './MarketGainersWidget';

export default function WidgetContainer() {
  const [widgets, setWidgets] = useState([
    { id: 'performance', type: 'performance', symbol: 'IBM' },
    { id: 'financial', type: 'financial', symbol: 'IBM' },
    { id: 'gainers', type: 'gainers' }
  ]);

  const reorder = (list: any[], startIndex: number, endIndex: number) => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result;
  };

  const onDragEnd = (res: any) => {
    if (!res.destination) return;
    setWidgets(reorder(widgets, res.source.index, res.destination.index));
  };

  const removeWidget = (id: string) => {
    setWidgets(prev => prev.filter(w => w.id !== id));
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="widgets">
        {(provided) => (
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
            {...provided.droppableProps}
            ref={provided.innerRef}
          >
            {widgets.map((w, index) => (
              <Draggable key={w.id} draggableId={w.id} index={index}>
                {(drag) => (
                  <div
                    ref={drag.innerRef}
                    {...drag.draggableProps}
                    {...drag.dragHandleProps}
                    className="bg-slate-800 rounded-xl p-4 shadow-xl border border-slate-700"
                  >
                    {w.type === 'performance' && (
                      <PerformanceWidget symbol={w.symbol} remove={() => removeWidget(w.id)} />
                    )}
                    
                    {w.type === 'financial' && (
                      <FinancialWidget symbol={w.symbol} remove={() => removeWidget(w.id)} />
                    )}

                    {w.type === 'gainers' && (
                      <MarketGainersWidget remove={() => removeWidget(w.id)} />
                    )}
                  </div>
                )}
              </Draggable>
            ))}

            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
