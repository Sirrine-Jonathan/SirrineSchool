import React from 'react';
import styled from 'styled-components';

const KeyboardContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.4rem 0.5rem;
  background: rgba(0, 0, 0, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  width: fit-content;
  max-width: 96vw;
  margin: 0 auto;
  backdrop-filter: blur(4px);

  @media (min-width: 768px) {
    gap: 0.35rem;
    padding: 0.6rem 0.8rem;
  }
`;

const Row = styled.div`
  display: flex;
  gap: 0.2rem;
  justify-content: center;

  @media (min-width: 768px) {
    gap: 0.35rem;
  }
`;

const Key = styled.div<{ $active: boolean; $wide?: boolean; $compact?: boolean }>`
  width: ${props => props.$wide ? '44px' : props.$compact ? '22px' : '25px'};
  height: ${props => props.$compact ? '28px' : '30px'};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: ${props => props.$active ? '#ffd700' : 'rgba(255, 255, 255, 0.18)'};
  color: ${props => props.$active ? '#000' : '#fff'};
  border-radius: 4px;
  font-weight: bold;
  font-family: 'Courier New', ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: ${props => props.$wide ? '0.65rem' : props.$compact ? '0.7rem' : '0.8rem'};
  line-height: 1;
  transition: all 0.15s;
  box-shadow: ${props => props.$active ? '0 0 12px #ffd700' : 'none'};

  @media (min-width: 480px) {
    width: ${props => props.$wide ? '52px' : props.$compact ? '26px' : '30px'};
    height: ${props => props.$compact ? '30px' : '35px'};
    font-size: ${props => props.$wide ? '0.7rem' : props.$compact ? '0.8rem' : '1rem'};
  }

  @media (min-width: 768px) {
    width: ${props => props.$wide ? '68px' : props.$compact ? '36px' : '40px'};
    height: ${props => props.$compact ? '34px' : '40px'};
    border-radius: 5px;
    font-size: ${props => props.$wide ? '0.75rem' : props.$compact ? '0.9rem' : '1.2rem'};
    box-shadow: ${props => props.$active ? '0 0 15px #ffd700' : 'none'};
  }
`;

const ShiftLegend = styled.span<{ $active: boolean }>`
  font-size: 0.5rem;
  opacity: ${props => props.$active ? 0.95 : 0.65};
  margin-bottom: 1px;

  @media (min-width: 768px) {
    font-size: 0.6rem;
  }
`;

const ShiftIndicator = styled.div`
  text-align: center;
  font-size: 0.65rem;
  font-weight: bold;
  color: #ffd700;
  letter-spacing: 0.04em;
  margin-top: 0.15rem;

  @media (min-width: 768px) {
    font-size: 0.75rem;
  }
`;

interface KeyDef {
  label: string;
  shift?: string;
}

const ALPHA_ROWS: KeyDef[][] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map(label => ({ label })),
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'].map(label => ({ label })),
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'].map(label => ({ label })),
];

const EXTENDED_ROWS: KeyDef[][] = [
  [
    { label: '`', shift: '~' },
    { label: '1', shift: '!' },
    { label: '2', shift: '@' },
    { label: '3', shift: '#' },
    { label: '4', shift: '$' },
    { label: '5', shift: '%' },
    { label: '6', shift: '^' },
    { label: '7', shift: '&' },
    { label: '8', shift: '*' },
    { label: '9', shift: '(' },
    { label: '0', shift: ')' },
    { label: '-', shift: '_' },
    { label: '=', shift: '+' },
  ],
  [
    ...['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map(label => ({ label })),
    { label: '[', shift: '{' },
    { label: ']', shift: '}' },
    { label: '\\', shift: '|' },
  ],
  [
    ...['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'].map(label => ({ label })),
    { label: ';', shift: ':' },
    { label: "'", shift: '"' },
  ],
  [
    ...['Z', 'X', 'C', 'V', 'B', 'N', 'M'].map(label => ({ label })),
    { label: ',', shift: '<' },
    { label: '.', shift: '>' },
    { label: '/', shift: '?' },
  ],
];

interface KeyboardProps {
  highlightKey?: string;
  showExtended?: boolean;
}

const Keyboard: React.FC<KeyboardProps> = ({ highlightKey, showExtended = false }) => {
  const needsExtended = showExtended || (
    highlightKey !== undefined &&
    highlightKey.length === 1 &&
    !/^[A-Za-z]$/.test(highlightKey)
  );

  const rows = needsExtended ? EXTENDED_ROWS : ALPHA_ROWS;

  const isShiftRequired = Boolean(
    highlightKey &&
    needsExtended &&
    rows.some(row => row.some(k => k.shift === highlightKey))
  );

  return (
    <KeyboardContainer data-testid="hint-keyboard">
      {rows.map((row, i) => (
        <Row key={i}>
          {i === 3 && (
            <Key $active={isShiftRequired} $wide $compact={needsExtended}>
              SHIFT
            </Key>
          )}
          {row.map(keyDef => {
            const isPrimaryMatch =
              highlightKey === keyDef.label ||
              (highlightKey !== undefined &&
                /^[a-zA-Z]$/.test(keyDef.label) &&
                highlightKey.toUpperCase() === keyDef.label);
            const isShiftMatch = Boolean(keyDef.shift && highlightKey === keyDef.shift);
            const active = isPrimaryMatch || isShiftMatch;

            return (
              <Key
                key={keyDef.label}
                $active={active}
                $compact={needsExtended}
              >
                {needsExtended && keyDef.shift && (
                  <ShiftLegend $active={isShiftMatch}>{keyDef.shift}</ShiftLegend>
                )}
                <span>{keyDef.label}</span>
              </Key>
            );
          })}
          {i === 3 && (
            <Key $active={isShiftRequired} $wide $compact={needsExtended}>
              SHIFT
            </Key>
          )}
        </Row>
      ))}
      {isShiftRequired && (
        <ShiftIndicator data-testid="shift-hint">
          Hold Shift + key for {highlightKey}
        </ShiftIndicator>
      )}
    </KeyboardContainer>
  );
};

export default Keyboard;
