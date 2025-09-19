'use client';

import { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  Wrench, 
  AlertTriangle, 
  CheckCircle2, 
  Plus,
  Filter,
  Search,
  MapPin,
  User
} from 'lucide-react';

interface MaintenanceTask {
  id: string;
  assetId: string;
  assetName: string;
  assetType: string;
  location: string;
  assignedTo: string | null;
  taskType: 'routine' | 'repair' | 'inspection' | 'calibration';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'scheduled' | 'in_progress' | 'completed' | 'overdue';
  scheduledDate: string;
  dueDate: string;
  description: string;
  estimatedDuration: number; // in hours
  actualDuration?: number;
  notes?: string;
}

export default function MaintenanceScheduler() {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'in_progress' | 'completed' | 'overdue'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Generate sample maintenance tasks
    const sampleTasks: MaintenanceTask[] = [
      {
        id: '1',
        assetId: 'asset-1',
        assetName: 'Toyota Hilux #001',
        assetType: 'vehicle',
        location: 'Warehouse A',
        assignedTo: 'Maintenance Crew 1',
        taskType: 'routine',
        priority: 'medium',
        status: 'scheduled',
        scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Regular oil change and filter replacement',
        estimatedDuration: 2
      },
      {
        id: '2',
        assetId: 'asset-2',
        assetName: 'Dell Latitude Laptop',
        assetType: 'laptop',
        location: 'Office Building',
        assignedTo: 'IT Support Team',
        taskType: 'inspection',
        priority: 'high',
        status: 'in_progress',
        scheduledDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Hardware inspection and software updates',
        estimatedDuration: 4,
        actualDuration: 2
      },
      {
        id: '3',
        assetId: 'asset-3',
        assetName: 'Drill Set Alpha',
        assetType: 'tool',
        location: 'Construction Site Alpha',
        assignedTo: 'Maintenance Crew 2',
        taskType: 'repair',
        priority: 'urgent',
        status: 'overdue',
        scheduledDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Replace worn drill bits and calibrate torque settings',
        estimatedDuration: 1
      },
      {
        id: '4',
        assetId: 'asset-4',
        assetName: 'Temperature Sensor #5',
        assetType: 'sensor',
        location: 'Storage Facility',
        assignedTo: 'Field Team Alpha',
        taskType: 'calibration',
        priority: 'low',
        status: 'completed',
        scheduledDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Calibrate temperature readings and replace battery',
        estimatedDuration: 1,
        actualDuration: 0.5,
        notes: 'Completed ahead of schedule. All readings within tolerance.'
      }
    ];

    setTasks(sampleTasks);
    setLoading(false);
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in_progress': return 'text-blue-600 bg-blue-100';
      case 'scheduled': return 'text-gray-600 bg-gray-100';
      case 'overdue': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTaskTypeIcon = (type: string) => {
    switch (type) {
      case 'routine': return <Calendar className="w-4 h-4" />;
      case 'repair': return <Wrench className="w-4 h-4" />;
      case 'inspection': return <CheckCircle2 className="w-4 h-4" />;
      case 'calibration': return <AlertTriangle className="w-4 h-4" />;
      default: return <Wrench className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredTasks = tasks.filter(task => {
    const matchesFilter = filter === 'all' || task.status === filter;
    const matchesSearch = task.assetName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.location.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusCounts = () => {
    return {
      total: tasks.length,
      scheduled: tasks.filter(t => t.status === 'scheduled').length,
      in_progress: tasks.filter(t => t.status === 'in_progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      overdue: tasks.filter(t => t.status === 'overdue').length
    };
  };

  const statusCounts = getStatusCounts();

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-blue-600" />
            Maintenance Scheduler
          </h2>
          <p className="text-gray-600">Schedule and track asset maintenance tasks</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" />
          Schedule Task
        </button>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{statusCounts.total}</p>
            <p className="text-sm text-gray-600">Total Tasks</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-600">{statusCounts.scheduled}</p>
            <p className="text-sm text-gray-600">Scheduled</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-200 bg-blue-50">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{statusCounts.in_progress}</p>
            <p className="text-sm text-blue-600">In Progress</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-green-200 bg-green-50">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{statusCounts.completed}</p>
            <p className="text-sm text-green-600">Completed</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-red-200 bg-red-50">
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{statusCounts.overdue}</p>
            <p className="text-sm text-red-600">Overdue</p>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search tasks, assets, or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <div className="flex gap-2">
          {(['all', 'scheduled', 'in_progress', 'completed', 'overdue'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Maintenance Tasks</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {filteredTasks.map((task) => (
            <div key={task.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="text-gray-600">
                      {getTaskTypeIcon(task.taskType)}
                    </div>
                    <h4 className="font-semibold text-gray-900">{task.assetName}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(task.priority)}`}>
                      {task.priority.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 mb-3">{task.description}</p>
                  
                  <div className="flex items-center gap-6 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{task.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      <span>{task.assignedTo || 'Unassigned'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{task.estimatedDuration}h estimated</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right text-sm text-gray-500">
                  <div className="mb-1">
                    <span className="font-medium">Scheduled:</span> {formatDate(task.scheduledDate)} at {formatTime(task.scheduledDate)}
                  </div>
                  <div>
                    <span className="font-medium">Due:</span> {formatDate(task.dueDate)}
                  </div>
                  {task.actualDuration && (
                    <div className="text-green-600">
                      <span className="font-medium">Completed in:</span> {task.actualDuration}h
                    </div>
                  )}
                </div>
              </div>
              
              {task.notes && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-800">
                    <span className="font-medium">Notes:</span> {task.notes}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}








