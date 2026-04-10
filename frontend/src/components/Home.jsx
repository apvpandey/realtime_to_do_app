import React, { useEffect, useState, useCallback, useRef } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import Column from '../components/Column';
import SearchBar from '../components/SearchBar'
import socket from '../socket';
import { fetchTasks, updateTask } from '../api';
import '../App.css';

const STATUSES = ['todo', 'in-progress', 'done'];

function Home() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [notification, setNotification] = useState(null);
  const notifTimer = useRef(null);

  const showNotif = useCallback((msg, type = 'info') => {
    setNotification({ msg, type });
    if (notifTimer.current) clearTimeout(notifTimer.current);
    notifTimer.current = setTimeout(() => setNotification(null), 3000);
  }, []);

  const loadTasks = useCallback(async (s = '', f = '') => {
    try {
      const params = {};
      if (s) params.search = s;
      if (f) params.status = f;
      const res = await fetchTasks(params);
      if (res.data.success) setTasks(res.data.data);
    } catch {
      showNotif('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotif]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('task:created', (task) => {
      setTasks((prev) => {
        if (prev.find((t) => t._id === task._id)) return prev;
        showNotif('New task added', 'success');
        return [...prev, task];
      });
    });

    socket.on('task:updated', (task) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? task : t))
      );
    });

    socket.on('task:deleted', ({ id }) => {
      setTasks((prev) => prev.filter((t) => t._id !== id));
      showNotif('Task removed', 'info');
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('task:created');
      socket.off('task:updated');
      socket.off('task:deleted');
    };
  }, [showNotif]);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    const newStatus = destination.droppableId;
    const task = tasks.find((t) => t._id === draggableId);
    if (!task) return;

    setTasks((prev) =>
      prev.map((t) =>
        t._id === draggableId ? { ...t, status: newStatus } : t
      )
    );

    try {
      await updateTask(draggableId, {
        status: newStatus,
        order: destination.index,
        clientUpdatedAt: task.updatedAt,
      });
    } catch (err) {
      setTasks((prev) =>
        prev.map((t) => (t._id === draggableId ? task : t))
      );
      showNotif('Failed to move task', 'error');
    }
  };

  const handleSearch = useCallback(
    (val) => {
      setSearch(val);
      loadTasks(val, statusFilter);
    },
    [loadTasks, statusFilter]
  );

  const handleFilter = useCallback(
    (val) => {
      setStatusFilter(val);
      loadTasks(search, val);
    },
    [loadTasks, search]
  );

  const handleCreate = useCallback((task) => {
    setTasks((prev) => {
      if (prev.find((t) => t._id === task._id)) return prev;
      return [...prev, task];
    });
    showNotif('Task created!', 'success');
  }, [showNotif]);

  const handleUpdate = useCallback((task) => {
    setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
  }, []);

  const handleDelete = useCallback((id) => {
    setTasks((prev) => prev.filter((t) => t._id !== id));
  }, []);

  const getColumnTasks = (status) => {
    return tasks
      .filter((t) => t.status === status)
      .sort((a, b) => a.order - b.order || new Date(a.createdAt) - new Date(b.createdAt));
  };

  return (
    <div className="">
      <header className="">
        <div className="header-left">
          <div className="logo">
            <span className="logo-text">To Do Task App</span>
          </div>
        </div>
        <div className="header-right">
          <span className="task-total">{tasks.length} Total tasks</span>
        </div>
      </header>

  
        <SearchBar
          onSearch={handleSearch}
          onFilter={handleFilter}
          activeFilter={statusFilter}
        />

      {notification && (
        <div className={`notification notif-${notification.type}`}>
          {notification.msg}
        </div>
      )}

      {loading ? (
        <div className="loading-screen">
          <div className="spinner" />
          <p>Loading tasks...</p>
        </div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="board">
            {STATUSES.map((status) => (
              <Column
                key={status}
                status={status}
                tasks={getColumnTasks(status)}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
                onCreate={handleCreate}
              />
            ))}
          </div>
        </DragDropContext>
      )}
    </div>
  );
}

export default Home;
