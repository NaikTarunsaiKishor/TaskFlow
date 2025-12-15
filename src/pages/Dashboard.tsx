import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { TaskList } from '@/components/dashboard/TaskList';
import { TaskDialog } from '@/components/dashboard/TaskDialog';
import { ProfileCard } from '@/components/dashboard/ProfileCard';
import { StatsCards } from '@/components/dashboard/StatsCards';
import { useToast } from '@/hooks/use-toast';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchTasks();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching profile:', error);
    } else if (data) {
      setProfile(data as Profile);
    }
  };

  const fetchTasks = async () => {
    if (!user) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch tasks',
        variant: 'destructive',
      });
    } else {
      setTasks((data as Task[]) || []);
    }
    setLoading(false);
  };

  const createTask = async (taskData: Partial<Task>) => {
    if (!user) return;

    const { data, error } = await supabase
      .from('tasks')
      .insert([{
        title: taskData.title!,
        description: taskData.description,
        status: taskData.status,
        priority: taskData.priority,
        due_date: taskData.due_date,
        user_id: user.id,
      }])
      .select()
      .single();

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to create task',
        variant: 'destructive',
      });
    } else {
      setTasks([data as Task, ...tasks]);
      toast({
        title: 'Success',
        description: 'Task created successfully',
      });
    }
  };

  const updateTask = async (id: string, taskData: Partial<Task>) => {
    const { data, error } = await supabase
      .from('tasks')
      .update(taskData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to update task',
        variant: 'destructive',
      });
    } else {
      setTasks(tasks.map(t => t.id === id ? (data as Task) : t));
      toast({
        title: 'Success',
        description: 'Task updated successfully',
      });
    }
  };

  const deleteTask = async (id: string) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete task',
        variant: 'destructive',
      });
    } else {
      setTasks(tasks.filter(t => t.id !== id));
      toast({
        title: 'Success',
        description: 'Task deleted successfully',
      });
    }
  };

  const updateProfile = async (profileData: Partial<Profile>) => {
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .update(profileData)
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      });
    } else {
      setProfile(data as Profile);
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsTaskDialogOpen(false);
    setEditingTask(null);
  };

  const handleTaskSubmit = async (taskData: Partial<Task>) => {
    if (editingTask) {
      await updateTask(editingTask.id, taskData);
    } else {
      await createTask(taskData);
    }
    handleDialogClose();
  };

  return (
    <DashboardLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-7xl mx-auto space-y-6"
      >
        {/* Welcome Header */}
        <div className="mb-2">
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}!
          </h1>
          <p className="text-muted-foreground mt-1">Here's an overview of your productivity</p>
        </div>

        {/* Profile & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ProfileCard 
            profile={profile} 
            onUpdate={updateProfile}
          />
          <div className="lg:col-span-2">
            <StatsCards tasks={tasks} />
          </div>
        </div>

        {/* Tasks Section */}
        <TaskList
          tasks={filteredTasks}
          loading={loading}
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          onStatusFilterChange={setStatusFilter}
          onPriorityFilterChange={setPriorityFilter}
          onCreateTask={() => setIsTaskDialogOpen(true)}
          onEditTask={handleEditTask}
          onDeleteTask={deleteTask}
          onUpdateTaskStatus={(id, status) => updateTask(id, { status })}
        />
      </motion.div>

      <TaskDialog
        open={isTaskDialogOpen}
        onOpenChange={handleDialogClose}
        onSubmit={handleTaskSubmit}
        editingTask={editingTask}
      />
    </DashboardLayout>
  );
}
