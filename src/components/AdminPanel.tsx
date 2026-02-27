import React, { useState, useEffect } from 'react';

// Типы данных
interface Subtopic {
  id: string;
  name: string;
}

interface Topic {
  id: string;
  name: string;
  subtopics: Subtopic[];
}

interface AdminPanelProps {
  onLogout: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onLogout }) => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [newTopic, setNewTopic] = useState('');
  const [newSubtopic, setNewSubtopic] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('');

  // Загрузка тем при запуске
  useEffect(() => {
    const savedTopics = localStorage.getItem('vodokanal_topics');
    if (savedTopics) {
      setTopics(JSON.parse(savedTopics));
    } else {
      // Если нет сохраненных тем, добавляем примеры
      const defaultTopics = [
        {
          id: '1',
          name: 'Водоснабжение',
          subtopics: [
            { id: '1-1', name: 'Нет воды' },
            { id: '1-2', name: 'Слабый напор' },
            { id: '1-3', name: 'Мутная вода' },
          ]
        },
        {
          id: '2',
          name: 'Канализация',
          subtopics: [
            { id: '2-1', name: 'Засор' },
            { id: '2-2', name: 'Запах' },
            { id: '2-3', name: 'Подтопление' },
          ]
        },
        {
          id: '3',
          name: 'Приборы учета',
          subtopics: [
            { id: '3-1', name: 'Поверка счетчика' },
            { id: '3-2', name: 'Замена счетчика' },
            { id: '3-3', name: 'Неправильные показания' },
          ]
        }
      ];
      setTopics(defaultTopics);
      localStorage.setItem('vodokanal_topics', JSON.stringify(defaultTopics));
    }
  }, []);

  const saveTopics = (updatedTopics: Topic[]) => {
    setTopics(updatedTopics);
    localStorage.setItem('vodokanal_topics', JSON.stringify(updatedTopics));
  };

  const addTopic = () => {
    if (newTopic.trim()) {
      const updatedTopics = [
        ...topics,
        {
          id: Date.now().toString(),
          name: newTopic,
          subtopics: []
        }
      ];
      saveTopics(updatedTopics);
      setNewTopic('');
    }
  };

  const addSubtopic = () => {
    if (newSubtopic.trim() && selectedTopic) {
      const updatedTopics = topics.map(topic => {
        if (topic.id === selectedTopic) {
          return {
            ...topic,
            subtopics: [
              ...topic.subtopics,
              {
                id: Date.now().toString(),
                name: newSubtopic
              }
            ]
          };
        }
        return topic;
      });
      saveTopics(updatedTopics);
      setNewSubtopic('');
    }
  };

  const deleteTopic = (topicId: string) => {
    if (window.confirm('Вы уверены, что хотите удалить тему?')) {
      const updatedTopics = topics.filter(topic => topic.id !== topicId);
      saveTopics(updatedTopics);
    }
  };

  const deleteSubtopic = (topicId: string, subtopicId: string) => {
    const updatedTopics = topics.map(topic => {
      if (topic.id === topicId) {
        return {
          ...topic,
          subtopics: topic.subtopics.filter(sub => sub.id !== subtopicId)
        };
      }
      return topic;
    });
    saveTopics(updatedTopics);
  };

  const styles = {
    container: {
      background: 'white',
      padding: '2rem',
      borderRadius: '20px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between' as const,
      alignItems: 'center',
      marginBottom: '2rem'
    },
    title: {
      color: '#0284c7',
      fontSize: '2rem',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    logoutButton: {
      background: '#ef4444',
      color: 'white',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '10px',
      fontSize: '1rem',
      fontWeight: 600,
      cursor: 'pointer',
      transition: '0.3s',
      display: 'flex',
      alignItems: 'center',
      gap: '5px'
    },
    section: {
      background: '#f8fafc',
      padding: '1.5rem',
      borderRadius: '12px',
      marginBottom: '2rem'
    },
    sectionTitle: {
      color: '#0369a1',
      marginBottom: '1rem',
      fontSize: '1.3rem'
    },
    inputGroup: {
      display: 'flex',
      gap: '10px',
      flexWrap: 'wrap' as const
    },
    input: {
      flex: 1,
      padding: '12px',
      borderWidth: '2px',
      borderStyle: 'solid',
      borderColor: '#e2e8f0',
      borderRadius: '10px',
      fontSize: '1rem',
      minWidth: '200px'
    },
    select: {
      flex: 1,
      padding: '12px',
      borderWidth: '2px',
      borderStyle: 'solid',
      borderColor: '#e2e8f0',
      borderRadius: '10px',
      fontSize: '1rem',
      background: 'white',
      minWidth: '200px'
    },
    button: {
      padding: '12px 24px',
      background: '#0284c7',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      fontSize: '1rem',
      fontWeight: 600,
      cursor: 'pointer',
      transition: '0.3s'
    },
    topicCard: {
      background: '#f8fafc',
      padding: '1.5rem',
      borderRadius: '12px',
      marginBottom: '1rem',
      borderLeft: '4px solid #0284c7'
    },
    topicHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '1rem'
    },
    topicName: {
      color: '#0284c7',
      fontSize: '1.2rem',
      fontWeight: 600
    },
    deleteBtn: {
      background: 'none',
      border: 'none',
      fontSize: '1.2rem',
      cursor: 'pointer',
      color: '#ef4444',
      padding: '5px 10px',
      borderRadius: '8px'
    },
    subtopicsList: {
      display: 'flex',
      flexWrap: 'wrap' as const,
      gap: '10px'
    },
    subtopic: {
      background: '#e0f2fe',
      color: '#0369a1',
      padding: '6px 12px',
      borderRadius: '20px',
      fontSize: '0.9rem',
      display: 'flex',
      alignItems: 'center',
      gap: '5px'
    },
    subtopicDelete: {
      background: 'none',
      border: 'none',
      color: '#ef4444',
      cursor: 'pointer',
      fontSize: '1rem',
      marginLeft: '5px'
    },
    emptyState: {
      textAlign: 'center' as const,
      padding: '3rem',
      color: '#666'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>
          <span>⚙️</span> Управление темами
        </h1>
        <button onClick={onLogout} style={styles.logoutButton}>
          🚪 Выйти
        </button>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>➕ Добавить новую тему</h2>
        <div style={styles.inputGroup}>
          <input
            type="text"
            style={styles.input}
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            placeholder="Например: Водоснабжение"
          />
          <button style={styles.button} onClick={addTopic}>
            Добавить
          </button>
        </div>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>📌 Добавить подтему</h2>
        <div style={styles.inputGroup}>
          <select
            style={styles.select}
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
          >
            <option value="">Выберите тему</option>
            {topics.map(topic => (
              <option key={topic.id} value={topic.id}>{topic.name}</option>
            ))}
          </select>
          <input
            type="text"
            style={styles.input}
            value={newSubtopic}
            onChange={(e) => setNewSubtopic(e.target.value)}
            placeholder="Например: Нет воды"
          />
          <button style={styles.button} onClick={addSubtopic}>
            Добавить
          </button>
        </div>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>📋 Список тем</h2>
        
        {topics.length === 0 ? (
          <div style={styles.emptyState}>
            <p>Пока нет ни одной темы</p>
          </div>
        ) : (
          topics.map(topic => (
            <div key={topic.id} style={styles.topicCard}>
              <div style={styles.topicHeader}>
                <span style={styles.topicName}>{topic.name}</span>
                <button 
                  style={styles.deleteBtn}
                  onClick={() => deleteTopic(topic.id)}
                  title="Удалить тему"
                >
                  🗑️
                </button>
              </div>
              
              {topic.subtopics.length > 0 && (
                <div style={styles.subtopicsList}>
                  {topic.subtopics.map(subtopic => (
                    <span key={subtopic.id} style={styles.subtopic}>
                      {subtopic.name}
                      <button 
                        style={styles.subtopicDelete}
                        onClick={() => deleteSubtopic(topic.id, subtopic.id)}
                        title="Удалить подтему"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminPanel;