import { answerGraphQuestion } from '../graphService';
import { DataSeries } from '../../../../shared/types';

describe('Graph Service', () => {
  const testSeries: DataSeries[] = [
    {
      seriesId: 's1',
      label: 'Series A',
      color: '#ff0000',
      points: [
        { x: 0, y: 10 },
        { x: 1, y: 20 },
        { x: 2, y: 15 },
        { x: 3, y: 25 },
      ],
    },
    {
      seriesId: 's2',
      label: 'Series B',
      color: '#00ff00',
      points: [
        { x: 0, y: 5 },
        { x: 1, y: 15 },
        { x: 2, y: 10 },
        { x: 3, y: 20 },
      ],
    },
  ];

  describe('value at x queries', () => {
    it('should find value at specific x', () => {
      const result = answerGraphQuestion('value of Series A at x = 2', testSeries);
      expect(result.answer).toBe('15');
      expect(result.explanation).toContain('15');
    });

    it('should handle series not found', () => {
      const result = answerGraphQuestion('value of Series C at x = 2', testSeries);
      expect(result.answer).toContain('not found');
    });

    it('should handle x value not found', () => {
      const result = answerGraphQuestion('value of Series A at x = 99', testSeries);
      expect(result.answer).toContain('No data point found');
    });
  });

  describe('difference queries', () => {
    it('should calculate difference between two series', () => {
      const result = answerGraphQuestion('difference between Series A and Series B at x = 1', testSeries);
      expect(result.answer).toBe('5.00');
    });

    it('should handle missing series', () => {
      const result = answerGraphQuestion('difference between Series A and Series C at x = 1', testSeries);
      expect(result.answer).toContain('not found');
    });
  });

  describe('max value queries', () => {
    it('should find max value in series', () => {
      const result = answerGraphQuestion('max value of Series A', testSeries);
      expect(result.answer).toBe('25');
      expect(result.explanation).toContain('x = 3');
    });

    it('should handle empty series', () => {
      const emptySeries: DataSeries[] = [{
        seriesId: 's1',
        label: 'Empty',
        points: [],
      }];
      const result = answerGraphQuestion('max value of Empty', emptySeries);
      expect(result.answer).toBe('No data points.');
    });
  });

  describe('min value queries', () => {
    it('should find min value in series', () => {
      const result = answerGraphQuestion('min value of Series A', testSeries);
      expect(result.answer).toBe('10');
      expect(result.explanation).toContain('x = 0');
    });
  });

  describe('average queries', () => {
    it('should calculate average of series', () => {
      const result = answerGraphQuestion('average of Series A', testSeries);
      expect(result.answer).toBe('17.50');
    });
  });

  describe('unparseable queries', () => {
    it('should return helpful message for unparseable questions', () => {
      const result = answerGraphQuestion('what is the meaning of life', testSeries);
      expect(result.answer).toContain('Could not understand');
      expect(result.explanation).toContain('Try asking');
    });
  });
});
