import React, { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, RefreshCcw } from 'lucide-react';
import GameContainer from '../../components/GameContainer';
import { useUser } from '../../hooks/useUser';

type GameMode = 'soundToWord' | 'wordToSound';
type Difficulty = 'beginner' | 'intermediate' | 'expert';

const GameArea = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 100%;
  padding: 1rem;
  overflow-y: auto;
  overflow-x: hidden;

  @media (min-width: 768px) {
    padding: 2rem;
    overflow: hidden;
  }
`;

const ModeToggle = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid #f39c12;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  z-index: 10;
  font-size: 0.9rem;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`;

const DifficultyRow = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  width: 100%;
  margin-bottom: 1rem;
`;

const DifficultyButton = styled.button<{ $active: boolean }>`
  background: ${props => props.$active ? '#ffd700' : 'rgba(255, 255, 255, 0.15)'};
  color: ${props => props.$active ? '#1a1a1a' : 'white'};
  border: 2px solid ${props => props.$active ? '#ffd700' : 'rgba(255, 255, 255, 0.25)'};
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  font-size: 0.9rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;

  &:active { transform: scale(0.95); }
`;

const TargetBox = styled.div<{ $isActive?: boolean; $targetLength?: number }>`
  background: #333;
  padding: 1.25rem;
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  border: 4px solid #f39c12;
  box-shadow: 0 5px 0 #d35400;
  cursor: pointer;
  transition: transform 0.1s;
  width: 100%;
  max-width: 400px;

  @media (min-width: 768px) {
    padding: 2.5rem;
    border-radius: 30px;
    margin-bottom: 1.5rem;
    box-shadow: 0 10px 0 #d35400;
  }

  &:active {
    transform: translateY(3px);
    box-shadow: 0 1px 0 #d35400;
  }

  h1 {
    font-size: ${props => (props.$targetLength ?? 0) > 8 ? '1.8rem' : (props.$targetLength ?? 0) > 6 ? '2.4rem' : '3rem'};
    margin: 0;
    letter-spacing: 2px;
    overflow-wrap: anywhere;

    @media (min-width: 768px) {
      font-size: ${props => (props.$targetLength ?? 0) > 8 ? '3rem' : (props.$targetLength ?? 0) > 6 ? '4rem' : '5rem'};
    }
  }
`;

const WordGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  width: 100%;
  max-width: 400px;

  @media (min-width: 480px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (min-width: 768px) {
    gap: 2rem;
    max-width: 800px;
  }
`;

const WordButton = styled.button<{ $active?: boolean; $wordLength?: number }>`
  font-size: ${props => (props.$wordLength ?? 0) > 8 ? '1rem' : (props.$wordLength ?? 0) > 6 ? '1.2rem' : '1.4rem'};
  overflow-wrap: anywhere;
  padding: 1.2rem;
  background: ${props => props.$active ? '#f39c12' : '#2c3e50'};
  color: white;
  border: none;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: ${props => props.$active ? '0 4px 0 #d35400' : '0 4px 0 #1a252f'};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 80px;

  @media (min-width: 768px) {
    font-size: ${props => (props.$wordLength ?? 0) > 8 ? '1.6rem' : (props.$wordLength ?? 0) > 6 ? '2rem' : '2.5rem'};
    padding: 1.5rem 1rem;
    border-radius: 20px;
    box-shadow: ${props => props.$active ? '0 8px 0 #d35400' : '0 8px 0 #1a252f'};
    min-height: 120px;
  }

  &:hover {
    background: #34495e;
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(3px);
    box-shadow: 0 1px 0 #1a252f;
  }

  transform: ${props => props.$active ? 'translateY(-3px)' : 'none'};
`;

const Shortcut = styled.span`
  font-size: 0.8rem;
  opacity: 0.6;
  display: none;

  @media (min-width: 768px) {
    display: block;
    margin-top: 0.5rem;
  }
`;

