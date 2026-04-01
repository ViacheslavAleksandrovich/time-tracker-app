import { Badge } from '@ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@ui/tooltip';

import type { RiskLevel } from '../../types/scoring.types';

const RISK_LEVEL_THRESHOLD_LOW = 70;
const RISK_LEVEL_THRESHOLD_MEDIUM = 50;

const RISK_LABEL: Record<RiskLevel, string> = {
  low: 'Low risk',
  medium: 'Medium risk',
  high: 'High risk',
};

const RISK_VARIANT: Record<RiskLevel, string> = {
  low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800',
  medium:
    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800',
  high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800',
};

function getRiskLevel(score: number): RiskLevel {
  if (score >= RISK_LEVEL_THRESHOLD_LOW) return 'low';
  if (score >= RISK_LEVEL_THRESHOLD_MEDIUM) return 'medium';
  return 'high';
}

interface RiskBadgeProps {
  score: number;
  explanation: string;
}

export const RiskBadge = ({ score, explanation }: RiskBadgeProps) => {
  const level = getRiskLevel(score);

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge
            variant="outline"
            className={`cursor-help rounded px-1.5 py-0.5 text-[10px] font-semibold select-none ${RISK_VARIANT[level]}`}
          >
            {RISK_LABEL[level]}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-56 text-xs">
          {explanation}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
