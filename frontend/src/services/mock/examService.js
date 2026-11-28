const questionBank = {
  'Multiple Choice': [
    { text: 'Which statement best describes the role of the cell membrane?', options: ['Stores all genetic information', 'Controls movement in and out of the cell', 'Produces proteins', 'Releases energy'], answer: 'Controls movement in and out of the cell', topic: 'Cell structure' },
    { text: 'Where does photosynthesis take place in plant cells?', options: ['Mitochondrion', 'Chloroplast', 'Nucleus', 'Ribosome'], answer: 'Chloroplast', topic: 'Cell processes' },
  ],
  'True or False': [{ text: 'Ribosomes are involved in making proteins.', options: ['True', 'False'], answer: 'True', topic: 'Cell processes' }],
  'Short Answer': [{ text: 'What is one function of the cell membrane?', options: [], answer: 'Controls what enters and leaves a cell', topic: 'Cell structure' }],
  'Fill in the Blank': [{ text: 'The genetic material in a cell is called _____.', options: [], answer: 'DNA', topic: 'Genetics' }],
}
export function generateMockQuestions(counts, marks, difficulty) {
  return Object.entries(counts).flatMap(([type, count]) => Array.from({ length: Number(count) || 0 }, (_, index) => {
    const source = questionBank[type][index % questionBank[type].length]
    return { ...source, id: crypto.randomUUID(), type, marks: Number(marks[type]) || 1, difficulty }
  }))
}