const Feedback = styled(motion.div)`
  margin-top: 1rem;
  font-size: 1.5rem;
  font-weight: bold;
  text-shadow: 2px 2px 0 rgba(0,0,0,0.2);

  @media (min-width: 768px) {
    margin-top: 1.5rem;
    font-size: 3rem;
  }
`;

const SubmitButton = styled.button<{ $visible: boolean }>`
  margin-top: 1.5rem;
  background: #4caf50;
  color: white;
  padding: 1rem 2.5rem;
  font-size: 1.4rem;
  font-weight: bold;
  border: none;
  border-radius: 16px;
  cursor: pointer;
  box-shadow: 0 4px 0 #2e7d32;
  transition: all 0.2s;
  visibility: ${props => props.$visible ? 'visible' : 'hidden'};
  opacity: ${props => props.$visible ? 1 : 0};
  transform: ${props => props.$visible ? 'translateY(0)' : 'translateY(10px)'};

  @media (min-width: 768px) {
    margin-top: 2rem;
    font-size: 2rem;
    padding: 1.5rem 4rem;
  }

  &:hover {
    background: #66bb6a;
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(2px);
    box-shadow: 0 2px 0 #2e7d32;
  }
`;

// Beginner: the original short, simple words with random distractors.
const WORD_ITEMS = [
  'DOG', 'CAT', 'CAR', 'SUN', 'STAR', 'BIRD', 'TREE', 'FISH', 'MOON', 'APPLE',
  'BALL', 'BIKE', 'CAKE', 'DUCK', 'FROG', 'HOME', 'KITE', 'LION', 'PARK', 'SHIP'
];

// Intermediate/Expert: confusable triples. Any word in a set can be the
// target, and the other two are the distractors, so the choices always
// look or sound alike and have to be read carefully.
const INTERMEDIATE_SETS: string[][] = [
  ['WINDOW', 'WIDOW', 'WILLOW'],
  ['GARDEN', 'GUARD', 'GARLAND'],
  ['RABBIT', 'ROBOT', 'RIBBON'],
  ['PENCIL', 'PENNY', 'PICKLE'],
  ['MONKEY', 'MONEY', 'DONKEY'],
  ['TURTLE', 'PURPLE', 'CIRCLE'],
  ['CASTLE', 'CATTLE', 'CANDLE'],
  ['BASKET', 'BLANKET', 'BUCKET'],
  ['KITTEN', 'MITTEN', 'KITCHEN'],
  ['BUTTON', 'BOTTOM', 'COTTON'],
  ['RAINBOW', 'RAINCOAT', 'RAINY'],
  ['SNOWMAN', 'SNOWBALL', 'SNOWFLAKE'],
  ['CUPCAKE', 'PANCAKE', 'CUPBOARD'],
  ['FOOTBALL', 'FOOTSTEP', 'BASEBALL'],
  ['BEDROOM', 'BATHROOM', 'MUSHROOM'],
  ['AIRPLANE', 'AIRPORT', 'AIRMAIL'],
  ['BICYCLE', 'TRICYCLE', 'CYCLE'],
  ['POPCORN', 'ACORN', 'POPSTAR'],
  ['SUNSET', 'SUNRISE', 'SUNSHINE'],
  ['LADYBUG', 'LIGHTNING', 'LADY'],
];

