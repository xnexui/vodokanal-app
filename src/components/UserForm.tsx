import React, { useState, useEffect, useRef } from 'react';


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

interface FileWithPreview {
  file: File;
  id: string;
  name: string;
  size: number;
  type: string;
}

const UserForm: React.FC = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedSubtopic, setSelectedSubtopic] = useState('');
  const [message, setMessage] = useState('');
  const [charCount, setCharCount] = useState(0);
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const MAX_CHARS = 1000;
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  
  // Данные для Telegram - ЗАМЕНИ НА СВОИ!
  const TELEGRAM_TOKEN = '8342111568:AAHbiqT6JfK8m-DRzPx5vnDAJCVqgwN1oOI'; // Токен от BotFather
  const TELEGRAM_CHAT_ID = '5647474178'; // Твой ID от userinfobot
  
  // Разрешенные расширения файлов
  const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'tiff', 'gif', 'pdf', 'img', 'cdr'];
  
  // Состояния для форматирования
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [fontSize, setFontSize] = useState('16');
  const [textColor, setTextColor] = useState('#000000');
  const [fontFamily, setFontFamily] = useState('Arial');

  useEffect(() => {
    const savedTopics = localStorage.getItem('vodokanal_topics');
    if (savedTopics) {
      setTopics(JSON.parse(savedTopics));
    }
  }, []);

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    if (text.length <= MAX_CHARS) {
      setMessage(text);
      setCharCount(text.length);
    }
  };

  const getFileExtension = (filename: string): string => {
    return filename.split('.').pop()?.toLowerCase() || '';
  };

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    if (file.size > MAX_FILE_SIZE) {
      return { 
        valid: false, 
        error: `Файл "${file.name}" слишком большой. Максимальный размер 5MB` 
      };
    }

    const extension = getFileExtension(file.name);
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      return { 
        valid: false, 
        error: `Файл "${file.name}" имеет неподдерживаемый формат. Разрешены: ${ALLOWED_EXTENSIONS.join(', ')}` 
      };
    }

    return { valid: true };
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      
      newFiles.forEach(file => {
        const validation = validateFile(file);
        if (validation.valid) {
          setFiles(prev => [
            ...prev, 
            {
              file,
              id: Date.now() + Math.random().toString(),
              name: file.name,
              size: file.size,
              type: file.type
            }
          ]);
        } else {
          alert(validation.error);
        }
      });
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getFileIcon = (filename: string): string => {
    const ext = getFileExtension(filename);
    if (['jpg', 'jpeg', 'png', 'gif', 'tiff', 'img'].includes(ext)) {
      return '🖼️';
    }
    if (ext === 'pdf') {
      return '📄';
    }
    if (ext === 'cdr') {
      return '🎨';
    }
    return '📎';
  };

  // Отправка в Telegram
  const sendToTelegram = async () => {
    const topic = topics.find(t => t.id === selectedTopic);
    const subtopic = topic?.subtopics.find(s => s.id === selectedSubtopic);
    
    // Формируем текст сообщения
    let messageText = `🔔 НОВОЕ ОБРАЩЕНИЕ\n\n`;
    messageText += `📋 Тема: ${topic?.name || 'Не указана'}\n`;
    messageText += `📌 Подтема: ${subtopic?.name || 'Не указана'}\n`;
    messageText += `📝 Текст:\n${message}\n\n`;
    messageText += `📎 Файлы: ${files.length ? files.map(f => f.name).join(', ') : 'Нет файлов'}\n`;
    messageText += `🕐 Дата: ${new Date().toLocaleString('ru-RU')}\n`;
    messageText += `🆔 ID: ${Date.now()}`;

    try {
      // Отправляем текстовое сообщение
      const textResponse = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: messageText,
        }),
      });

      if (!textResponse.ok) {
        throw new Error('Ошибка отправки текста');
      }

      // Отправляем файлы, если они есть
      if (files.length > 0) {
        for (const fileItem of files) {
          const formData = new FormData();
          formData.append('chat_id', TELEGRAM_CHAT_ID);
          formData.append('document', fileItem.file);

          const fileResponse = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendDocument`, {
            method: 'POST',
            body: formData,
          });

          if (!fileResponse.ok) {
            console.error(`Не удалось отправить файл: ${fileItem.name}`);
          }
        }
      }

      alert('✅ Обращение успешно отправлено в Telegram!');
      
      // Очищаем форму
      setSelectedTopic('');
      setSelectedSubtopic('');
      setMessage('');
      setCharCount(0);
      setFiles([]);
      setIsBold(false);
      setIsItalic(false);
      setFontSize('16');
      setTextColor('#000000');
      setFontFamily('Arial');
      
    } catch (error) {
      console.error('Ошибка:', error);
      alert('❌ Ошибка при отправке. Проверь токен и chat ID');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    await sendToTelegram();
  };

  const styles = {
    container: {
      background: 'white',
      padding: '2rem',
      borderRadius: '20px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      maxWidth: '800px',
      margin: '0 auto'
    },
    title: {
      color: '#0284c7',
      fontSize: '2rem',
      marginBottom: '2rem',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    formGroup: {
      marginBottom: '1.5rem'
    },
    label: {
      display: 'block',
      marginBottom: '0.5rem',
      color: '#334155',
      fontWeight: 600,
      fontSize: '1rem'
    },
    select: {
      width: '100%',
      padding: '12px',
      borderWidth: '2px',
      borderStyle: 'solid',
      borderColor: '#e2e8f0',
      borderRadius: '10px',
      fontSize: '1rem',
      background: 'white',
      cursor: 'pointer',
      transition: '0.3s'
    },
    toolbar: {
      display: 'flex',
      gap: '8px',
      flexWrap: 'wrap' as const,
      padding: '10px',
      background: '#f8fafc',
      borderRadius: '10px',
      marginBottom: '10px',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderColor: '#e2e8f0'
    },
    toolbarButton: {
      padding: '8px 16px',
      background: 'white',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderColor: '#e2e8f0',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: 500,
      transition: '0.2s',
      minWidth: '45px'
    },
    toolbarButtonActive: {
      background: '#0284c7',
      color: 'white',
      borderColor: '#0284c7'
    },
    toolbarSelect: {
      padding: '8px 12px',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderColor: '#e2e8f0',
      borderRadius: '6px',
      background: 'white',
      cursor: 'pointer',
      fontSize: '14px'
    },
    colorPicker: {
      width: '45px',
      height: '38px',
      padding: '2px',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderColor: '#e2e8f0',
      borderRadius: '6px',
      cursor: 'pointer'
    },
    textarea: {
      width: '100%',
      padding: '12px',
      borderWidth: '2px',
      borderStyle: 'solid',
      borderColor: '#e2e8f0',
      borderRadius: '10px',
      minHeight: '200px',
      resize: 'vertical' as const,
      fontFamily: fontFamily,
      fontWeight: isBold ? 'bold' : 'normal',
      fontStyle: isItalic ? 'italic' : 'normal',
      fontSize: `${fontSize}px`,
      color: textColor,
      lineHeight: '1.5'
    },
    charCounter: {
      textAlign: 'right' as const,
      fontSize: '0.9rem',
      color: charCount > MAX_CHARS * 0.9 ? '#ef4444' : '#666',
      marginTop: '5px'
    },
    fileUploadArea: {
      borderWidth: '2px',
      borderStyle: 'dashed',
      borderColor: '#e2e8f0',
      borderRadius: '10px',
      padding: '2rem',
      textAlign: 'center' as const,
      background: '#f8fafc',
      cursor: 'pointer',
      transition: '0.3s',
      marginBottom: '1rem'
    },
    fileUploadIcon: {
      fontSize: '3rem',
      marginBottom: '0.5rem',
      color: '#0284c7'
    },
    fileUploadText: {
      color: '#334155',
      marginBottom: '0.5rem',
      fontWeight: 500
    },
    fileUploadHint: {
      fontSize: '0.9rem',
      color: '#666'
    },
    fileList: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '0.5rem',
      marginTop: '1rem'
    },
    fileItem: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0.75rem',
      background: '#f8fafc',
      borderRadius: '8px',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderColor: '#e2e8f0'
    },
    fileInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    fileIcon: {
      fontSize: '1.5rem'
    },
    fileName: {
      fontWeight: 500,
      color: '#334155'
    },
    fileSize: {
      fontSize: '0.85rem',
      color: '#666',
      marginLeft: '10px'
    },
    removeFile: {
      background: 'none',
      border: 'none',
      color: '#ef4444',
      cursor: 'pointer',
      fontSize: '1.2rem',
      padding: '5px 10px',
      borderRadius: '6px'
    },
    submitButton: {
      background: '#0284c7',
      color: 'white',
      border: 'none',
      padding: '1rem 2rem',
      borderRadius: '10px',
      fontSize: '1.1rem',
      fontWeight: 600,
      cursor: 'pointer',
      width: '100%',
      transition: '0.3s',
      marginTop: '1rem',
      opacity: (!selectedTopic || !selectedSubtopic || !message || sending) ? 0.5 : 1
    },
    emptyState: {
      background: '#f8fafc',
      padding: '2rem',
      borderRadius: '10px',
      textAlign: 'center' as const,
      color: '#666'
    },
    infoBox: {
      background: '#e0f2fe',
      padding: '1rem',
      borderRadius: '10px',
      marginTop: '2rem',
      color: '#0369a1',
      fontSize: '0.95rem'
    }
  };

  // В разделе return, после styles

return (
  <div style={styles.container}>
    <h1 style={styles.title}>
      <span>📝</span> Создание обращения в Водоканал
    </h1>

    {topics.length === 0 ? (
      <div style={styles.emptyState}>
        <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
          😕 Пока нет доступных тем для обращений
        </p>
        <p>Обратитесь к администратору</p>
      </div>
    ) : (
      <form onSubmit={handleSubmit}>
        {/* Выбор темы */}
        <div style={styles.formGroup}>
          <label style={styles.label}>Выберите тему обращения *</label>
          <select
            style={styles.select}
            value={selectedTopic}
            onChange={(e) => {
              setSelectedTopic(e.target.value);
              setSelectedSubtopic('');
            }}
            required
          >
            <option value="">-- Выберите тему --</option>
            {topics.map(topic => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>
        </div>

        {/* Выбор подтемы */}
        {selectedTopic && (
          <div style={styles.formGroup}>
            <label style={styles.label}>Выберите подтему *</label>
            <select
              style={styles.select}
              value={selectedSubtopic}
              onChange={(e) => setSelectedSubtopic(e.target.value)}
              required
            >
              <option value="">-- Выберите подтему --</option>
              {topics
                .find(t => t.id === selectedTopic)
                ?.subtopics.map(subtopic => (
                  <option key={subtopic.id} value={subtopic.id}>
                    {subtopic.name}
                  </option>
                ))}
            </select>
          </div>
        )}

        {/* Текстовый редактор */}
        <div style={styles.formGroup}>
          <label style={styles.label}>Текст обращения *</label>
          
          <div style={styles.toolbar}>
            <select 
              style={styles.toolbarSelect}
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
            >
              <option value="Arial">Arial</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Courier New">Courier New</option>
              <option value="Georgia">Georgia</option>
              <option value="Verdana">Verdana</option>
            </select>

            <select 
              style={styles.toolbarSelect}
              value={fontSize}
              onChange={(e) => setFontSize(e.target.value)}
            >
              <option value="12">12px</option>
              <option value="14">14px</option>
              <option value="16">16px</option>
              <option value="18">18px</option>
              <option value="20">20px</option>
              <option value="24">24px</option>
              <option value="28">28px</option>
              <option value="32">32px</option>
            </select>

            <button
              type="button"
              style={{
                ...styles.toolbarButton,
                ...(isBold ? styles.toolbarButtonActive : {})
              }}
              onClick={() => setIsBold(!isBold)}
              title="Жирный"
            >
              <b>Ж</b>
            </button>

            <button
              type="button"
              style={{
                ...styles.toolbarButton,
                ...(isItalic ? styles.toolbarButtonActive : {})
              }}
              onClick={() => setIsItalic(!isItalic)}
              title="Курсив"
            >
              <i>К</i>
            </button>

            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              style={styles.colorPicker}
              title="Цвет текста"
            />
          </div>

          <textarea
            style={styles.textarea}
            value={message}
            onChange={handleMessageChange}
            placeholder="Например: Отсутствует холодная вода по адресу ул. Ленина, д. 5, кв. 12 уже 3 часа..."
            required
          />
          
          <div style={styles.charCounter}>
            {charCount}/{MAX_CHARS} символов
          </div>
        </div>

        {/* Загрузка файлов */}
        <div style={styles.formGroup}>
          <label style={styles.label}>Прикрепить файлы (фото, документы)</label>
          
          <div 
            style={styles.fileUploadArea}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              multiple
              accept=".jpg,.jpeg,.png,.tiff,.gif,.pdf,.img,.cdr"
              style={{ display: 'none' }}
            />
            <div style={styles.fileUploadIcon}>📎</div>
            <div style={styles.fileUploadText}>
              Нажмите для выбора файлов
            </div>
            <div style={styles.fileUploadHint}>
              JPG, PNG, TIFF, GIF, PDF, IMG, CDR (до 5MB)
            </div>
          </div>

          {files.length > 0 && (
            <div style={styles.fileList}>
              {files.map(file => (
                <div key={file.id} style={styles.fileItem}>
                  <div style={styles.fileInfo}>
                    <span style={styles.fileIcon}>{getFileIcon(file.name)}</span>
                    <span style={styles.fileName}>{file.name}</span>
                    <span style={styles.fileSize}>({formatFileSize(file.size)})</span>
                  </div>
                  <button
                    type="button"
                    style={styles.removeFile}
                    onClick={() => removeFile(file.id)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Кнопка отправки */}
        <button
          type="submit"
          style={styles.submitButton}
          disabled={!selectedTopic || !selectedSubtopic || !message || sending}
        >
          {sending ? '⏳ Отправка...' : `📨 Отправить обращение (${files.length} файлов)`}
        </button>
      </form>
    )}

     </div>
);
};

export default UserForm;