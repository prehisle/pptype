import React from 'react';
import { Book, Code, Globe, Lightbulb, Music, Quote } from 'lucide-react';

interface PracticeCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  difficulty: 'easy' | 'medium' | 'hard';
  sampleTexts: string[];
}

export const practiceCategories: PracticeCategory[] = [
  {
    id: 'classic-literature',
    name: 'Classic Literature',
    description: 'Timeless passages from famous novels and stories',
    icon: Book,
    difficulty: 'medium',
    sampleTexts: [
      "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness...",
      "To be, or not to be, that is the question: Whether 'tis nobler in the mind to suffer the slings and arrows...",
      "All happy families are alike; each unhappy family is unhappy in its own way."
    ]
  },
  {
    id: 'programming',
    name: 'Programming',
    description: 'Code snippets and technical documentation',
    icon: Code,
    difficulty: 'hard',
    sampleTexts: [
      "const handleSubmit = async (event: FormEvent) => { event.preventDefault(); setLoading(true); try { await submitForm(data); } catch (error) { console.error('Submission failed:', error); } finally { setLoading(false); } };",
      "function quickSort(arr: number[]): number[] { if (arr.length <= 1) return arr; const pivot = arr[Math.floor(arr.length / 2)]; const left = arr.filter(x => x < pivot); const right = arr.filter(x => x > pivot); return [...quickSort(left), pivot, ...quickSort(right)]; }",
      "class BinarySearchTree { private root: TreeNode | null = null; insert(value: number): void { if (!this.root) { this.root = new TreeNode(value); return; } this.insertNode(this.root, value); }"
    ]
  },
  {
    id: 'general-knowledge',
    name: 'General Knowledge',
    description: 'Interesting facts and educational content',
    icon: Globe,
    difficulty: 'easy',
    sampleTexts: [
      "The human brain contains approximately 86 billion neurons that communicate through electrical and chemical signals. These neurons form complex networks that enable us to think, feel, and interact with the world around us.",
      "Climate change refers to long-term shifts in global temperatures and weather patterns. While climate variations are natural, scientific evidence shows that human activities have been the dominant driver since the mid-20th century.",
      "The Great Wall of China stretches over 13,000 miles across northern China. Construction began in the 7th century BC and continued for centuries, with various dynasties contributing to its expansion and maintenance."
    ]
  },
  {
    id: 'quotes',
    name: 'Famous Quotes',
    description: 'Inspirational and thought-provoking quotes',
    icon: Quote,
    difficulty: 'easy',
    sampleTexts: [
      "The only way to do great work is to love what you do. If you haven't found it yet, keep looking. Don't settle. - Steve Jobs",
      "In the middle of difficulty lies opportunity. - Albert Einstein",
      "Success is not final, failure is not fatal: it is the courage to continue that counts. - Winston Churchill"
    ]
  },
  {
    id: 'science',
    name: 'Science & Nature',
    description: 'Scientific concepts and natural phenomena',
    icon: Lightbulb,
    difficulty: 'medium',
    sampleTexts: [
      "Photosynthesis is the process by which plants convert light energy into chemical energy. During this process, plants take in carbon dioxide and water, and using sunlight, they produce glucose and release oxygen as a byproduct.",
      "The water cycle, also known as the hydrologic cycle, describes the continuous movement of water within the Earth's atmosphere and surface. Water evaporates from oceans, lakes, and rivers, condenses into clouds, and returns to Earth as precipitation.",
      "DNA, or deoxyribonucleic acid, is a long double-stranded molecule that stores the genetic instructions for the development and functioning of all known living organisms and many viruses."
    ]
  },
  {
    id: 'music-lyrics',
    name: 'Music & Lyrics',
    description: 'Song lyrics and music-related content',
    icon: Music,
    difficulty: 'easy',
    sampleTexts: [
      "Imagine there's no countries, it isn't hard to do. Nothing to kill or die for, and no religion too. Imagine all the people living life in peace. You may say I'm a dreamer, but I'm not the only one.",
      "Don't stop believin', hold on to that feelin'. Streetlight people, living just to find emotion. Hiding somewhere in the night.",
      "Yesterday, all my troubles seemed so far away. Now it looks as though they're here to stay. Oh, I believe in yesterday."
    ]
  }
];

export const getRandomTextFromCategory = (categoryId: string): string => {
  const category = practiceCategories.find(cat => cat.id === categoryId);
  if (!category) {
    return practiceCategories[0].sampleTexts[0];
  }
  
  const texts = category.sampleTexts;
  return texts[Math.floor(Math.random() * texts.length)];
};

export const getTextByDifficulty = (difficulty: 'easy' | 'medium' | 'hard'): string => {
  const categories = practiceCategories.filter(cat => cat.difficulty === difficulty);
  if (categories.length === 0) {
    return practiceCategories[0].sampleTexts[0];
  }
  
  const randomCategory = categories[Math.floor(Math.random() * categories.length)];
  const texts = randomCategory.sampleTexts;
  return texts[Math.floor(Math.random() * texts.length)];
};