const EXPERT_SETS: string[][] = [
  ['DESERT', 'DESSERT', 'DESERVE'],
  ['THROUGH', 'THOUGHT', 'THOUGH'],
  ['KNIGHT', 'NIGHT', 'KNOT'],
  ['WRITE', 'RIGHT', 'WHITE'],
  ['WEATHER', 'WHETHER', 'FEATHER'],
  ['PRINCIPAL', 'PRINCIPLE', 'PRINCESS'],
  ['STATIONARY', 'STATIONERY', 'STATION'],
  ['QUIET', 'QUITE', 'QUILT'],
  ['BREATH', 'BREATHE', 'BREADTH'],
  ['NECESSARY', 'NECESSITY', 'OCCASION'],
  ['SEPARATE', 'DESPERATE', 'SEPARATED'],
  ['DEFINITELY', 'DEFINITE', 'DEFINITION'],
  ['ENVIRONMENT', 'GOVERNMENT', 'ENTERTAINMENT'],
  ['EXCELLENT', 'EXCITEMENT', 'EXERCISE'],
  ['ADVENTURE', 'INVENTION', 'ATTENTION'],
  ['CHOCOLATE', 'CHARCOAL', 'CHECKLIST'],
  ['ELEPHANT', 'ELEMENT', 'ELEVATOR'],
  ['LIBRARY', 'LIBERTY', 'LIBRARIAN'],
  ['MOUNTAIN', 'FOUNTAIN', 'CURTAIN'],
  ['BUTTERFLY', 'DRAGONFLY', 'FIREFLY'],
  ['TELESCOPE', 'TELEPHONE', 'TELEVISION'],
  ['ALLIGATOR', 'ELEVATOR', 'ALLERGY'],
  ['DINOSAUR', 'DYNAMITE', 'DIAMOND'],
  ['VOLCANO', 'TORNADO', 'POTATO'],
];

