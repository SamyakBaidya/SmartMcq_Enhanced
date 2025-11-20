import { DataSeries, DataPoint } from '../../../shared/types';

/**
 * Graph Service
 * Handles graph-related questions and computations
 */

export interface GraphAnswer {
  answer: string;
  explanation: string;
}

/**
 * Parse and answer graph questions
 * Supports patterns like:
 * - "value of [Series Name] at x = 5"
 * - "difference between [Series A] and [Series B] at x = 3"
 * - "max value of [Series Name]"
 * - "min value of [Series Name]"
 * - "average of [Series Name]"
 */
export function answerGraphQuestion(question: string, dataSeries: DataSeries[]): GraphAnswer {
  const questionLower = question.toLowerCase();

  // Pattern 1: Value at x
  const valueAtMatch = questionLower.match(/value of (.+?) at x\s*=\s*(\d+\.?\d*)/);
  if (valueAtMatch) {
    const seriesName = valueAtMatch[1].trim();
    const xValue = parseFloat(valueAtMatch[2]);

    const series = findSeriesByName(dataSeries, seriesName);
    if (!series) {
      return {
        answer: `Series "${seriesName}" not found.`,
        explanation: `The series "${seriesName}" does not exist in the current graph data. Available series are: ${dataSeries.map(s => s.label).join(', ')}.`,
      };
    }

    const point = series.points.find(p => p.x === xValue);
    if (!point) {
      return {
        answer: `No data point found at x = ${xValue} for series "${series.label}".`,
        explanation: `The series "${series.label}" does not have a data point at x = ${xValue}. Available x values are: ${series.points.map(p => p.x).join(', ')}.`,
      };
    }

    return {
      answer: `${point.y}`,
      explanation: `At x = ${xValue}, the series "${series.label}" has a value of y = ${point.y}. This data point is one of ${series.points.length} points in this series.`,
    };
  }

  // Pattern 2: Difference between two series at x
  const diffMatch = questionLower.match(/difference between (.+?) and (.+?) at x\s*=\s*(\d+\.?\d*)/);
  if (diffMatch) {
    const series1Name = diffMatch[1].trim();
    const series2Name = diffMatch[2].trim();
    const xValue = parseFloat(diffMatch[3]);

    const series1 = findSeriesByName(dataSeries, series1Name);
    const series2 = findSeriesByName(dataSeries, series2Name);

    if (!series1 || !series2) {
      return {
        answer: 'One or both series not found.',
        explanation: `Could not find series "${series1Name}" or "${series2Name}". Available series: ${dataSeries.map(s => s.label).join(', ')}.`,
      };
    }

    const point1 = series1.points.find(p => p.x === xValue);
    const point2 = series2.points.find(p => p.x === xValue);

    if (!point1 || !point2) {
      return {
        answer: `Missing data at x = ${xValue}.`,
        explanation: `One or both series do not have a data point at x = ${xValue}.`,
      };
    }

    const diff = Math.abs(point1.y - point2.y);
    return {
      answer: `${diff.toFixed(2)}`,
      explanation: `At x = ${xValue}, "${series1.label}" has a value of ${point1.y} and "${series2.label}" has a value of ${point2.y}. The absolute difference is ${diff.toFixed(2)}.`,
    };
  }

  // Pattern 3: Max value
  const maxMatch = questionLower.match(/max(?:imum)? value of (.+)/);
  if (maxMatch) {
    const seriesName = maxMatch[1].trim();
    const series = findSeriesByName(dataSeries, seriesName);

    if (!series) {
      return {
        answer: `Series "${seriesName}" not found.`,
        explanation: `The series "${seriesName}" does not exist.`,
      };
    }

    if (series.points.length === 0) {
      return {
        answer: 'No data points.',
        explanation: `The series "${series.label}" has no data points.`,
      };
    }

    const maxPoint = series.points.reduce((max, p) => (p.y > max.y ? p : max));
    return {
      answer: `${maxPoint.y}`,
      explanation: `The maximum value in series "${series.label}" is ${maxPoint.y}, which occurs at x = ${maxPoint.x}.`,
    };
  }

  // Pattern 4: Min value
  const minMatch = questionLower.match(/min(?:imum)? value of (.+)/);
  if (minMatch) {
    const seriesName = minMatch[1].trim();
    const series = findSeriesByName(dataSeries, seriesName);

    if (!series) {
      return {
        answer: `Series "${seriesName}" not found.`,
        explanation: `The series "${seriesName}" does not exist.`,
      };
    }

    if (series.points.length === 0) {
      return {
        answer: 'No data points.',
        explanation: `The series "${series.label}" has no data points.`,
      };
    }

    const minPoint = series.points.reduce((min, p) => (p.y < min.y ? p : min));
    return {
      answer: `${minPoint.y}`,
      explanation: `The minimum value in series "${series.label}" is ${minPoint.y}, which occurs at x = ${minPoint.x}.`,
    };
  }

  // Pattern 5: Average value
  const avgMatch = questionLower.match(/average (?:value )?of (.+)/);
  if (avgMatch) {
    const seriesName = avgMatch[1].trim();
    const series = findSeriesByName(dataSeries, seriesName);

    if (!series) {
      return {
        answer: `Series "${seriesName}" not found.`,
        explanation: `The series "${seriesName}" does not exist.`,
      };
    }

    if (series.points.length === 0) {
      return {
        answer: 'No data points.',
        explanation: `The series "${series.label}" has no data points.`,
      };
    }

    const sum = series.points.reduce((acc, p) => acc + p.y, 0);
    const avg = sum / series.points.length;
    return {
      answer: `${avg.toFixed(2)}`,
      explanation: `The average value of series "${series.label}" is ${avg.toFixed(2)}, calculated from ${series.points.length} data points.`,
    };
  }

  // Default: couldn't parse question
  return {
    answer: 'Could not understand the question.',
    explanation: `I couldn't parse your question. Try asking questions like:
    - "What is the value of Series A at x = 5?"
    - "What is the difference between Series A and Series B at x = 3?"
    - "What is the max value of Series A?"
    - "What is the average of Series B?"`,
  };
}

/**
 * Find series by label (case-insensitive, partial match)
 */
function findSeriesByName(dataSeries: DataSeries[], name: string): DataSeries | undefined {
  const nameLower = name.toLowerCase();
  return dataSeries.find(s => s.label.toLowerCase().includes(nameLower) || nameLower.includes(s.label.toLowerCase()));
}
