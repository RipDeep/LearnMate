

export const uploadFileAPI = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      // reader.result contains the text content of the file
      resolve({
        name: file.name,
        size: file.size,
        type: file.type,
        text: reader.result // pass the file text along
      });
    };

    reader.onerror = () => reject(new Error('File reading failed'));
    
    if (file.type === 'text/plain' || file.type === 'application/json') {
      reader.readAsText(file); // read text files
    } else {
      // For simplicity, just return empty text for unsupported types
      resolve({ name: file.name, size: file.size, type: file.type, text: '' });
    }
  });
};


export const summarizeAPI = async (text) => {
  const response = await fetch('https://your-backend.com/summarize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) throw new Error('Summary generation failed');
  return response.json(); // { overview, keyPoints, mainTopics, complexity }
};

export const generateFlashcardsAPI = async (text) => {
  const response = await fetch('https://your-backend.com/flashcards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) throw new Error('Flashcards generation failed');
  return response.json(); // [{ question, answer }, ...]
};

export const generateQuizAPI = async (text) => {
  const response = await fetch('https://your-backend.com/quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) throw new Error('Quiz generation failed');
  return response.json(); // [{ question, options, correct, explanation }, ...]
};
