import React, { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { updateTask, deleteTask } from '../api';

const STATUS_COLORS = {
  todo: '#6366f1',
  'in-progress': '#f59e0b',
  done: '#10b981',
};

const formatTime = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString();
};

export default function TaskCard({ task, index, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!editTitle.trim()) {
      setError('Title is required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await updateTask(task._id, {
        title: editTitle,
        description: editDesc,
        clientUpdatedAt: task.updatedAt,
      });
      if (res.data.success) {
        onUpdate(res.data.data);
        setEditing(false);
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setError('Conflict: this task was updated elsewhere. Refreshing...');
        onUpdate(err.response.data.data);
        setEditing(false);
      } else {
        setError('Failed to save. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(task._id);
      onDelete(task._id);
    } catch {
      alert('Failed to delete task');
    }
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDesc(task.description || '');
    setError('');
    setEditing(false);
  };

  const accent = STATUS_COLORS[task.status];

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`task-card ${snapshot.isDragging ? 'dragging' : ''}`}
          // style={{
          //   ...provided.draggableProps.style,
          //   borderLeft: `3px solid ${accent}`,
          // }}
        >
          {editing ? (
            <div className="task-edit-form">
              <input
                className="edit-input"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Task title..."
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              />
              <textarea
                className="edit-textarea"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder="Description (optional)..."
                rows={3}
              />
              {error && <p className="error-text">{error}</p>}
              <div className="edit-actions">
                <button className="btn btn-save" onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save'}
                </button>
                <button className="btn btn-cancel" onClick={handleCancel} disabled={loading}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="task-content">
              <div className="task-header">
                <h4 className="task-title">{task.title}</h4>
                <div className="task-actions">
                  <button
                    className="icon-btn edit-btn"
                    onClick={() => setEditing(true)}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    className="icon-btn delete-btn"
                    onClick={handleDelete}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
              {task.description && (
                <p className="task-desc">{task.description}</p>
              )}
              <div className="task-meta">
                <span className="task-time">🕐 {formatTime(task.updatedAt)}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}
