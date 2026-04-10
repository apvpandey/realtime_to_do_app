import React, { useState } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import { createTask } from '../api';

const COLUMN_CONFIG = {
  todo: { label: 'Todo', emoji: '📋', color: '#6366f1', bg: '#eef2ff' },
  'in-progress': { label: 'In Progress', emoji: '⚡', color: '#f59e0b', bg: '#fffbeb' },
  done: { label: 'Done', emoji: '✅', color: '#10b981', bg: '#ecfdf5' },
};

export default function Column({ status, tasks, onUpdate, onDelete, onCreate }) {
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const config = COLUMN_CONFIG[status];

  const handleAdd = async () => {
    if (!newTitle.trim()) {
      setError('Title is required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await createTask({ title: newTitle, description: newDesc, status });
      if (res.data.success) {
        onCreate(res.data.data);
        setNewTitle('');
        setNewDesc('');
        setAdding(false);
      }
    } catch {
      setError('Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setNewTitle('');
    setNewDesc('');
    setError('');
    setAdding(false);
  };

  return (
    <div className="column" style={{ '--col-color': config.color, '--col-bg': config.bg }}>
      <div className="column-header">
        <div className="column-title">
          <span className="col-emoji">{config.emoji}</span>
          <span className="col-label">{config.label}</span>
          <span className="col-count">{tasks.length}</span>
        </div>
        <button
          className="add-task-btn"
          onClick={() => setAdding(true)}
          title="Add task"
        >
          +
        </button>
      </div>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`column-body ${snapshot.isDraggingOver ? 'drag-over' : ''}`}
          >
            {tasks.length === 0 && !adding && (
              <div className="empty-col">
                <span>No tasks yet</span>
              </div>
            )}
            {tasks.map((task, index) => (
              <TaskCard
                key={task._id}
                task={task}
                index={index}
                onUpdate={onUpdate}
                onDelete={onDelete}
              />
            ))}
            {provided.placeholder}

            {adding && (
              <div className="new-task-form">
                <input
                  className="edit-input"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Task title..."
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                />
                <textarea
                  className="edit-textarea"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Description (optional)..."
                  rows={2}
                />
                {error && <p className="error-text">{error}</p>}
                <div className="edit-actions">
                  <button className="btn btn-save" onClick={handleAdd} disabled={loading}>
                    {loading ? 'Adding...' : 'Add Task'}
                  </button>
                  <button className="btn btn-cancel" onClick={handleCancel} disabled={loading}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}
