import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Calendar, Edit2, Trash2, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Task } from '@/pages/Dashboard';

interface TaskCardProps {
  task: Task;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (status: Task['status']) => void;
}

const statusConfig = {
  pending: { label: 'Pending', icon: AlertCircle, color: 'bg-info/10 text-info border-info/20' },
  in_progress: { label: 'In Progress', icon: Clock, color: 'bg-warning/10 text-warning border-warning/20' },
  completed: { label: 'Completed', icon: CheckCircle2, color: 'bg-success/10 text-success border-success/20' },
};

const priorityConfig = {
  low: { label: 'Low', color: 'bg-muted text-muted-foreground border-muted' },
  medium: { label: 'Medium', color: 'bg-warning/10 text-warning border-warning/20' },
  high: { label: 'High', color: 'bg-destructive/10 text-destructive border-destructive/20' },
};

export function TaskCard({ task, index, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const status = statusConfig[task.status];
  const priority = priorityConfig[task.priority];
  const StatusIcon = status.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
    >
      <Card className="bg-secondary/30 border-border/50 hover:border-primary/30 transition-all duration-300 group">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className={`p-1.5 rounded-lg ${status.color} transition-colors cursor-pointer`}>
                      <StatusIcon className="w-4 h-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuItem onClick={() => onStatusChange('pending')}>
                      <AlertCircle className="w-4 h-4 mr-2 text-info" />
                      Pending
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onStatusChange('in_progress')}>
                      <Clock className="w-4 h-4 mr-2 text-warning" />
                      In Progress
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onStatusChange('completed')}>
                      <CheckCircle2 className="w-4 h-4 mr-2 text-success" />
                      Completed
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                <h3 className={`font-medium truncate ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                  {task.title}
                </h3>
              </div>
              
              {task.description && (
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {task.description}
                </p>
              )}
              
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className={priority.color}>
                  {priority.label}
                </Badge>
                
                {task.due_date && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    {format(new Date(task.due_date), 'MMM d, yyyy')}
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon"
                onClick={onEdit}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onDelete}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