const SkateboardWordMatch: React.FC = () => {
  const [mode, setMode] = useState<GameMode>('soundToWord');
  const [difficulty, setDifficulty] = useState<Difficulty>(() => {
    const saved = localStorage.getItem('reading-difficulty');
    return saved === 'beginner' || saved === 'intermediate' ? saved : 'expert';
  });
  const [target, setTarget] = useState(WORD_ITEMS[0]);
  const [options, setOptions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const { addXP, currentUser, recordGameWin } = useUser();

  const speak = useCallback((text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    window.speechSynthesis.speak(utterance);
  }, []);

  const generateProblem = useCallback((level: Difficulty = difficulty) => {
    let newTarget: string;
    let choices: string[];
    if (level === 'beginner') {
      newTarget = WORD_ITEMS[Math.floor(Math.random() * WORD_ITEMS.length)];
      const others = WORD_ITEMS.filter(word => word !== newTarget);
      const shuffled = [...others].sort(() => 0.5 - Math.random());
      choices = [newTarget, shuffled[0], shuffled[1]].sort(() => 0.5 - Math.random());
    } else {
      const sets = level === 'intermediate' ? INTERMEDIATE_SETS : EXPERT_SETS;
      const set = sets[Math.floor(Math.random() * sets.length)];
      newTarget = set[Math.floor(Math.random() * set.length)];
      choices = [...set].sort(() => 0.5 - Math.random());
    }
    setTarget(newTarget);
    
    setOptions(choices);
    setFeedback(null);
    setSelectedIndex(0);
    setSelectedWord(null);
    
    // Auto-speak the target if in sound-to-word mode
    if (mode === 'soundToWord') {
      setTimeout(() => speak(newTarget), 500);
    }
  }, [speak, mode, difficulty]);

  useEffect(() => {
    generateProblem();
  }, [generateProblem]);

  const toggleMode = () => {
    setMode(prev => prev === 'soundToWord' ? 'wordToSound' : 'soundToWord');
  };

  const chooseDifficulty = (level: Difficulty) => {
    setDifficulty(level);
    localStorage.setItem('reading-difficulty', level);
    generateProblem(level);
  };

  const handleChoice = (word: string | null) => {
    if (!word || feedback) return;

    if (word === target) {
      setFeedback('KICKFLIP! 🛹');
      speak('Kickflip!');
      const newScore = score + 1;
      setScore(newScore);
      if (currentUser) {
        addXP(currentUser, 20);
        if (newScore >= 5) {
          recordGameWin(currentUser, 'reading');
        }
      }
      setTimeout(generateProblem, 2000);
    } else {
      setFeedback('Try again! 🔄');
      speak('Try again');
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  const handleOptionClick = (word: string, index: number) => {
    setSelectedIndex(index);
    if (mode === 'wordToSound') {
      speak(word);
      setSelectedWord(word);
    } else {
      handleChoice(word);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (feedback) return;

      if (e.key === '1') handleOptionClick(options[0], 0);
      else if (e.key === '2') handleOptionClick(options[1], 1);
      else if (e.key === '3') handleOptionClick(options[2], 2);
      else if (e.key === 'ArrowRight') {
        const next = (selectedIndex + 1) % 3;
        setSelectedIndex(next);
        if (mode === 'wordToSound') speak(options[next]);
      }
      else if (e.key === 'ArrowLeft') {
        const next = (selectedIndex - 1 + 3) % 3;
        setSelectedIndex(next);
        if (mode === 'wordToSound') speak(options[next]);
      }
      else if (e.key === 'Enter') {
        if (mode === 'wordToSound') handleChoice(selectedWord || options[selectedIndex]);
        else handleChoice(options[selectedIndex]);
      }
      else if (e.key === ' ') {
        if (mode === 'soundToWord') speak(target);
        else speak(options[selectedIndex]);
      }
      else if (e.key.toLowerCase() === 'm') toggleMode();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options, selectedIndex, selectedWord, feedback, target, speak, mode]);

  return (
    <GameContainer title="Reading">
      <GameArea>
        <ModeToggle onClick={toggleMode}>
          <RefreshCcw size={16} />
          {mode === 'soundToWord' ? 'Sound → Word' : 'Word → Sound'} (M)
        </ModeToggle>

        <DifficultyRow>
          <DifficultyButton
            $active={difficulty === 'beginner'}
            aria-pressed={difficulty === 'beginner'}
            onClick={() => chooseDifficulty('beginner')}
            data-testid="difficulty-beginner"
          >
            Beginner
          </DifficultyButton>
          <DifficultyButton
            $active={difficulty === 'intermediate'}
            aria-pressed={difficulty === 'intermediate'}
            onClick={() => chooseDifficulty('intermediate')}
            data-testid="difficulty-intermediate"
          >
            Intermediate
          </DifficultyButton>
          <DifficultyButton
            $active={difficulty === 'expert'}
            aria-pressed={difficulty === 'expert'}
            onClick={() => chooseDifficulty('expert')}
            data-testid="difficulty-expert"
          >
            Expert 🔥
          </DifficultyButton>
        </DifficultyRow>

        <TargetBox 
          onClick={() => mode === 'soundToWord' && speak(target)}
          data-target={target}
          data-difficulty={difficulty}
          $targetLength={target.length}
        >
          {mode === 'soundToWord' ? (
            <>
              <Volume2 size={80} color="#f39c12" />
              <p style={{ margin: 0, opacity: 0.7 }}>Click to hear the word</p>
            </>
          ) : (
            <h1>{target}</h1>
          )}
        </TargetBox>

        <WordGrid>
          {options.map((word, index) => (
            <WordButton 
              key={word} 
              $active={selectedIndex === index || selectedWord === word}
              $wordLength={word.length}
              onClick={() => handleOptionClick(word, index)}
              data-word={word}
            >
              {mode === 'soundToWord' ? (
                word
              ) : (
                <Volume2 size={48} />
              )}
              <Shortcut>({index + 1})</Shortcut>
            </WordButton>
          ))}
        </WordGrid>

        {mode === 'wordToSound' && (
          <SubmitButton 
            $visible={!!selectedWord} 
            onClick={() => handleChoice(selectedWord)}
          >
            CHECK ANSWER
          </SubmitButton>
        )}

        <AnimatePresence>
          {feedback && (
            <Feedback
              initial={{ scale: 0, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0 }}
              style={{ color: feedback.includes('!') ? '#4caf50' : '#f44336' }}
            >
              {feedback}
            </Feedback>
          )}
        </AnimatePresence>
      </GameArea>
    </GameContainer>
  );
};

export default SkateboardWordMatch;